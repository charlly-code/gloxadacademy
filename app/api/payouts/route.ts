import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const payouts = await prisma.payout.findMany({
      where: { userId: payload.sub },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        amountCents: true,
        currency: true,
        provider: true,
        status: true,
        reference: true,
      }
    })

    return NextResponse.json(payouts)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}


