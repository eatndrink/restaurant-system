import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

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
}
