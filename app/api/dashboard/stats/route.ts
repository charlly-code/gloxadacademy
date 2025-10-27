import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  const payload = token ? verifyAccessToken(token) : null
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [enrolledCount, completedCount] = await Promise.all([
    prisma.enrollment.count({ where: { userId: payload.sub, status: 'ENROLLED' } }),
    prisma.enrollment.count({ where: { userId: payload.sub, status: 'COMPLETED' } }),
  ])

  return NextResponse.json({ enrolledCount, completedCount })
}


