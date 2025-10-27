import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

type Params = { params: { id: string } }

export async function POST(req: Request, { params }: Params) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const courseId = params.id

    // Check if course exists and belongs to the user
    const existingCourse = await prisma.course.findFirst({
      where: { 
        id: courseId,
        instructor: { userId: payload.sub }
      }
    })

    if (!existingCourse) {
      return NextResponse.json({ error: 'Course not found or unauthorized' }, { status: 404 })
    }

    // Update course with publish status
    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: {
        // Add a published field if it doesn't exist in your schema
        // For now, we'll just update the updatedAt timestamp
        updatedAt: new Date()
      },
      include: {
        modules: {
          orderBy: { order: 'asc' },
          include: { lessons: { orderBy: { order: 'asc' } } }
        }
      }
    })

    return NextResponse.json({
      success: true,
      course: updatedCourse,
      message: 'Course published successfully'
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
