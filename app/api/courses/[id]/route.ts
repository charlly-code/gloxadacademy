import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

type Params = { params: { id: string } }

export async function GET(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    
    // Try to find by ID first, then by slug
    let course = await prisma.course.findUnique({
      where: { id },
      include: { 
        category: true, 
        instructor: { include: { user: true } }, 
        modules: { 
          orderBy: { order: 'asc' }, 
          include: { lessons: { orderBy: { order: 'asc' } } } 
        }, 
        reviews: true,
        _count: { select: { enrollments: true } }
      },
    })
    
    // If not found by ID, try by slug
    if (!course) {
      course = await prisma.course.findUnique({
        where: { slug: id },
        include: { 
          category: true, 
          instructor: { include: { user: true } }, 
          modules: { 
            orderBy: { order: 'asc' }, 
            include: { lessons: { orderBy: { order: 'asc' } } } 
          }, 
          reviews: true,
          _count: { select: { enrollments: true } }
        },
      })
    }
    
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    
    // If user is authenticated, check if they have access to this course
    if (payload) {
      // Check if user is the instructor of this course or is an admin
      const hasAccess = course.instructor.userId === payload.sub || payload.role === 'ADMIN'
      if (!hasAccess) {
        return NextResponse.json({ error: 'Course not found or you don\'t have access to it' }, { status: 404 })
      }
    }
    
    return NextResponse.json(course)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { id: courseId } = await params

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

    // Update course data
    const updateData: any = {}
    
    if (body.skills) {
      updateData.skillsJson = JSON.stringify(body.skills)
    }
    
    if (body.requirements) {
      updateData.requirementsJson = JSON.stringify(body.requirements)
    }
    
    if (body.whatYouWillLearn) {
      updateData.whatYouWillLearnJson = JSON.stringify(body.whatYouWillLearn)
    }
    
    if (body.targetAudience) {
      updateData.targetAudience = body.targetAudience
    }

    if (body.modules) {
      // Delete existing modules and lessons
      await prisma.lesson.deleteMany({
        where: { module: { courseId } }
      })
      await prisma.courseModule.deleteMany({
        where: { courseId }
      })

      // Create new modules and lessons
      if (body.modules.length > 0) {
        await prisma.courseModule.createMany({
          data: body.modules.map((module: any, index: number) => ({
            courseId,
            order: index + 1,
            title: module.title,
            description: module.description || '',
            hours: 0
          }))
        })

        // Get the created modules
        const createdModules = await prisma.courseModule.findMany({
          where: { courseId },
          orderBy: { order: 'asc' }
        })

        // Create lessons for each module
        for (let i = 0; i < body.modules.length; i++) {
          const module = body.modules[i]
          const createdModule = createdModules[i]
          
          if (module.lessons && module.lessons.length > 0) {
            await prisma.lesson.createMany({
              data: module.lessons.map((lesson: any, lessonIndex: number) => ({
                moduleId: createdModule.id,
                order: lessonIndex + 1,
                title: lesson.title,
                description: lesson.description || '',
                durationSecs: lesson.durationSecs || 0,
                isPreview: lesson.isPreview || false
              }))
            })
          }
        }
      }
    }

    // Update other fields if provided
    if (body.title) updateData.title = body.title
    if (body.subtitle) updateData.subtitle = body.subtitle
    if (body.description) updateData.description = body.description
    if (body.priceCents !== undefined) updateData.priceCents = body.priceCents
    if (body.currency) updateData.currency = body.currency
    if (body.level) updateData.level = body.level
    if (body.durationHours !== undefined) updateData.durationHours = body.durationHours
    if (typeof body.selfPaced === 'boolean') updateData.selfPaced = body.selfPaced
    if (body.startDate) updateData.startDate = new Date(body.startDate)
    if (body.courseType) updateData.courseType = body.courseType

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: updateData,
      include: {
        modules: {
          orderBy: { order: 'asc' },
          include: { lessons: { orderBy: { order: 'asc' } } }
        }
      }
    })

    return NextResponse.json(updatedCourse)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const authHeader = _req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id: courseId } = await params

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

    // Delete course (cascade will handle modules and lessons)
    await prisma.course.delete({
      where: { id: courseId }
    })

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
