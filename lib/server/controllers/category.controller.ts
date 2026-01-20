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

      return NextResponse.json(createApiResponse(categories, 'Categories retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting categories:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve categories', error.message),
        { status: 500 }
      )
    }
  }
}
