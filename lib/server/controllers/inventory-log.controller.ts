import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { InventoryLogsQueryInput, DailyReportQueryInput, CloseDayInput } from '@/lib/server/validations/inventory-log.schema'

import { NextResponse } from 'next/server'

import { inventoryLogService } from '@/lib/server/services/inventory-log.service'
import { businessSessionService } from '@/lib/server/services/business-session.service'
import { createApiResponse, createApiError, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const inventoryLogController = {
  getLogs: async (params: InventoryLogsQueryInput, context: AuthContext) => {
    try {
      const timezone = context.tenantSettings?.timezone || 'Asia/Karachi'
      const result = await inventoryLogService.getLogs(params, context.user.tenantId!, timezone)
      return NextResponse.json(createApiResponse(result))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  getDailyReport: async (params: DailyReportQueryInput, context: AuthContext) => {
    try {
      const timezone = context.tenantSettings?.timezone || 'Asia/Karachi'
      const result = await inventoryLogService.getDailyReport(params, context.user.tenantId!, timezone)
      return NextResponse.json(createApiResponse(result))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  closeDay: async (_data: CloseDayInput, context: AuthContext) => {
    try {
      const timezone = context.tenantSettings?.timezone || 'Asia/Karachi'
      const result = await businessSessionService.closeCurrentSession(context.user.tenantId!, context.user.id, timezone)
      return NextResponse.json(createApiResponse(result, 'Session closed successfully'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
