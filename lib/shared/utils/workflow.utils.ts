import type { OrderStatus } from '../types/order.types'
import type { TenantSettings } from '../types/tenant.types'

type WorkflowTemplate = TenantSettings['workflowTemplate']

import { WORKFLOW_TEMPLATES, WORKFLOW_STATUS_FLOWS } from '../constants/workflow-data.constants'

export function getValidTransitions(
  currentStatus: OrderStatus,
  workflowTemplate: WorkflowTemplate
): OrderStatus[] {
  return WORKFLOW_TEMPLATES[workflowTemplate]?.transitions[currentStatus] ?? []
}

export function getWorkflowStatuses(workflowTemplate: WorkflowTemplate): OrderStatus[] {
  return WORKFLOW_STATUS_FLOWS[workflowTemplate] ?? WORKFLOW_STATUS_FLOWS.STANDARD
}
