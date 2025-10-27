import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Check if user is admin
    if (payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get admin settings from database or return defaults
    const settings = await prisma.adminSettings.findFirst({
      where: { id: 'default' }
    })

    const defaultSettings = {
      allowNewAccount: true,
      allowPasswordReset: true,
      graceDays: 50
    }

    return NextResponse.json(settings || defaultSettings)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Check if user is admin
    if (payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { allowNewAccount, allowPasswordReset, graceDays } = body

    // Upsert admin settings
    const settings = await prisma.adminSettings.upsert({
      where: { id: 'default' },
      update: {
        allowNewAccount: allowNewAccount !== undefined ? allowNewAccount : undefined,
        allowPasswordReset: allowPasswordReset !== undefined ? allowPasswordReset : undefined,
        graceDays: graceDays !== undefined ? parseInt(String(graceDays)) : undefined,
      },
      create: {
        id: 'default',
        allowNewAccount: allowNewAccount ?? true,
        allowPasswordReset: allowPasswordReset ?? true,
        graceDays: graceDays ? parseInt(String(graceDays)) : 50,
      }
    })

    return NextResponse.json(settings)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
