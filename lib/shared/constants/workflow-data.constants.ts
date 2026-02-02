import type { WorkflowTemplate, OrderStatus } from '@prisma/client'

export type WorkflowConfig = {
  statuses: OrderStatus[]
  transitions: Record<OrderStatus, OrderStatus[]>
}

export const WORKFLOW_TEMPLATES: Record<WorkflowTemplate, WorkflowConfig> = {
  SIMPLE: {
    statuses: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
    transitions: {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['COMPLETED', 'CANCELLED'],
      PREPARING: [],
      READY: [],
      SERVED: [],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  STANDARD: {
    statuses: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED'],
    transitions: {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['SERVED', 'CANCELLED'],
      SERVED: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  DELIVERY_FOCUSED: {
    statuses: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'],
    transitions: {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['COMPLETED', 'CANCELLED'],
      SERVED: [],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  CUSTOM: {
    statuses: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED'],
    transitions: {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['SERVED', 'CANCELLED'],
      SERVED: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: []
    }
  }
}

export const WORKFLOW_TEMPLATE_LABELS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'Quick Service',
  STANDARD: 'Full Restaurant',
  DELIVERY_FOCUSED: 'Delivery Optimized',
  CUSTOM: 'Custom Workflow'
}

export const WORKFLOW_TEMPLATE_DESCRIPTIONS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'Streamlined 3-step process for quick service counters',
  STANDARD: 'Complete 6-step workflow for full-service restaurants',
  DELIVERY_FOCUSED: 'Optimized 5-step flow for delivery operations',
  CUSTOM: 'Build your own custom workflow (Coming Soon)'
}

export const WORKFLOW_STATUS_FLOWS: Record<WorkflowTemplate, OrderStatus[]> = {
  SIMPLE: ['PENDING', 'CONFIRMED', 'COMPLETED'],
  STANDARD: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'],
  DELIVERY_FOCUSED: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED'],
  CUSTOM: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED']
}

export const WORKFLOW_TEMPLATE_COLORS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'warning',
  STANDARD: 'primary',
  DELIVERY_FOCUSED: 'success',
  CUSTOM: 'default'
}
