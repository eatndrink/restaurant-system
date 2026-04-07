import type { ServerToClientEvents, SocketEmitRequest } from '@/lib/shared/types'

import { logger } from '@/lib/shared/utils/logger'

const SOCKET_SERVER_URL = process.env.SOCKET_SERVER_INTERNAL_URL || 'http://localhost:3001'
const SOCKET_INTERNAL_SECRET = process.env.SOCKET_INTERNAL_SECRET || ''

export function emitSocketEvent<E extends keyof ServerToClientEvents>(
  tenantId: string,
  event: E,
  payload: Parameters<ServerToClientEvents[E]>[0]
): void {
  if (!SOCKET_INTERNAL_SECRET) {
    return
  }

  const body: SocketEmitRequest = {
    room: `tenant:${tenantId}`,
    event,
    payload,
    secret: SOCKET_INTERNAL_SECRET,
  }

  fetch(`${SOCKET_SERVER_URL}/emit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(err => logger.error('Socket emit failed:', err))
}
