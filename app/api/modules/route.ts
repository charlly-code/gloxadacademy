import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const { courseId, title, description } = await req.json()
    if (!courseId || !title) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const count = await prisma.courseModule.count({ where: { courseId } })
    const module = await prisma.courseModule.create({ data: { courseId, title, description, order: count + 1 } })
    return NextResponse.json(module)
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}


