import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get categories from database
    const categories = await prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' }
    })

    // Get trending courses (most enrolled courses)
    const trendingCourses = await prisma.course.findMany({
      take: 6,
      orderBy: { enrollments: { _count: 'desc' } },
      select: { 
        id: true, 
        title: true, 
        slug: true,
        enrollments: { select: { id: true } }
      }
    })

    // Get course types from database or use defaults
    const courseTypes = [
      { name: 'Trimester Courses', slug: 'trimester-courses', description: 'Structured courses with deadlines' },
      { name: 'Free Courses', slug: 'free-courses', description: 'Learn without cost' },
      { name: 'Scholarship', slug: 'scholarships', description: 'Apply for financial aid' }
    ]

    // Get popular roles/skills from course data
    const popularRoles = await prisma.course.findMany({
      select: { skillsJson: true },
      where: { skillsJson: { not: null } }
    })

    // Extract and count skills
    const skillCounts: Record<string, number> = {}
    popularRoles.forEach(course => {
      if (course.skillsJson) {
        const skills = Array.isArray(course.skillsJson) 
          ? course.skillsJson 
          : JSON.parse(course.skillsJson as string)
        
        skills.forEach((skill: string) => {
          skillCounts[skill] = (skillCounts[skill] || 0) + 1
        })
      }
    })

    // Get top 7 most popular skills
    const topRoles = Object.entries(skillCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 7)
      .map(([skill]) => skill)

    return NextResponse.json({
      categories: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        slug: cat.name.toLowerCase().replace(/\s+/g, '-')
      })),
      roles: topRoles,
      trendingCourses: trendingCourses.map(course => ({
        id: course.id,
        title: course.title,
        slug: course.slug,
        enrollmentsCount: course.enrollments.length
      })),
      courseTypes
    })
  } catch (error) {
    console.error('Error fetching explore menu data:', error)
    
    // Fallback to static data if database fails
    return NextResponse.json({
      categories: [
        { id: '1', name: 'Development & Engineering', slug: 'development-engineering' },
        { id: '2', name: 'Data & AI', slug: 'data-ai' },
        { id: '3', name: 'Design & User Experience', slug: 'design-ux' },
        { id: '4', name: 'Product & Business', slug: 'product-business' },
        { id: '5', name: 'Security & Infrastructure', slug: 'security-infrastructure' },
        { id: '6', name: 'Digital Marketing', slug: 'digital-marketing' }
      ],
      roles: [
        'Cyber Security',
        'IT Support', 
        'Frontend Developer',
        'Backend Developer',
        'Full-Stack Developer',
        'DevOps Engineer',
        'Product Design'
      ],
      trendingCourses: [
        { id: '1', title: 'Python', slug: 'python', enrollmentsCount: 0 },
        { id: '2', title: 'JavaScript', slug: 'javascript', enrollmentsCount: 0 },
        { id: '3', title: 'Java', slug: 'java', enrollmentsCount: 0 },
        { id: '4', title: 'Dart (with Flutter)', slug: 'dart-flutter', enrollmentsCount: 0 },
        { id: '5', title: 'PHP', slug: 'php', enrollmentsCount: 0 },
        { id: '6', title: 'HTML/CSS', slug: 'html-css', enrollmentsCount: 0 }
      ],
      courseTypes: [
        { name: 'Trimester Courses', slug: 'trimester-courses', description: 'Structured courses with deadlines' },
        { name: 'Free Courses', slug: 'free-courses', description: 'Learn without cost' },
        { name: 'Scholarship', slug: 'scholarships', description: 'Apply for financial aid' }
      ]
    })
  }
}
