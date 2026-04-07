"use client"

import type { ServerToClientEvents } from "@/lib/shared/types"

import { useEffect, useRef } from "react"

import { getSocket } from "@/lib/client/socket"

export function useSocketEvent<E extends keyof ServerToClientEvents>(
  event: E,
  handler: (payload: Parameters<ServerToClientEvents[E]>[0]) => void,
  enabled = true
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    if (!enabled) return

    const socket = getSocket()

    const listener = (payload: any) => {
      handlerRef.current(payload)
    }

    // Use type assertion to handle the typed socket event system
    ;(socket as any).on(event, listener)

    return () => {
      ;(socket as any).off(event, listener)
    }
  }, [event, enabled])
}
