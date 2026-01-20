import { NextRequest, NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { productController } from '@/lib/server/controllers/product.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('orders.read', async (request: NextRequest, context) => {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId') || undefined

    return productController.getProducts(categoryId, context)
  } catch (error: any) {
    console.error('❌ Products GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
