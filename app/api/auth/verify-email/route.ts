import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signAccessToken, signRefreshToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { token } = await req.json()
    if (!token) return NextResponse.json({ error: 'Missing token' }, { status: 400 })
    const record = await prisma.verificationToken.findUnique({ 
      where: { token },
      include: { user: true }
    })
    if (!record || record.expiresAt < new Date()) return NextResponse.json({ error: 'Invalid token' }, { status: 400 })

    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
      prisma.verificationToken.delete({ where: { id: record.id } }),
    ])

    // Generate authentication tokens
    const accessToken = signAccessToken({ sub: record.user.id, role: record.user.role })
    const refreshToken = signRefreshToken({ sub: record.user.id, role: record.user.role })

    // Persist refresh token
    const decoded = JSON.parse(Buffer.from(refreshToken.split('.')[1], 'base64').toString())
    const expiresAt = new Date(decoded.exp * 1000)
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: record.user.id, expiresAt } })

    return NextResponse.json({ 
      success: true, 
      accessToken, 
      refreshToken,
      user: {
        id: record.user.id,
        fullName: record.user.fullName,
        email: record.user.email,
        role: record.user.role
      }
    })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


