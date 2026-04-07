import type { ServerToClientEvents, ClientToServerEvents } from "@/lib/shared/types"

import { io, Socket } from "socket.io-client"

import { logger } from "@/lib/shared/utils/logger"

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001"

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>

let socket: TypedSocket | null = null

export function getSocket(): TypedSocket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    }) as TypedSocket

    socket.on("connect", () => {
      logger.info("Socket connected:", socket?.id)
    })

    socket.on("disconnect", (reason) => {
      logger.info("Socket disconnected:", reason)
    })

    socket.on("connect_error", (err) => {
      logger.error("Socket connection error:", err.message)
    })
  }

  return socket
}

export function connectSocket(token: string): TypedSocket {
  const s = getSocket()
  s.auth = { token }

  if (!s.connected) {
    s.connect()
  }

  return s
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
