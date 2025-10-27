import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'
import { nanoid } from 'nanoid'
import { paystackInitialize } from '@/lib/paystack'

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { enrollmentId, amountNaira, saveCard } = await req.json()
    if (!enrollmentId || !amountNaira) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const reference = nanoid(16)
    const amountKobo = Math.round(Number(amountNaira) * 100)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const init = await paystackInitialize({
      email: user.email,
      amountKobo,
      reference,
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment-success?enrollmentId=${encodeURIComponent(
        enrollmentId
      )}`,
      metadata: { enrollmentId, saveCard: Boolean(saveCard) },
    })

    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        amountCents: amountKobo, // store as kobo in NGN
        currency: 'NGN',
        provider: 'PAYSTACK',
        reference,
        metadata: JSON.stringify({ ...init, saveCard: Boolean(saveCard) }),
      },
    })

    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { paymentId: payment.id, status: 'PENDING' } })

    // Persist user preference when requested
    if (typeof saveCard === 'boolean') {
      try {
        const current = user.preferencesJson ? JSON.parse(user.preferencesJson as any) : {}
        const nextPrefs = { ...current, saveCard: Boolean(saveCard) }
        await prisma.user.update({ where: { id: user.id }, data: { preferencesJson: JSON.stringify(nextPrefs) } })
      } catch {}
    }

    return NextResponse.json({ authorizationUrl: init.authorization_url, reference })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}


