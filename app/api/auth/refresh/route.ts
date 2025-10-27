import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyRefreshToken, signAccessToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { refreshToken } = await req.json()
    if (!refreshToken) return NextResponse.json({ error: 'Missing token' }, { status: 400 })

    const tokenRecord = await prisma.refreshToken.findUnique({ where: { token: refreshToken } })
    if (!tokenRecord || tokenRecord.revokedAt || tokenRecord.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const payload = verifyRefreshToken(refreshToken)
    if (!payload) return NextResponse.json({ error: 'Invalid token' }, { status: 401 })

    const accessToken = signAccessToken({ sub: payload.sub, role: payload.role })
    return NextResponse.json({ accessToken })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


