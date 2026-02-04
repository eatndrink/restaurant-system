import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { UpdateTableStatusInput } from '@/lib/server/validations/table.schema'

import { NextResponse } from 'next/server'

import { tableService } from '@/lib/server/services/table.service'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'

export const tableController = {
  /**
   * Get all tables for current tenant
   */
  getAll: async (context: AuthContext) => {
    const { user } = context

    if (!user?.tenantId) {
      return NextResponse.json(
        createApiError('No tenant associated with user'),
        { status: 403 }
      )
    }

    const tables = await tableService.getAll(user.tenantId)

    return NextResponse.json(createApiResponse(tables))
  },

  /**
   * Get table by ID
   */
  getById: async (id: string, context: AuthContext) => {
    const { user } = context

    if (!user?.tenantId) {
      return NextResponse.json(createApiError('Unauthorized'), { status: 403 })
    }

    const table = await tableService.getById(id, user.tenantId)

    if (!table) {
      return NextResponse.json(createApiError('Table not found'), { status: 404 })
    }

    return NextResponse.json(createApiResponse(table))
  },

  /**
   * Update table status
   */
  updateStatus: async (id: string, validatedData: UpdateTableStatusInput, context: AuthContext) => {
    const { user } = context

    if (!user?.tenantId) {
      return NextResponse.json(createApiError('Unauthorized'), { status: 403 })
    }

    const table = await tableService.updateStatus(id, user.tenantId, validatedData.status)
    return NextResponse.json(createApiResponse(table))
  }
}
