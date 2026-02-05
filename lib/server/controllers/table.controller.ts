import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { UpdateTableStatusInput } from '@/lib/server/validations/table.schema'
import type { CreateTableRequest, UpdateTableRequest } from '@/lib/shared/types'

import { NextResponse } from 'next/server'

import { tableService } from '@/lib/server/services/table.service'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'

export const tableController = {
  /**
   * Get all tables for current tenant
   */
  getAll: async (context: AuthContext) => {
    const tables = await tableService.getAll(context.user.tenantId!)
    return NextResponse.json(createApiResponse(tables))
  },

  getById: async (id: string, context: AuthContext) => {
    const table = await tableService.getById(id, context.user.tenantId!)

    if (!table) {
      return NextResponse.json(createApiError('Table not found'), { status: 404 })
    }

    return NextResponse.json(createApiResponse(table))
  },

  updateStatus: async (id: string, validatedData: UpdateTableStatusInput, context: AuthContext) => {
    const table = await tableService.updateStatus(id, context.user.tenantId!, validatedData.status)
    return NextResponse.json(createApiResponse(table))
  },

  create: async (validatedData: CreateTableRequest, context: AuthContext) => {
    const table = await tableService.create(validatedData, context.user.tenantId!)
    return NextResponse.json(createApiResponse(table, 'Table created'))
  },

  update: async (id: string, validatedData: UpdateTableRequest, context: AuthContext) => {
    const table = await tableService.update(id, validatedData, context.user.tenantId!)
    return NextResponse.json(createApiResponse(table, 'Table updated'))
  },

  delete: async (id: string, context: AuthContext) => {
    await tableService.delete(id, context.user.tenantId!)
    return NextResponse.json(createApiResponse(null, 'Table deleted'))
  }
}
