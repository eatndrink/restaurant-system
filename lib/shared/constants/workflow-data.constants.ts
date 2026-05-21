import type { WorkflowTemplate, OrderStatus } from '@prisma/client'
import type { WorkflowTemplateConfig } from '@/lib/shared/types/workflow.types'

export const DEFAULT_ORDER_LOCK_STATUS: OrderStatus = 'CONFIRMED'

export const WORKFLOW_TEMPLATES: Record<WorkflowTemplate, WorkflowTemplateConfig> = {
  SIMPLE: {
    statuses: ['CONFIRMED', 'COMPLETED'],
    transitions: {
      CONFIRMED: ['COMPLETED', 'CANCELLED'],
      PREPARING: [],
      READY: [],
      SERVED: [],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  STANDARD: {
    statuses: ['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'],
    transitions: {
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['SERVED', 'CANCELLED'],
      SERVED: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  DELIVERY_FOCUSED: {
    statuses: ['CONFIRMED', 'PREPARING', 'READY', 'COMPLETED'],
    transitions: {
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['COMPLETED', 'CANCELLED'],
      SERVED: [],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  CUSTOM: {
    statuses: ['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'],
    transitions: {
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
      READY: ['SERVED', 'CANCELLED'],
      SERVED: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: []
    }
  },
  SELF_SERVICE: {
    statuses: ['CONFIRMED', 'READY', 'COMPLETED'],
    transitions: {
      CONFIRMED: ['READY', 'CANCELLED'],
      PREPARING: [],
      READY: ['COMPLETED', 'CANCELLED'],
      SERVED: [],
      COMPLETED: [],
      CANCELLED: []
    }
  }
}

export const WORKFLOW_TEMPLATE_LABELS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'Quick Service',
  STANDARD: 'Full Restaurant',
  DELIVERY_FOCUSED: 'Delivery Optimized',
  CUSTOM: 'Custom Workflow',
  SELF_SERVICE: 'Self-Service Counter'
}

export const WORKFLOW_TEMPLATE_DESCRIPTIONS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'Streamlined 2-step process for quick service counters',
  STANDARD: 'Complete 5-step workflow for full-service restaurants',
  DELIVERY_FOCUSED: 'Optimized 4-step flow for delivery operations',
  CUSTOM: 'Build your own custom workflow (Coming Soon)',
  SELF_SERVICE: '3-step flow for self-service counters with token display board'
}

export const WORKFLOW_STATUS_FLOWS: Record<WorkflowTemplate, OrderStatus[]> = {
  SIMPLE: ['CONFIRMED', 'COMPLETED'],
  STANDARD: ['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'],
  DELIVERY_FOCUSED: ['CONFIRMED', 'PREPARING', 'READY', 'COMPLETED'],
  CUSTOM: ['CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'],
  SELF_SERVICE: ['CONFIRMED', 'READY', 'COMPLETED']
}

export const WORKFLOW_TEMPLATE_COLORS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'warning',
  STANDARD: 'primary',
  DELIVERY_FOCUSED: 'success',
  CUSTOM: 'default',
  SELF_SERVICE: 'secondary'
}
