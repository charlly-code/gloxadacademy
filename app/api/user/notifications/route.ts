import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { 
        id: true, 
        fullName: true, 
        email: true, 
        role: true,
        preferencesJson: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get unread message count
    const unreadMessageCount = await prisma.message.count({
      where: {
        OR: [
          { senderId: payload.sub, readByRecipient: false },
          { recipientId: payload.sub, readBySender: false }
        ]
      }
    })

    // Get user's initials for avatar
    const initials = user.fullName 
      ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      : user.email[0].toUpperCase()

    // Extract avatar from preferences if present
    let avatar: string | undefined = undefined
    try { if (user.preferencesJson) { const prefs = JSON.parse(user.preferencesJson); if (typeof prefs.avatar === 'string') avatar = prefs.avatar } } catch {}

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        avatar,
        initials
      },
      unreadMessageCount,
      notifications: {
        total: unreadMessageCount,
        messages: unreadMessageCount
      }
    })
  } catch (error) {
    console.error('Error fetching user notifications:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
