import { NextRequest } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { tableController } from '@/lib/server/controllers/table.controller'

export const GET = withPermission(['tables.read', 'orders.create'], async (request: NextRequest, context) => {
  return tableController.getAll(context)
})
