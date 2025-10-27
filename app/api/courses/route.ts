import { NextResponse } from 'next/server'
import { prisma, ensureTutorProfile } from '@/lib/prisma'
import { CreateCourseSchema } from '@/lib/validation'
import { verifyAccessToken } from '@/lib/auth'

export async function GET() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: { category: true, instructor: { include: { user: true } }, modules: { include: { lessons: true } } },
  })
  return NextResponse.json(courses)
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const parsed = CreateCourseSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    const data = parsed.data
    
    // Ensure tutor profile exists for the authenticated user
    let tutor;
    try {
      tutor = await ensureTutorProfile(payload.sub)
    } catch (error: any) {
      return NextResponse.json({ error: error.message || 'User is not authorized to create courses' }, { status: 403 })
    }

    const slug = data.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    const course = await prisma.course.create({
      data: {
        title: data.title,
        slug,
        subtitle: data.subtitle,
        description: data.description,
        priceCents: data.priceCents,
        currency: data.currency,
        level: data.level,
        durationHours: data.durationHours ?? 0,
        selfPaced: typeof data.selfPaced === 'boolean' ? data.selfPaced : true,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        courseType: data.courseType || (data.priceCents === 0 ? 'FREE' : (data.selfPaced === false ? 'TRIMESTER' : 'PAID')),
        category: data.categoryId ? { connect: { id: data.categoryId } } : undefined,
        instructor: { connect: { id: tutor.id } },
        skillsJson: data.skills ? JSON.stringify(data.skills) : null,
        imageUrl: data.imageUrl || null,
        videoUrl: data.videoUrl || null,
        modules: { create: data.modules?.map((m) => ({ order: m.order, title: m.title, description: m.description, hours: m.hours ?? 0 })) },
      },
    })
    return NextResponse.json(course, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}


