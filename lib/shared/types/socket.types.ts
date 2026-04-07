import type { Order, OrderStatus } from './order.types'

export type OrderEventAction =
  | 'created'
  | 'status_updated'
  | 'items_updated'
  | 'metadata_updated'
  | 'payment_processed'
  | 'cancelled'

export interface OrderEventPayload {
  order: Order
  action: OrderEventAction
  actorId: string
  actorName: string
  tenantId: string
  timestamp: string
  previousStatus?: OrderStatus
}

export interface ServerToClientEvents {
  'order:created': (payload: OrderEventPayload) => void
  'order:updated': (payload: OrderEventPayload) => void
  'order:cancelled': (payload: OrderEventPayload) => void
  'order:payment': (payload: OrderEventPayload) => void
}

export interface ClientToServerEvents {
  'join:tenant': (data: { tenantId: string }) => void
  'leave:tenant': (data: { tenantId: string }) => void
}

export interface SocketEmitRequest {
  room: string
  event: keyof ServerToClientEvents
  payload: OrderEventPayload
  secret: string
}
