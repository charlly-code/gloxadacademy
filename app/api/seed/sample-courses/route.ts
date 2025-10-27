import { NextResponse } from 'next/server'
import { prisma, ensureTutorProfile } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Ensure tutor profile exists
    const tutor = await ensureTutorProfile(payload.sub)

    // Ensure categories exist (if none, create a few defaults)
    let categories = await prisma.category.findMany()
    if (categories.length === 0) {
      const defaults = ['Design', 'Data & AI', 'Web Development', 'Cyber Security', 'Product Management']
      await prisma.category.createMany({ data: defaults.map(name => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g,'-') })) })
      categories = await prisma.category.findMany()
    }

    const sampleTitles = [
      'Intro to Web Development', 'Mastering CSS', 'JavaScript Essentials', 'React Fundamentals', 'Advanced TypeScript',
      'UI/UX Design Basics', 'Data Analysis with Python', 'Intro to Cyber Security', 'Cloud Computing 101', 'APIs and Microservices',
      'Database Design', 'Git & GitHub Workflow', 'Next.js Bootcamp', 'DevOps Foundations', 'Docker for Developers',
      'Kubernetes for Beginners', 'Product Management 101', 'Agile & Scrum', 'Machine Learning Intro', 'Data Visualization'
    ]

    const sampleImages = [
      'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?q=80&w=1200&auto=format&fit=crop'
    ]
    const sampleVideo = 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4'

    // Choose course types in a mix
    const types = ['FREE','PAID','TRIMESTER','SCHOLARSHIP','PAID','PAID','FREE','TRIMESTER','PAID','FREE'] as const

    // Create 20 courses (idempotent-ish by slug uniqueness)
    const created: any[] = []
    for (let i = 0; i < 20; i++) {
      const baseTitle = sampleTitles[i % sampleTitles.length]
      const title = `${baseTitle} ${i+1}`
      const slug = title.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)+/g,'')
      const courseType = types[i % types.length]
      const priceCents = courseType === 'FREE' ? 0 : (Math.floor(Math.random()*10)+5) * 10000 // 5k - 15k NGN
      const selfPaced = courseType !== 'TRIMESTER'
      const startDate = selfPaced ? null : new Date(Date.now() + (1000*60*60*24*14)) // 2 weeks ahead
      const category = categories[i % categories.length]
      const imageUrl = sampleImages[i % sampleImages.length]

      // upsert by slug to avoid duplicates if re-run
      const existing = await prisma.course.findUnique({ where: { slug } })
      if (existing) { created.push(existing); continue }

      const c = await prisma.course.create({
        data: {
          title,
          slug,
          description: 'Auto-generated sample course for demo purposes.',
          priceCents,
          currency: 'NGN',
          level: 'Beginner',
          durationHours: Math.floor(Math.random()*15)+5,
          selfPaced,
          startDate: startDate || undefined,
          imageUrl,
          videoUrl: sampleVideo,
          courseType: courseType as any,
          category: { connect: { id: category.id } },
          instructor: { connect: { id: tutor.id } },
          skillsJson: JSON.stringify(['HTML','CSS','JavaScript'].slice(0, (i%3)+1))
        }
      })
      created.push(c)
    }

    return NextResponse.json({ count: created.length, courses: created })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}


