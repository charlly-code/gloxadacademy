import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') || 20)))
  const skip = (page - 1) * pageSize
  const q = url.searchParams.get('q') || undefined

  const where: any = {}
  if (q) {
    where.OR = [
      { user: { fullName: { contains: q, mode: 'insensitive' } } },
      { user: { email: { contains: q, mode: 'insensitive' } } },
    ]
  }

  const [items, total] = await Promise.all([
    prisma.tutorProfile.findMany({
      where,
      include: { user: true, courses: true },
      orderBy: { id: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.tutorProfile.count({ where }),
  ])

  return NextResponse.json({ items, page, pageSize, total })
}


