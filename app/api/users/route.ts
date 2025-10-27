import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  const payload = token ? verifyAccessToken(token) : null
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') || 20)))
  const skip = (page - 1) * pageSize
  const q = url.searchParams.get('q') || undefined
  const role = url.searchParams.get('role') || undefined

  const where: any = {}
  if (role) where.role = role.toUpperCase()
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
    ]
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: { id: true, fullName: true, email: true, role: true, createdAt: true, preferencesJson: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ])

  return NextResponse.json({ items, page, pageSize, total })
}

export async function PATCH(req: Request) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  const payload = token ? verifyAccessToken(token) : null
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { fullName, password, preferences } = await req.json()
  const data:any = {}
  if (typeof fullName === 'string' && fullName.trim()) data.fullName = fullName.trim()
  if (typeof password === 'string' && password.length >= 6) {
    const { hashPassword } = await import('@/lib/hash')
    data.passwordHash = await hashPassword(password)
  }
  if (preferences && typeof preferences === 'object') data.preferencesJson = JSON.stringify(preferences)
  const updated = await prisma.user.update({ where: { id: payload.sub }, data })
  return NextResponse.json({ id: updated.id, fullName: updated.fullName, email: updated.email, role: updated.role, preferencesJson: updated.preferencesJson })
}


