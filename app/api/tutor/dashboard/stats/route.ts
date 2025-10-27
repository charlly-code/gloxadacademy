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
      return NextResponse.json({ error: error.message || 'User is not authorized to access tutor dashboard' }, { status: 403 })
    }
    
    // Get tutor profile with user data
    const tutorWithUser = await prisma.tutorProfile.findFirst({
      where: { userId: payload.sub },
      include: { user: true }
    })

    const courses = await prisma.course.findMany({ 
      where: { instructorId: tutor.id }, 
      select: { id: true, selfPaced: true, rating: true, reviewsCount: true }
    })
    const courseIds = courses.map(c => c.id)

    const [enrollCounts, completedCounts, payments, reviews] = await Promise.all([
      prisma.enrollment.count({ where: { courseId: { in: courseIds } } }),
      prisma.enrollment.count({ where: { courseId: { in: courseIds }, status: 'COMPLETED' } }),
      prisma.payment.findMany({ 
        where: { 
          enrollment: { some: { courseId: { in: courseIds } } }, 
          status: 'SUCCESS' 
        },
        select: { amountCents: true, createdAt: true }
      }),
      prisma.review.findMany({ 
        where: { courseId: { in: courseIds } },
        select: { rating: true, createdAt: true }
      })
    ])

    const totalEarning = payments.reduce((sum, p) => sum + (p.amountCents || 0), 0)

    // Active courses: simple heuristic - selfPaced true counts as active
    const activeCourses = courses.filter(c => c.selfPaced).length

    // Generate revenue data for the last 30 days
    const revenueData = generateRevenueData(payments)

    // Generate rating data
    const ratingData = generateRatingData(reviews)

    // Calculate profile completion percentage
    const profileCompletion = calculateProfileCompletion(tutorWithUser!)

    return NextResponse.json({
      coursesUploaded: courses.length,
      activeCourses,
      completedCourses: completedCounts,
      totalEarning,
      courseSold: enrollCounts,
      tutorInfo: {
        name: tutorWithUser!.user.fullName,
        email: tutorWithUser!.user.email,
        bio: tutorWithUser!.bio,
        expertise: tutorWithUser!.expertise,
        rating: tutorWithUser!.rating,
        totalLearners: tutorWithUser!.totalLearners,
        totalCourses: tutorWithUser!.totalCourses
      },
      revenueData,
      ratingData,
      profileCompletion
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

function generateRevenueData(payments: any[]) {
  const data = []
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  
  for (let i = 0; i < 31; i++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)
    
    const dayPayments = payments.filter(p => {
      const paymentDate = new Date(p.createdAt)
      return paymentDate.toDateString() === date.toDateString()
    })
    
    const dayRevenue = dayPayments.reduce((sum, p) => sum + (p.amountCents || 0), 0)
    
    data.push({
      name: date.toLocaleDateString('en-US', { day: '2-digit' }),
      full_date: date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: dayRevenue
    })
  }
  
  return data
}

function generateRatingData(reviews: any[]) {
  if (reviews.length === 0) {
    return {
      overallRating: 0,
      starRatings: [
        { stars: 5, count: 0, percent: 0 },
        { stars: 4, count: 0, percent: 0 },
        { stars: 3, count: 0, percent: 0 },
        { stars: 2, count: 0, percent: 0 },
        { stars: 1, count: 0, percent: 0 }
      ],
      ratingTrend: []
    }
  }

  const overallRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length

  // Star rating breakdown
  const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  reviews.forEach(review => {
    starCounts[review.rating as keyof typeof starCounts]++
  })

  const starRatings = Object.entries(starCounts).map(([stars, count]) => ({
    stars: parseInt(stars),
    count,
    percent: Math.round((count / reviews.length) * 100)
  })).reverse()

  // Generate rating trend for the last 7 days
  const ratingTrend = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    
    const dayReviews = reviews.filter(r => {
      const reviewDate = new Date(r.createdAt)
      return reviewDate.toDateString() === date.toDateString()
    })
    
    const dayRating = dayReviews.length > 0 
      ? dayReviews.reduce((sum, r) => sum + r.rating, 0) / dayReviews.length 
      : 0
    
    ratingTrend.push({
      name: `day${7-i}`,
      value: dayRating
    })
  }

  return {
    overallRating: Math.round(overallRating * 10) / 10,
    starRatings,
    ratingTrend
  }
}

function calculateProfileCompletion(tutor: any) {
  let completed = 0
  let total = 4
  
  if (tutor.bio && tutor.bio.trim()) completed++
  if (tutor.expertise && tutor.expertise.trim()) completed++
  if (tutor.user.fullName && tutor.user.fullName.trim()) completed++
  if (tutor.user.email && tutor.user.email.trim()) completed++
  
  return Math.round((completed / total) * 100)
}


