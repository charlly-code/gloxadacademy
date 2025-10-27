import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const page = Math.max(1, Number(url.searchParams.get('page') || 1))
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') || 12)))
    const skip = (page - 1) * pageSize
    const q = url.searchParams.get('q') || undefined

    // find tutor profile id for this user
    const tutor = await prisma.tutorProfile.findFirst({ where: { userId: payload.sub }, select: { id: true } })
    if (!tutor) return NextResponse.json({ items: [], page, pageSize, total: 0 })

    const where: any = { instructorId: tutor.id }
    if (q) {
      // MySQL default collations are case-insensitive; remove unsupported mode option
      where.OR = [
        { title: { contains: q } },
        { subtitle: { contains: q } },
      ]
    }

    const [items, total] = await Promise.all([
      prisma.course.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
        select: {
          id: true,
          title: true,
          subtitle: true,
          imageUrl: true,
          priceCents: true,
          currency: true,
          rating: true,
          reviewsCount: true,
        }
      }),
      prisma.course.count({ where })
    ])

    return NextResponse.json({ items, page, pageSize, total })
  } catch (e:any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}


