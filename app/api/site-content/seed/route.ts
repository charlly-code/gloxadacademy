import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    // Seed AI assistant content
    const aiContent = [
      { key: 'ai_bot_name', value: 'GloxadBot', description: 'AI Assistant bot name' },
      { key: 'ai_bot_message', value: 'Hello! What would you like to do today?', description: 'AI Assistant welcome message' },
      { key: 'ai_recommendation_1', value: 'Course recommendations', description: 'AI recommendation option 1' },
      { key: 'ai_recommendation_2', value: 'Ask a question?', description: 'AI recommendation option 2' },
      { key: 'ai_recommendation_3', value: 'Track Progress', description: 'AI recommendation option 3' },
      { key: 'ai_recommendation_4', value: 'Set a reminder', description: 'AI recommendation option 4' }
    ]

    // Upsert each content item
    for (const item of aiContent) {
      await prisma.siteContent.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: {
          key: item.key,
          value: item.value,
          description: item.description
        }
      })
    }

    return NextResponse.json({ 
      message: 'AI assistant content seeded successfully',
      seeded: aiContent.length 
    })
  } catch (error) {
    console.error('Error seeding site content:', error)
    return NextResponse.json({ error: 'Failed to seed content' }, { status: 500 })
  }
}
