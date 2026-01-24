import type { WorkflowTemplate, OrderStatus } from '@prisma/client'

import { Lightning, ForkKnife, Truck, Gear } from '@phosphor-icons/react'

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

export const WORKFLOW_TEMPLATE_ICONS: Record<WorkflowTemplate, React.ElementType> = {
  SIMPLE: Lightning,
  STANDARD: ForkKnife,
  DELIVERY_FOCUSED: Truck,
  CUSTOM: Gear
}

export const WORKFLOW_TEMPLATE_COLORS: Record<WorkflowTemplate, string> = {
  SIMPLE: 'warning',
  STANDARD: 'primary',
  DELIVERY_FOCUSED: 'success',
  CUSTOM: 'default'
}

export const WORKFLOW_TEMPLATE_OPTIONS = [
  {
    value: 'SIMPLE' as WorkflowTemplate,
    label: WORKFLOW_TEMPLATE_LABELS.SIMPLE,
    description: WORKFLOW_TEMPLATE_DESCRIPTIONS.SIMPLE,
    icon: WORKFLOW_TEMPLATE_ICONS.SIMPLE,
    color: WORKFLOW_TEMPLATE_COLORS.SIMPLE,
    disabled: false
  },
  {
    value: 'STANDARD' as WorkflowTemplate,
    label: WORKFLOW_TEMPLATE_LABELS.STANDARD,
    description: WORKFLOW_TEMPLATE_DESCRIPTIONS.STANDARD,
    icon: WORKFLOW_TEMPLATE_ICONS.STANDARD,
    color: WORKFLOW_TEMPLATE_COLORS.STANDARD,
    disabled: false
  },
  {
    value: 'DELIVERY_FOCUSED' as WorkflowTemplate,
    label: WORKFLOW_TEMPLATE_LABELS.DELIVERY_FOCUSED,
    description: WORKFLOW_TEMPLATE_DESCRIPTIONS.DELIVERY_FOCUSED,
    icon: WORKFLOW_TEMPLATE_ICONS.DELIVERY_FOCUSED,
    color: WORKFLOW_TEMPLATE_COLORS.DELIVERY_FOCUSED,
    disabled: false
  },
  {
    value: 'CUSTOM' as WorkflowTemplate,
    label: WORKFLOW_TEMPLATE_LABELS.CUSTOM,
    description: WORKFLOW_TEMPLATE_DESCRIPTIONS.CUSTOM,
    icon: WORKFLOW_TEMPLATE_ICONS.CUSTOM,
    color: WORKFLOW_TEMPLATE_COLORS.CUSTOM,
    disabled: true
  }
]
