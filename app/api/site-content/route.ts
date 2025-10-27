import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const content = await prisma.siteContent.findMany({
      orderBy: { key: 'asc' }
    })
    
    // Convert array to object for easier access
    const contentObject = content.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {} as Record<string, string>)
    
    return NextResponse.json(contentObject)
  } catch (error) {
    console.error('Error fetching site content:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { key, value, description } = body
    
    if (!key || !value) {
      return NextResponse.json({ error: 'Key and value are required' }, { status: 400 })
    }

    const content = await prisma.siteContent.upsert({
      where: { key },
      update: { value, description },
      create: { key, value, description }
    })
    
    return NextResponse.json(content, { status: 201 })
  } catch (error) {
    console.error('Error creating/updating site content:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
