import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get subjects (categories)
    const subjects = await prisma.category.findMany({
      select: {
        name: true,
        _count: {
          select: {
            courses: true
          }
        }
      }
    })

    // Get languages (hardcoded for now, could be made dynamic later)
    const languages = [
      { name: 'English', count: 0 },
      { name: 'Spanish', count: 0 },
      { name: 'French', count: 0 }
    ]

    // Get learning products
    const products = [
      { name: 'Course', count: 0 },
      { name: 'Specialization', count: 0 },
      { name: 'Professional Certificate', count: 0 },
      { name: 'MasterTrack Certificate', count: 0 }
    ]

    // Get levels
    const levels = [
      { name: 'Beginner', count: 0 },
      { name: 'Intermediate', count: 0 },
      { name: 'Advanced', count: 0 }
    ]

    // Get durations
    const durations = [
      { name: 'Less than 2 hours', count: 0 },
      { name: '1-4 weeks', count: 0 },
      { name: '1-3 months', count: 0 },
      { name: '3+ months', count: 0 }
    ]

    // Count courses for each category
    const subjectsWithCount = subjects.map(subject => ({
      name: subject.name,
      count: subject._count.courses
    }))

    // Get total course counts for other filters
    const totalCourses = await prisma.course.count()

    const languagesWithCount = languages.map(lang => ({
      ...lang,
      count: totalCourses // All courses are in English for now
    }))

    const productsWithCount = products.map(product => ({
      ...product,
      count: totalCourses // All are courses for now
    }))

    const levelsWithCount = levels.map(level => ({
      ...level,
      count: Math.floor(totalCourses / 3) // Rough distribution
    }))

    const durationsWithCount = durations.map(duration => ({
      ...duration,
      count: Math.floor(totalCourses / 4) // Rough distribution
    }))

    return NextResponse.json({
      subjects: subjectsWithCount,
      languages: languagesWithCount,
      products: productsWithCount,
      levels: levelsWithCount,
      durations: durationsWithCount
    })
  } catch (error) {
    console.error('Error fetching search filters:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}