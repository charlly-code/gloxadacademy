import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get course creation progress configuration from site content
    const progressConfig = await prisma.siteContent.findMany({
      where: {
        key: {
          in: [
            'course_creation_steps',
            'basic_info_progress',
            'advance_info_progress', 
            'curriculum_progress',
            'publish_progress'
          ]
        }
      }
    })

    // Convert to key-value pairs
    const configMap = progressConfig.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {} as Record<string, string>)

    // Default progress configuration
    const defaultSteps = [
      { 
        id: 'basic-info', 
        name: 'Basic Information', 
        progress: 7, 
        total: 12,
        icon: 'stack',
        path: '/dashboard/tutor/upload-course'
      },
      { 
        id: 'advance-info', 
        name: 'Advance Information', 
        progress: 0, 
        total: 12,
        icon: 'info',
        path: '/dashboard/tutor/advance-info'
      },
      { 
        id: 'curriculum', 
        name: 'Curriculum', 
        progress: 0, 
        total: 12,
        icon: 'monitor',
        path: '/dashboard/tutor/curriculum'
      },
      { 
        id: 'publish', 
        name: 'Publish Course', 
        progress: 0, 
        total: 12,
        icon: 'play',
        path: '/dashboard/tutor/publish-course'
      }
    ]

    // Parse custom steps if available
    let steps = defaultSteps
    if (configMap.course_creation_steps) {
      try {
        const customSteps = JSON.parse(configMap.course_creation_steps)
        if (Array.isArray(customSteps)) {
          steps = customSteps
        }
      } catch (error) {
        console.error('Error parsing custom steps:', error)
      }
    }

    // Update progress values if configured
    if (configMap.basic_info_progress) {
      const basicStep = steps.find(s => s.id === 'basic-info')
      if (basicStep) {
        basicStep.progress = parseInt(configMap.basic_info_progress) || 7
      }
    }

    if (configMap.advance_info_progress) {
      const advanceStep = steps.find(s => s.id === 'advance-info')
      if (advanceStep) {
        advanceStep.progress = parseInt(configMap.advance_info_progress) || 0
      }
    }

    if (configMap.curriculum_progress) {
      const curriculumStep = steps.find(s => s.id === 'curriculum')
      if (curriculumStep) {
        curriculumStep.progress = parseInt(configMap.curriculum_progress) || 0
      }
    }

    if (configMap.publish_progress) {
      const publishStep = steps.find(s => s.id === 'publish')
      if (publishStep) {
        publishStep.progress = parseInt(configMap.publish_progress) || 0
      }
    }

    return NextResponse.json({
      steps,
      totalSteps: 12,
      currentStep: 'basic-info' // This would be determined by the current page
    })
  } catch (error) {
    console.error('Error fetching course progress config:', error)
    
    // Fallback configuration
    return NextResponse.json({
      steps: [
        { 
          id: 'basic-info', 
          name: 'Basic Information', 
          progress: 7, 
          total: 12,
          icon: 'stack',
          path: '/dashboard/tutor/upload-course'
        },
        { 
          id: 'advance-info', 
          name: 'Advance Information', 
          progress: 0, 
          total: 12,
          icon: 'info',
          path: '/dashboard/tutor/advance-info'
        },
        { 
          id: 'curriculum', 
          name: 'Curriculum', 
          progress: 0, 
          total: 12,
          icon: 'monitor',
          path: '/dashboard/tutor/curriculum'
        },
        { 
          id: 'publish', 
          name: 'Publish Course', 
          progress: 0, 
          total: 12,
          icon: 'play',
          path: '/dashboard/tutor/publish-course'
        }
      ],
      totalSteps: 12,
      currentStep: 'basic-info'
    })
  }
}
