import type { Socket, Server } from 'socket.io'
import type { SocketUserData } from './socket.auth'

export function registerHandlers(socket: Socket, _io: Server, user: SocketUserData) {
  socket.on('join:tenant', (data: { tenantId: string }) => {
    if (!user.isSuperAdmin && user.tenantId !== data.tenantId) {
      console.warn(`[socket] User ${user.userId} tried to join unauthorized tenant ${data.tenantId}`)
      return
    }

    const room = `tenant:${data.tenantId}`
    socket.join(room)
    console.log(`[socket] ${user.userName} joined ${room}`)
  })

  socket.on('leave:tenant', (data: { tenantId: string }) => {
    const room = `tenant:${data.tenantId}`
    socket.leave(room)
    console.log(`[socket] ${user.userName} left ${room}`)
  })

  socket.on('disconnect', (reason) => {
    console.log(`[socket] ${user.userName} disconnected: ${reason}`)
  })
}
