import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(userId?: string) {
  if (!socket) {
    socket = io(typeof window !== 'undefined' ? window.location.origin : '', { path: '/socket.io', transports: ['websocket'] })
    if (userId) {
      socket.emit('join', userId)
    }
  } else if (userId) {
    socket.emit('join', userId)
  }
  return socket
}


