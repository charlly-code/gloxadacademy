import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'
import { nanoid } from 'nanoid'
import { paystackCreateTransferRecipient, paystackInitiateTransfer } from '@/lib/paystack'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { amountCents, currency = 'USD', provider = 'MANUAL', enrollmentId } = await req.json()
    if (!amountCents || !enrollmentId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const reference = nanoid(16)
    const payment = await prisma.payment.create({ data: { userId: payload.sub, amountCents, currency, provider, reference } })

    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { paymentId: payment.id, status: 'PENDING' } })

    // Normally return initialization data for provider checkout here
    return NextResponse.json({ reference, paymentId: payment.id })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const { reference, status } = await req.json()
    if (!reference || !status) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const payment = await prisma.payment.findUnique({ where: { reference } })
    if (!payment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const newStatus = status.toUpperCase()
    await prisma.payment.update({ where: { id: payment.id }, data: { status: newStatus } })

    if (newStatus === 'SUCCESS') {
      await prisma.enrollment.updateMany({ where: { paymentId: payment.id }, data: { status: 'ENROLLED' } })
    } else if (newStatus === 'FAILED') {
      await prisma.enrollment.updateMany({ where: { paymentId: payment.id }, data: { status: 'CANCELLED' } })
    }

    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { amountNaira, bankCode, accountNumber, accountName, reason } = await req.json()
    if (!amountNaira || !bankCode || !accountNumber) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const tutor = await prisma.tutorProfile.findFirst({ where: { userId: payload.sub } })
    if (!tutor) return NextResponse.json({ error: 'Only tutors can withdraw' }, { status: 403 })

    const amountKobo = Math.round(Number(amountNaira) * 100)

    // Validate and resolve bank account with Paystack to avoid "Cannot resolve account"
    const secretKey = process.env.PAYSTACK_SECRET_KEY
    if (!secretKey) return NextResponse.json({ error: 'PAYSTACK_SECRET_KEY not configured' }, { status: 500 })
    const bank_code = String(bankCode).trim()
    const account_number = String(accountNumber).replace(/\D/g, '')
    if (account_number.length !== 10) {
      return NextResponse.json({ error: 'Account number must be 10 digits' }, { status: 400 })
    }
    // Call Paystack resolve endpoint
    const resolveRes = await fetch(`https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(account_number)}&bank_code=${encodeURIComponent(bank_code)}` , {
      headers: { Authorization: `Bearer ${secretKey}` },
      cache: 'no-store',
    })
    const resolveData = await resolveRes.json().catch(()=>({ status: false }))
    if (!resolveRes.ok || !resolveData?.status) {
      const msg = resolveData?.message || 'Cannot resolve account'
      return NextResponse.json({ error: msg }, { status: 400 })
    }
    const resolvedName: string | undefined = resolveData?.data?.account_name
    // Always (re)create a transfer recipient for provided account to avoid stale/invalid codes
    let recipientCode: string
    {
      const recipient = await paystackCreateTransferRecipient({
        type: 'nuban',
        name: String(accountName || resolvedName || 'Unnamed'),
        account_number,
        bank_code,
        currency: 'NGN',
      })
      recipientCode = recipient.recipient_code
      // Best-effort cache of last recipient
      try { await prisma.tutorProfile.update({ where: { id: tutor.id }, data: { paystackRecipientCode: recipientCode } }) } catch {}
    }

    const reference = nanoid(16)
    let transfer
    try {
      transfer = await paystackInitiateTransfer({
        amountKobo,
        recipient_code: recipientCode,
        reason: reason || 'Tutor withdrawal',
        reference,
      })
    } catch (e: any) {
      const msg = String(e?.message || '')
      // If recipient is invalid for any reason, recreate recipient and retry once
      if (msg.toLowerCase().includes('recipient') && msg.toLowerCase().includes('invalid')) {
        const recipient = await paystackCreateTransferRecipient({
          type: 'nuban',
          name: String(accountName || resolvedName || 'Unnamed'),
          account_number,
          bank_code,
          currency: 'NGN',
        })
        recipientCode = recipient.recipient_code
        transfer = await paystackInitiateTransfer({
          amountKobo,
          recipient_code: recipientCode,
          reason: reason || 'Tutor withdrawal',
          reference,
        })
      } else {
        throw e
      }
    }

    await prisma.payout.create({
      data: {
        userId: payload.sub,
        amountCents: amountKobo,
        currency: 'NGN',
        provider: 'PAYSTACK',
        reference,
        status: (transfer as any).status?.toUpperCase?.() || 'PENDING',
      },
    })

    return NextResponse.json({ reference, status: (transfer as any).status })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const list = url.searchParams.get('list')
  if (list === 'banks') {
    try {
      const country = url.searchParams.get('country') || 'NG'
      const secretKey = process.env.PAYSTACK_SECRET_KEY
      if (!secretKey) return NextResponse.json({ error: 'PAYSTACK_SECRET_KEY not configured' }, { status: 500 })

      const paystackRes = await fetch(`https://api.paystack.co/bank`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: 'no-store',
      })
      const data = await paystackRes.json()
      if (!paystackRes.ok || !data?.status) {
        const msg = data?.message || 'Failed to fetch banks from Paystack'
        return NextResponse.json({ error: msg }, { status: 502 })
      }
      return NextResponse.json(data.data)
    } catch (e: any) {
      return NextResponse.json({ error: e?.message || 'Failed to fetch banks' }, { status: 500 })
    }
  }

  // List transactions (payments) - admin only
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (payload.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const page = Math.max(1, Number(url.searchParams.get('page') || 1))
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') || 20)))
    const skip = (page - 1) * pageSize
    const status = url.searchParams.get('status') || undefined
    const q = url.searchParams.get('q') || undefined
    const from = url.searchParams.get('from') || undefined
    const to = url.searchParams.get('to') || undefined
    const asCsv = url.searchParams.get('csv') === '1'

    const where: any = {}
    if (status) where.status = status.toUpperCase()
    if (q) {
      where.OR = [
        { reference: { contains: q, mode: 'insensitive' } },
        { user: { fullName: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
      ]
    }
    if (from || to) {
      where.createdAt = {}
      if (from) where.createdAt.gte = new Date(from)
      if (to) {
        const end = new Date(to)
        // include the full day for 'to' by setting to end of day
        end.setHours(23, 59, 59, 999)
        where.createdAt.lte = end
      }
    }

    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          enrollment: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.payment.count({ where }),
    ])

    if (asCsv) {
      const header = ['Date','Reference','User Name','User Email','Amount','Currency','Provider','Status']
      const lines = items.map(p=> [
        new Date(p.createdAt).toISOString(),
        p.reference,
        (p as any).user?.fullName || '',
        (p as any).user?.email || '',
        String(p.amountCents),
        p.currency,
        p.provider,
        p.status,
      ].map(v=> `"${String(v).replace(/"/g,'""')}"`).join(','))
      const csv = [header.join(','), ...lines].join('\n')
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="transactions_${Date.now()}.csv"`,
        },
      })
    }

    return NextResponse.json({ items, page, pageSize, total })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


