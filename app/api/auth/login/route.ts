import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { LoginSchema } from '@/lib/validation'
import { comparePassword } from '@/lib/hash'
import { signAccessToken, signRefreshToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = LoginSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })

    const { email, password } = parsed.data
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !(await comparePassword(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const accessToken = signAccessToken({ sub: user.id, role: user.role })
    const refreshToken = signRefreshToken({ sub: user.id, role: user.role })

    // persist refresh token
    const decoded = JSON.parse(Buffer.from(refreshToken.split('.')[1], 'base64').toString())
    const expiresAt = new Date(decoded.exp * 1000)
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } })

    return NextResponse.json({ accessToken, refreshToken, user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } })
  } catch (e) {
    console.log('Login error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


