import type { WorkflowTemplate } from '@prisma/client'

// Re-export types and data constants
export * from './workflow-data.constants'
import { Lightning, ForkKnife, Truck, Gear, MonitorIcon } from '@phosphor-icons/react'

import {
  WORKFLOW_TEMPLATE_LABELS,
  WORKFLOW_TEMPLATE_DESCRIPTIONS,
  WORKFLOW_TEMPLATE_COLORS
} from './workflow-data.constants'


export const WORKFLOW_TEMPLATE_ICONS: Record<WorkflowTemplate, React.ElementType> = {
  SIMPLE: Lightning,
  STANDARD: ForkKnife,
  DELIVERY_FOCUSED: Truck,
  CUSTOM: Gear,
  SELF_SERVICE: MonitorIcon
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
    value: 'SELF_SERVICE' as WorkflowTemplate,
    label: WORKFLOW_TEMPLATE_LABELS.SELF_SERVICE,
    description: WORKFLOW_TEMPLATE_DESCRIPTIONS.SELF_SERVICE,
    icon: WORKFLOW_TEMPLATE_ICONS.SELF_SERVICE,
    color: WORKFLOW_TEMPLATE_COLORS.SELF_SERVICE,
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
