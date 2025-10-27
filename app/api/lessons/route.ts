import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const { moduleId, title, description, videoUrl, durationSecs } = await req.json()
    if (!moduleId || !title) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const count = await prisma.lesson.count({ where: { moduleId } })
    const lesson = await prisma.lesson.create({ data: { moduleId, title, description, videoUrl, durationSecs: Number(durationSecs) || 0, order: count + 1 } })
    return NextResponse.json(lesson)
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


