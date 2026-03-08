import type { OrderStatus } from './order.types'

export interface WorkflowRuntimeConfig {
  statuses: OrderStatus[]
  transitions: Record<OrderStatus, OrderStatus[]>
}
