import type { OrderStatus } from '../types/order.types'
import type { TenantSettings } from '../types/tenant'

type WorkflowTemplate = TenantSettings['workflowTemplate']

import { WORKFLOW_TEMPLATES } from '../constants/workflow-data.constants'

export function getValidTransitions(
  currentStatus: OrderStatus,
  workflowTemplate: WorkflowTemplate
): OrderStatus[] {
  return WORKFLOW_TEMPLATES[workflowTemplate]?.transitions[currentStatus] ?? []
}
