import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { tableController } from '@/lib/server/controllers/table.controller'

export const GET = withAuth(async (request: NextRequest, context) => {
  return tableController.getAll(context)
})
