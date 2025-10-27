import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  const payload = token ? verifyAccessToken(token) : null
  
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  
  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { role: true }
  })
  
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const [
      totalStudents,
      totalTutors,
      totalCourses,
      totalEnrollments,
      totalRevenue,
      completedCourses,
      recentUsers,
      topTutors
    ] = await Promise.all([
      // Total students
      prisma.user.count({ where: { role: 'STUDENT' } }),
      
      // Total tutors
      prisma.user.count({ where: { role: 'TUTOR' } }),
      
      // Total courses
      prisma.course.count(),
      
      // Total enrollments
      prisma.enrollment.count(),
      
      // Total revenue (sum of successful payments)
      prisma.payment.aggregate({
        where: { status: 'SUCCESS' },
        _sum: { amountCents: true }
      }),
      
      // Completed courses
      prisma.enrollment.count({ where: { status: 'COMPLETED' } }),
      
      // Recent users (last 10)
      prisma.user.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          createdAt: true
        }
      }),
      
      // Top tutors by course count
      prisma.tutorProfile.findMany({
        take: 5,
        orderBy: { totalCourses: 'desc' },
        include: {
          user: {
            select: { fullName: true }
          }
        }
      })
    ])

    // Calculate revenue in dollars
    const revenue = totalRevenue._sum.amountCents ? totalRevenue._sum.amountCents / 100 : 0

    return NextResponse.json({
      totalStudents,
      totalTutors,
      totalCourses,
      totalEnrollments,
      totalRevenue: revenue,
      completedCourses,
      recentUsers,
      topTutors: topTutors.map(tutor => ({
        name: tutor.user.fullName,
        courses: tutor.totalCourses,
        image: '/images/tutor.png' // Default image
      }))
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
