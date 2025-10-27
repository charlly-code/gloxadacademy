import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/hash'
import { signAccessToken, signRefreshToken } from '@/lib/auth'
import { z } from 'zod'

const GoogleAuthSchema = z.object({
  email: z.string().email(),
  name: z.string(),
  picture: z.string().optional(),
  role: z.enum(['STUDENT', 'TUTOR']).default('STUDENT'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = GoogleAuthSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }
    
    const { email, name, picture, role } = parsed.data
    
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      // User exists, generate tokens and return
      const accessToken = signAccessToken({ sub: existingUser.id, role: existingUser.role })
      const refreshToken = signRefreshToken({ sub: existingUser.id, role: existingUser.role })

      // persist refresh token
      const decoded = JSON.parse(Buffer.from(refreshToken.split('.')[1], 'base64').toString())
      const expiresAt = new Date(decoded.exp * 1000)
      await prisma.refreshToken.create({ data: { token: refreshToken, userId: existingUser.id, expiresAt } })

      return NextResponse.json({ 
        success: true, 
        accessToken,
        refreshToken,
        user: {
          id: existingUser.id,
          email: existingUser.email,
          fullName: existingUser.fullName,
          role: existingUser.role
        }
      })
    }
    
    // Create new user
    const user = await prisma.user.create({
      data: {
        email,
        fullName: name,
        passwordHash: await hashPassword('google-auth-' + Date.now()),
        role,
        emailVerifiedAt: new Date(),
      }
    })
    
    // If tutor, create tutor profile
    if (role === 'TUTOR') {
      await prisma.tutorProfile.create({
        data: {
          userId: user.id,
          expertise: 'General',
        }
      })
    }

    // Generate tokens for new user
    const accessToken = signAccessToken({ sub: user.id, role: user.role })
    const refreshToken = signRefreshToken({ sub: user.id, role: user.role })

    // persist refresh token
    const decoded = JSON.parse(Buffer.from(refreshToken.split('.')[1], 'base64').toString())
    const expiresAt = new Date(decoded.exp * 1000)
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } })
    
    return NextResponse.json({ 
      success: true, 
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      }
    })
    
  } catch (error) {
    console.error('Google auth error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
