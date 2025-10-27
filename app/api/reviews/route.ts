import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const courseId = searchParams.get('courseId') || undefined
    const take = Number(searchParams.get('take') || 20)
    const skip = Number(searchParams.get('skip') || 0)

    const where = courseId ? { courseId } : {}
    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        course: true,
      },
      take: Math.min(take, 100),
      skip: skip < 0 ? 0 : skip,
    })

    return NextResponse.json(reviews)
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { courseId, rating, comment } = await req.json()
    if (!courseId || !rating) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const review = await prisma.review.upsert({
      where: { userId_courseId: { userId: payload.sub, courseId } },
      update: { rating, comment },
      create: { userId: payload.sub, courseId, rating, comment },
    })
    return NextResponse.json(review, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


