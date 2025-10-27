import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { toUserId, conversationId, text } = await req.json()
    if (!text || (!toUserId && !conversationId)) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    let convoId = conversationId as string | undefined
    if (!convoId && toUserId) {
      const [a, b] = [payload.sub, toUserId].sort()
      const convo = await prisma.conversation.upsert({
        where: { participantAId_participantBId: { participantAId: a, participantBId: b } },
        update: {},
        create: { participantAId: a, participantBId: b },
      })
      convoId = convo.id
    }

    const message = await prisma.message.create({
      data: {
        conversationId: convoId!,
        senderId: payload.sub,
        text,
      },
      include: { sender: true },
    })

    // touch conversation updatedAt
    await prisma.conversation.update({ where: { id: convoId! }, data: { updatedAt: new Date() } })

    try {
      // Emit to both participants
      const convo = await prisma.conversation.findUnique({ where: { id: convoId! } })
      const a = convo?.participantAId
      const b = convo?.participantBId
      const io:any = (global as any)._io
      if (io && a) io.to(`user:${a}`).emit('message:new', { conversationId: convoId, message })
      if (io && b && b !== a) io.to(`user:${b}`).emit('message:new', { conversationId: convoId, message })
    } catch {}

    return NextResponse.json(message, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}

