import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

import { NextResponse } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { categoryService } from '@/lib/server/services/category.service'

export const categoryController = {
  async getCategories(context: AuthContext) {
    try {
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const categories = await categoryService.getCategories(tenantId)

      return NextResponse.json(createApiResponse(categories))
    } catch (error: any) {
      return NextResponse.json(
        createApiError('Failed to retrieve categories', error.message),
        { status: 500 }
      )
    }
  },

  async getCategoriesWithProducts(context: AuthContext) {
    try {
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const data = await categoryService.getCategoriesWithProducts(tenantId)

      return NextResponse.json(createApiResponse(data))
    } catch (error: any) {
      return NextResponse.json(
        createApiError('Failed to retrieve menu data', error.message),
        { status: 500 }
      )
    }
  }
}
