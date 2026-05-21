import type { WorkflowRuntimeConfig, WorkflowTemplateConfig } from '@/lib/shared/types'

import { OrderStatus, WorkflowTemplate } from '@prisma/client'

import { DEFAULT_ORDER_LOCK_STATUS, WORKFLOW_TEMPLATES } from '@/lib/shared/constants/workflow-data.constants'
import { prisma } from '@/lib/server/prisma'
import { buildWorkflowRuntimeConfig, resolveOrderLockStatus } from '@/lib/shared/utils/workflow.utils'

export const workflowService = {
  WORKFLOW_TEMPLATES,

  /**
   * Get workflow configuration for a tenant
   */
  async getWorkflowConfig(tenantId: string): Promise<WorkflowRuntimeConfig> {
    const settings = await prisma.tenantSettings.findUnique({
      where: { tenantId },
      select: { workflowTemplate: true, customWorkflow: true, orderLockStatus: true }
    })

    if (!settings) {
      return buildWorkflowRuntimeConfig(WORKFLOW_TEMPLATES.STANDARD, DEFAULT_ORDER_LOCK_STATUS)
    }

    const hasLegacyPendingStatus =
      settings.workflowTemplate === 'CUSTOM' &&
      Array.isArray((settings.customWorkflow as { statuses?: unknown[] } | null)?.statuses) &&
      (settings.customWorkflow as { statuses: unknown[] }).statuses.includes('PENDING')

    const baseConfig: WorkflowTemplateConfig =
      settings.workflowTemplate === 'CUSTOM' && settings.customWorkflow && !hasLegacyPendingStatus
        ? settings.customWorkflow as unknown as WorkflowTemplateConfig
        : WORKFLOW_TEMPLATES[settings.workflowTemplate]

    const lockStatus = resolveOrderLockStatus(settings.workflowTemplate, settings.orderLockStatus)

    return buildWorkflowRuntimeConfig(baseConfig, lockStatus)
  },

  /**
   * Get enabled statuses for a tenant
   */
  async getEnabledStatuses(tenantId: string): Promise<OrderStatus[]> {
    const config = await this.getWorkflowConfig(tenantId)
    return config.statuses
  },

  /**
   * Get valid next statuses for current order status
   */
  async getValidTransitions(
    tenantId: string,
    currentStatus: OrderStatus
  ): Promise<OrderStatus[]> {
    const config = await this.getWorkflowConfig(tenantId)
    return config.transitions[currentStatus] || []
  },

  /**
   * Validate if a status transition is allowed
   */
  async validateTransition(
    tenantId: string,
    fromStatus: OrderStatus,
    toStatus: OrderStatus
  ): Promise<boolean> {
    const validTransitions = await this.getValidTransitions(tenantId, fromStatus)
    return validTransitions.includes(toStatus)
  },

  /**
   * Get workflow template name for display
   */
  getTemplateName(template: WorkflowTemplate): string {
    const names: Record<WorkflowTemplate, string> = {
      SIMPLE: 'Quick Service',
      STANDARD: 'Full Restaurant',
      DELIVERY_FOCUSED: 'Delivery Optimized',
      CUSTOM: 'Custom Workflow',
      SELF_SERVICE: 'Self-Service Counter'
    }
    return names[template]
  }
}
