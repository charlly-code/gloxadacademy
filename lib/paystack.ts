import crypto from 'crypto'

type InitRequest = {
  email: string
  amountKobo: number
  reference: string
  callback_url?: string
  metadata?: Record<string, unknown>
}

export async function paystackInitialize(req: InitRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY not configured')

  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: req.email,
      amount: req.amountKobo,
      reference: req.reference,
      callback_url: req.callback_url,
      metadata: req.metadata,
      currency: 'NGN',
    }),
  })

  const data = await res.json()
  if (!res.ok || !data.status) {
    throw new Error(data?.message || 'Failed to initialize Paystack')
  }
  return data.data as { authorization_url: string; access_code: string; reference: string }
}

export function verifyPaystackSignature(rawBody: string, signature: string | null) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY as string
  if (!signature) return false
  const hash = crypto
    .createHmac('sha512', secretKey)
    .update(rawBody)
    .digest('hex')
  return hash === signature
}

type TransferRecipientRequest = {
  type: 'nuban'
  name: string
  account_number: string
  bank_code: string
  currency?: string
}

export async function paystackCreateTransferRecipient(req: TransferRecipientRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY not configured')
  const res = await fetch('https://api.paystack.co/transferrecipient', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...req, currency: req.currency || 'NGN' }),
  })
  const data = await res.json()
  if (!res.ok || !data.status) {
    throw new Error(data?.message || 'Failed to create transfer recipient')
  }
  return data.data as { recipient_code: string }
}

type InitiateTransferRequest = {
  amountKobo: number
  recipient_code: string
  reason?: string
  reference: string
}

export async function paystackInitiateTransfer(req: InitiateTransferRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY not configured')
  const res = await fetch('https://api.paystack.co/transfer', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'balance',
      amount: req.amountKobo,
      recipient: req.recipient_code,
      reason: req.reason,
      reference: req.reference,
    }),
  })
  const data = await res.json()
  if (!res.ok || !data.status) {
    throw new Error(data?.message || 'Failed to initiate transfer')
  }
  return data.data as { status: string; transfer_code: string; reference: string }
}

export async function paystackListBanks(country: string = 'NG') {
  const secretKey = process.env.PAYSTACK_SECRET_KEY
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY not configured')
  const res = await fetch(`https://api.paystack.co/bank?country=${encodeURIComponent(country)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  })
  const data = await res.json()
  if (!res.ok || !data.status) {
    throw new Error(data?.message || 'Failed to list banks')
  }
  return data.data as Array<{ name: string; slug: string; code: string; longcode?: string }>
}


