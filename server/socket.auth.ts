import type { Socket } from 'socket.io'

import jwt from 'jsonwebtoken'

export interface SocketUserData {
  userId: string
  tenantId: string | null
  userName: string
  permissions: string[]
  isSuperAdmin: boolean
}

const JWT_SECRET = process.env.JWT_SECRET || ''

export function authenticateSocket(socket: Socket): SocketUserData | null {
  const token = socket.handshake.auth?.token as string | undefined

  if (!token) {
    return null
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any

    if (payload.type === 'display') {
      return {
        userId: 'display',
        tenantId: payload.tenantId ?? null,
        userName: 'Display Board',
        permissions: [],
        isSuperAdmin: false,
      }
    }

    if (payload.type !== 'access') {
      return null
    }

    return {
      userId: payload.userId,
      tenantId: payload.tenantId ?? null,
      userName: payload.userName ?? 'Unknown',
      permissions: payload.permissions ?? [],
      isSuperAdmin: payload.isSuperAdmin ?? false,
    }
  } catch {
    return null
  }
}
