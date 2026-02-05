import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { UpdateTableStatusInput } from '@/lib/server/validations/table.schema'
import type { CreateTableRequest, UpdateTableRequest } from '@/lib/shared/types'

import { NextResponse } from 'next/server'

import { tableService } from '@/lib/server/services/table.service'
import { createApiResponse, createApiError, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const tableController = {
  /**
   * Get all tables for current tenant
   */
  getAll: async (context: AuthContext) => {
    try {
      const tables = await tableService.getAll(context.user.tenantId!)
      return NextResponse.json(createApiResponse(tables))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  getById: async (id: string, context: AuthContext) => {
    try {
      const table = await tableService.getById(id, context.user.tenantId!)

      if (!table) {
        return NextResponse.json(createApiError('Table not found'), { status: 404 })
      }

      return NextResponse.json(createApiResponse(table))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  updateStatus: async (id: string, validatedData: UpdateTableStatusInput, context: AuthContext) => {
    try {
      const table = await tableService.updateStatus(id, context.user.tenantId!, validatedData.status)
      return NextResponse.json(createApiResponse(table))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  create: async (validatedData: CreateTableRequest, context: AuthContext) => {
    try {
      const table = await tableService.create(validatedData, context.user.tenantId!)
      return NextResponse.json(createApiResponse(table, 'Table created'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  update: async (id: string, validatedData: UpdateTableRequest, context: AuthContext) => {
    try {
      const table = await tableService.update(id, validatedData, context.user.tenantId!)
      return NextResponse.json(createApiResponse(table, 'Table updated'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  delete: async (id: string, context: AuthContext) => {
    try {
      await tableService.delete(id, context.user.tenantId!)
      return NextResponse.json(createApiResponse(null, 'Table deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  }
}
