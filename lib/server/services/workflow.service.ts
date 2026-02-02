import { OrderStatus, WorkflowTemplate } from '@prisma/client'

import { prisma } from '@/lib/server/prisma'
import { WORKFLOW_TEMPLATES, WorkflowConfig } from '@/lib/shared/constants/workflow-data.constants'

export const workflowService = {
  WORKFLOW_TEMPLATES,

  /**
   * Get workflow configuration for a tenant
   */
  async getWorkflowConfig(tenantId: string): Promise<WorkflowConfig> {
    const settings = await prisma.tenantSettings.findUnique({
      where: { tenantId },
      select: { workflowTemplate: true, customWorkflow: true }
    })

    if (!settings) {
      return WORKFLOW_TEMPLATES.STANDARD
    }

    if (settings.workflowTemplate === 'CUSTOM' && settings.customWorkflow) {
      return settings.customWorkflow as WorkflowConfig
    }

    return WORKFLOW_TEMPLATES[settings.workflowTemplate]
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
      CUSTOM: 'Custom Workflow'
    }
    return names[template]
  }
}
