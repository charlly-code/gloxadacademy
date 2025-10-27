import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPaystackSignature } from '@/lib/paystack'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const rawBody = await req.text()
  const signature = req.headers.get('x-paystack-signature')
  const ok = verifyPaystackSignature(rawBody, signature)
  if (!ok) return new NextResponse('Invalid signature', { status: 401 })

  const event = JSON.parse(rawBody)
  if (event?.event === 'charge.success') {
    const reference: string | undefined = event?.data?.reference
    if (reference) {
      const payment = await prisma.payment.findUnique({ where: { reference } })
      if (payment) {
        await prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS' } })
        await prisma.enrollment.updateMany({ where: { paymentId: payment.id }, data: { status: 'ENROLLED' } })
      }
    }
  } else if (event?.event === 'charge.failed') {
    const reference: string | undefined = event?.data?.reference
    if (reference) {
      const payment = await prisma.payment.findUnique({ where: { reference } })
      if (payment) {
        await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } })
        await prisma.enrollment.updateMany({ where: { paymentId: payment.id }, data: { status: 'CANCELLED' } })
      }
    }
  }

  return new NextResponse('OK')
}


