import { NextRequest, NextResponse } from 'next/server'

import { createApiError } from '@/lib/server/utils/api.utils'
import { categoryController } from '@/lib/server/controllers/category.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('orders.read', async (request: NextRequest, context) => {
  try {
    return categoryController.getCategories(context)
  } catch (error: any) {
    console.error('❌ Categories GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
