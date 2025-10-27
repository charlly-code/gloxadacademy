import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const items = await prisma.scholarship.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(items)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { title, description, isActive } = body
    
    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const scholarship = await prisma.scholarship.create({
      data: {
        title,
        description,
        isActive: isActive !== undefined ? isActive : true
      }
    })
    
    return NextResponse.json(scholarship, { status: 201 })
  } catch (error) {
    console.error('Error creating scholarship:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

