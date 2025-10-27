import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendVerificationEmail } from '@/lib/mail'

export async function POST(req: Request) {
  try {
    // Get the most recent unexpired verification token
    const verificationToken = await prisma.verificationToken.findFirst({
      where: {
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (!verificationToken) {
      return NextResponse.json({ error: 'No pending verification found' }, { status: 404 })
    }

    // Check if user is already verified
    if (verificationToken.user.emailVerifiedAt) {
      return NextResponse.json({ error: 'Email already verified' }, { status: 400 })
    }

    // Generate new verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    // Update verification token with new code
    await prisma.verificationToken.update({
      where: { id: verificationToken.id },
      data: { token: code, createdAt: new Date(), expiresAt }
    })

    // Send email (best-effort; failure should not leak secrets)
    try { 
      await sendVerificationEmail(verificationToken.user.email, code) 
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError)
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Verification code sent' })
  } catch (e) {
    console.error('Resend code error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
