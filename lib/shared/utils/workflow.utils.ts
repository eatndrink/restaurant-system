import type { OrderStatus } from '../types/order.types'
import type { TenantSettings } from '../types/tenant'

type WorkflowTemplate = TenantSettings['workflowTemplate']

const WORKFLOW_TRANSITIONS: Record<WorkflowTemplate, Record<OrderStatus, OrderStatus[]>> = {
  SIMPLE: {
    PENDING: ['COMPLETED', 'CANCELLED'],
    CONFIRMED: ['COMPLETED', 'CANCELLED'],
    PREPARING: ['COMPLETED', 'CANCELLED'],
    READY: ['COMPLETED', 'CANCELLED'],
    SERVED: ['COMPLETED', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: []
  },
  STANDARD: {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY', 'CANCELLED'],
    READY: ['SERVED', 'CANCELLED'],
    SERVED: ['COMPLETED'],
    COMPLETED: [],
    CANCELLED: []
  },
  DELIVERY_FOCUSED: {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY', 'CANCELLED'],
    READY: ['SERVED', 'CANCELLED'],
    SERVED: ['COMPLETED'],
    COMPLETED: [],
    CANCELLED: []
  },
  CUSTOM: {
    // Empty - will be fetched from server when needed
    PENDING: [],
    CONFIRMED: [],
    PREPARING: [],
    READY: [],
    SERVED: [],
    COMPLETED: [],
    CANCELLED: []
  }
}

export function getValidTransitions(
  currentStatus: OrderStatus,
  workflowTemplate: WorkflowTemplate
): OrderStatus[] {
  return WORKFLOW_TRANSITIONS[workflowTemplate]?.[currentStatus] ?? []
}
