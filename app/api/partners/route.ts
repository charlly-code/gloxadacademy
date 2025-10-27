import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const partners = await prisma.partner.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' }
    })
    return NextResponse.json(partners)
  } catch (error) {
    console.error('Error fetching partners:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, logoUrl, website, order } = body
    
    if (!name || !logoUrl) {
      return NextResponse.json({ error: 'Name and logo URL are required' }, { status: 400 })
    }

    const partner = await prisma.partner.create({
      data: {
        name,
        logoUrl,
        website: website || null,
        order: order || 0
      }
    })
    
    return NextResponse.json(partner, { status: 201 })
  } catch (error) {
    console.error('Error creating partner:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
