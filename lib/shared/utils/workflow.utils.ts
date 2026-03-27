import type { OrderStatus } from '../types/order.types'
import type { TenantSettings } from '../types/tenant.types'
import type { WorkflowRuntimeConfig, WorkflowTemplateConfig } from '../types/workflow.types'

type WorkflowTemplate = TenantSettings['workflowTemplate']

import { DEFAULT_ORDER_LOCK_STATUS, WORKFLOW_TEMPLATES, WORKFLOW_STATUS_FLOWS } from '../constants/workflow-data.constants'

const FINAL_ORDER_STATUSES: OrderStatus[] = ['COMPLETED', 'CANCELLED']

export function getValidTransitions(
  currentStatus: OrderStatus,
  workflowTemplate: WorkflowTemplate
): OrderStatus[] {
  return WORKFLOW_TEMPLATES[workflowTemplate]?.transitions[currentStatus] ?? []
}

export function getWorkflowStatuses(workflowTemplate: WorkflowTemplate): OrderStatus[] {
  return WORKFLOW_STATUS_FLOWS[workflowTemplate] ?? WORKFLOW_STATUS_FLOWS.STANDARD
}

export function getDefaultOrderLockStatus(workflowTemplate: WorkflowTemplate): OrderStatus {
  return getWorkflowStatuses(workflowTemplate)[0] ?? DEFAULT_ORDER_LOCK_STATUS
}

export function isOrderLockStatusValid(
  workflowTemplate: WorkflowTemplate,
  orderLockStatus: OrderStatus
): boolean {
  return getWorkflowStatuses(workflowTemplate).includes(orderLockStatus)
}

export function resolveOrderLockStatus(
  workflowTemplate: WorkflowTemplate,
  orderLockStatus?: OrderStatus
): OrderStatus {
  if (orderLockStatus && isOrderLockStatusValid(workflowTemplate, orderLockStatus)) {
    return orderLockStatus
  }

  return getDefaultOrderLockStatus(workflowTemplate)
}

export function buildWorkflowRuntimeConfig(
  config: WorkflowTemplateConfig,
  lockStatus: OrderStatus
): WorkflowRuntimeConfig {
  const resolvedLockStatus = config.statuses.includes(lockStatus)
    ? lockStatus
    : (config.statuses[0] ?? DEFAULT_ORDER_LOCK_STATUS)

  const lockIndex = config.statuses.indexOf(resolvedLockStatus)

  const transitions = Object.fromEntries(
    Object.entries(config.transitions).map(([status, nextStatuses]) => {
      const currentStatus = status as OrderStatus
      const currentIndex = config.statuses.indexOf(currentStatus)
      const isLocked = currentStatus === 'CANCELLED' || (currentIndex !== -1 && currentIndex >= lockIndex)

      return [
        currentStatus,
        isLocked ? nextStatuses.filter((nextStatus) => nextStatus !== 'CANCELLED') : nextStatuses
      ]
    })
  ) as Record<OrderStatus, OrderStatus[]>

  return {
    statuses: config.statuses,
    transitions,
    lockStatus: resolvedLockStatus
  }
}

export function calculateWorkflowProgress(
  currentStatus: OrderStatus,
  workflowStatuses: OrderStatus[]
): number {
  if (currentStatus === 'CANCELLED') return 0

  const index = workflowStatuses.indexOf(currentStatus)
  if (index === -1) return 0

  return Math.round(((index + 1) / workflowStatuses.length) * 100)
}

export function isOrderLockedForChanges(
  orderStatus: OrderStatus,
  workflowStatuses: OrderStatus[],
  lockStatus: OrderStatus
): boolean {
  if (FINAL_ORDER_STATUSES.includes(orderStatus)) {
    return true
  }

  const lockIndex = workflowStatuses.indexOf(lockStatus)
  const currentIndex = workflowStatuses.indexOf(orderStatus)

  if (lockIndex === -1 || currentIndex === -1) {
    return false
  }

  return currentIndex >= lockIndex
}
