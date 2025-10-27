import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { hashPassword } from '@/lib/hash'
import { sendVerificationEmail } from '@/lib/mail'

const TutorRegisterSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  expertise: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    console.log('Tutor registration payload:', body) // Debug log
    const parsed = TutorRegisterSchema.safeParse(body)
    if (!parsed.success) {
      console.log('Validation errors:', parsed.error) // Debug log
      return NextResponse.json({ error: 'Invalid payload', details: parsed.error }, { status: 400 })
    }
    const { fullName, email, password, expertise } = parsed.data

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return NextResponse.json({ error: 'Email already in use' }, { status: 409 })

    const passwordHash = await hashPassword(password)
    const user = await prisma.user.create({ data: { fullName, email, passwordHash, role: 'TUTOR' } })
    await prisma.tutorProfile.create({ data: { userId: user.id, expertise: expertise || null } })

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
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


