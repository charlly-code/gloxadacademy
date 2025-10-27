import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get sample courses for fallback display
    const sampleCourses = await prisma.course.findMany({
      take: 4,
      orderBy: { createdAt: 'desc' },
      include: {
        instructor: {
          include: {
            user: {
              select: { fullName: true }
            }
          }
        },
        category: {
          select: { name: true }
        }
      }
    })

    // Get AI assistant content from site content
    const aiContent = await prisma.siteContent.findMany({
      where: {
        key: {
          in: [
            'ai_bot_name',
            'ai_bot_message',
            'ai_recommendation_1',
            'ai_recommendation_2', 
            'ai_recommendation_3',
            'ai_recommendation_4'
          ]
        }
      }
    })

    // Convert to key-value pairs
    const aiContentMap = aiContent.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {} as Record<string, string>)

    return NextResponse.json({
      sampleCourses: sampleCourses.map(course => ({
        id: course.id,
        title: course.title,
        instructor: course.instructor?.user?.fullName || 'Gloxad Academy',
        category: course.category?.name || 'General',
        rating: course.rating || 4.9,
        priceCents: course.priceCents || 800000, // ₦8,000 in cents
        currency: course.currency || 'NGN',
        imageUrl: course.imageUrl || '/images/course-img.png',
        progress: Math.floor(Math.random() * 60) + 20, // Random progress between 20-80%
        lessonTitle: course.title + ' - Introduction',
        duration: 'Video (15 minutes)'
      })),
      aiAssistant: {
        name: aiContentMap.ai_bot_name || 'GloxadBot',
        message: aiContentMap.ai_bot_message || 'Hello! What would you like to do today?',
        recommendations: [
          {
            icon: '/images/recomend.png',
            text: aiContentMap.ai_recommendation_1 || 'Course recommendations'
          },
          {
            icon: '/images/message-question.png',
            text: aiContentMap.ai_recommendation_2 || 'Ask a question?'
          },
          {
            icon: '/images/track.png',
            text: aiContentMap.ai_recommendation_3 || 'Track Progress'
          },
          {
            icon: '/images/alarm.png',
            text: aiContentMap.ai_recommendation_4 || 'Set a reminder'
          }
        ]
      }
    })
  } catch (error) {
    console.error('Error fetching fallback data:', error)
    
    // Fallback to static data if database fails
    return NextResponse.json({
      sampleCourses: [
        {
          id: '1',
          title: 'Introduction to UI/UX Design',
          instructor: 'Jane R UI/UX Design Tutor',
          category: 'Design',
          rating: 4.9,
          priceCents: 800000,
          currency: 'NGN',
          imageUrl: '/images/course-img.png',
          progress: 40,
          lessonTitle: 'What is UI vs UX: Definition and Differences',
          duration: 'Video (15 minutes)'
        }
      ],
      aiAssistant: {
        name: 'GloxadBot',
        message: 'Hello! What would you like to do today?',
        recommendations: [
          {
            icon: '/images/recomend.png',
            text: 'Course recommendations'
          },
          {
            icon: '/images/message-question.png',
            text: 'Ask a question?'
          },
          {
            icon: '/images/track.png',
            text: 'Track Progress'
          },
          {
            icon: '/images/alarm.png',
            text: 'Set a reminder'
          }
        ]
      }
    })
  }
}
