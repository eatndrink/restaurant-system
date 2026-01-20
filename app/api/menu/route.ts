import { NextRequest } from 'next/server'

import { categoryController } from '@/lib/server/controllers/category.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('orders.read', async (_request: NextRequest, context) => {
  return categoryController.getCategoriesWithProducts(context)
})
