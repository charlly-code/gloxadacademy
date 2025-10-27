import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const faqs = await prisma.faq.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json(faqs)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { question, answer, category, order } = body
    
    if (!question || !answer) {
      return NextResponse.json({ error: 'Question and answer are required' }, { status: 400 })
    }

    const faq = await prisma.faq.create({
      data: {
        question,
        answer,
        category: category || null,
        order: order || 0
      }
    })
    
    return NextResponse.json(faq, { status: 201 })
  } catch (error) {
    console.error('Error creating FAQ:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

