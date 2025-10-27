import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  const payload = token ? verifyAccessToken(token) : null
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const enrollments = await prisma.enrollment.findMany({ where: { userId: payload.sub }, include: { course: true } })
  return NextResponse.json(enrollments)
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { courseId } = await req.json()
    if (!courseId) return NextResponse.json({ error: 'courseId required' }, { status: 400 })
    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: payload.sub, courseId } },
      update: {},
      create: { userId: payload.sub, courseId },
    })
    return NextResponse.json(enrollment, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


