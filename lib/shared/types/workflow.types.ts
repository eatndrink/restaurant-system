import type { OrderStatus } from './order.types'

export interface WorkflowTemplateConfig {
  statuses: OrderStatus[]
  transitions: Record<OrderStatus, OrderStatus[]>
}

export interface WorkflowRuntimeConfig extends WorkflowTemplateConfig {
  lockStatus: OrderStatus
}
