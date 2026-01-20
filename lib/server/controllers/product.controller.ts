import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

import { NextResponse } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { productService } from '@/lib/server/services/product.service'

export const productController = {
  async getProducts(categoryId: string | undefined, context: AuthContext) {
    try {
      const tenantId = context.tenantId

      if (!tenantId) {
        return NextResponse.json(
          createApiError('Tenant context required'),
          { status: 400 }
        )
      }

      const products = await productService.getProducts(tenantId, categoryId)

      return NextResponse.json(createApiResponse(products, 'Products retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting products:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve products', error.message),
        { status: 500 }
      )
    }
  }
}
