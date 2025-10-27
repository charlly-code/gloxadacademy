import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const withUserId = searchParams.get('withUserId')

    if (withUserId) {
      let convo = await prisma.conversation.findFirst({
        where: {
          OR: [
            { participantAId: payload.sub, participantBId: withUserId },
            { participantAId: withUserId, participantBId: payload.sub },
          ],
        },
      })
      if (!convo) {
        // Ensure deterministic ordering for unique constraint
        const [a, b] = [payload.sub, withUserId].sort()
        convo = await prisma.conversation.create({ data: { participantAId: a, participantBId: b } })
      }
      const messages = await prisma.message.findMany({
        where: { conversationId: convo.id },
        orderBy: { createdAt: 'asc' },
        include: { sender: true },
      })
      return NextResponse.json({ conversationId: convo.id, messages })
    }

    // List conversations for current user
    const conversations = await prisma.conversation.findMany({
      where: { OR: [{ participantAId: payload.sub }, { participantBId: payload.sub }] },
      orderBy: { updatedAt: 'desc' },
      include: { participantA: true, participantB: true },
    })

    return NextResponse.json(conversations)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

