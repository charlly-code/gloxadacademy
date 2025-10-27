import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { RegisterSchema } from '@/lib/validation'
import { hashPassword } from '@/lib/hash'
import { sendVerificationEmail } from '@/lib/mail'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    console.log('Request body:', body)
    const parsed = RegisterSchema.safeParse(body)
    if (!parsed.success) {
      console.log('Validation error:', parsed.error)
      return NextResponse.json({ 
        error: 'Invalid payload', 
        details: parsed.error.issues || parsed.error 
      }, { status: 400 })
    }

    const { fullName, email, password } = parsed.data

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    const user = await prisma.user.create({ data: { fullName, email, passwordHash } })

    // Create verification token (6-digit code) valid for 15 minutes
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    // Upsert to ensure single active token per user
    await prisma.verificationToken.upsert({
      where: { userId: user.id },
      update: { token: code, createdAt: new Date(), expiresAt },
      create: { userId: user.id, token: code, expiresAt },
    })

    // Send email (best-effort; failure should not leak secrets)
    try { await sendVerificationEmail(email, code) } catch {}

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


