import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  const payload = token ? verifyAccessToken(token) : null
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const url = new URL(req.url)
  const courseId = url.searchParams.get('courseId')
  if (!courseId) return NextResponse.json({ error: 'courseId required' }, { status: 400 })

  const progress = await prisma.courseProgress.findUnique({ where: { userId_courseId: { userId: payload.sub, courseId } } })
  return NextResponse.json(progress || null)
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { courseId, completedModules, totalModules, currentLessonId, currentPositionSec } = await req.json()
    if (!courseId) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const percent = totalModules && totalModules > 0 ? Math.min(100, Math.round((Number(completedModules || 0) / Number(totalModules)) * 100)) : 0
    const progress = await prisma.courseProgress.upsert({
      where: { userId_courseId: { userId: payload.sub, courseId } },
      update: { completedModules: completedModules ?? 0, totalModules: totalModules ?? 0, percentComplete: percent },
      create: { userId: payload.sub, courseId, completedModules: completedModules ?? 0, totalModules: totalModules ?? 0, percentComplete: percent },
    })
    // Attach meta via a separate table or leave as-is; for now, return fields back for client
    return NextResponse.json({ ...progress, currentLessonId, currentPositionSec })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


