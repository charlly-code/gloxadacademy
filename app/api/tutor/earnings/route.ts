import { NextResponse } from 'next/server'
import { prisma, ensureTutorProfile } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Ensure tutor profile exists for the authenticated user
    let tutor;
    try {
      tutor = await ensureTutorProfile(payload.sub)
    } catch (error: any) {
      return NextResponse.json({ error: error.message || 'User is not authorized to access tutor earnings' }, { status: 403 })
    }

    const courses = await prisma.course.findMany({ where: { instructorId: tutor.id }, select: { id: true } })
    const courseIds = courses.map(c => c.id)

    const payments = await prisma.payment.findMany({
      where: { status: 'SUCCESS', enrollment: { some: { courseId: { in: courseIds } } } },
    })

    const totalEarnedCents = payments.reduce((sum, p) => sum + (p.amountCents || 0), 0)

    const startOfDay = new Date()
    startOfDay.setHours(0,0,0,0)
    const todayPayments = payments.filter(p => p.createdAt >= startOfDay)
    const todayRevenueCents = todayPayments.reduce((sum, p) => sum + (p.amountCents || 0), 0)

    // No withdrawals model; expose zero for now
    const totalWithdrawnCents = 0

    return NextResponse.json({ totalEarnedCents, todayRevenueCents, totalWithdrawnCents })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}


