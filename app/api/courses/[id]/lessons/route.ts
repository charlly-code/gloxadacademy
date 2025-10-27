import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

type Params = { params: { id: string } }

export async function GET(_req: Request, { params }: Params) {
  try {
    // Try to find by ID first, then by slug
    let course = await prisma.course.findFirst({
      where: { 
        OR: [
          { id: params.id },
          { slug: params.id }
        ]
      },
      select: { id: true }
    })
    
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    
    const modules = await prisma.courseModule.findMany({
      where: { courseId: course.id },
      orderBy: { order: 'asc' },
      include: { lessons: { orderBy: { order: 'asc' } } }
    })
    
    return NextResponse.json(modules)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
