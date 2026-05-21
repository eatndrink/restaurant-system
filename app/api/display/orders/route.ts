import { NextRequest } from 'next/server'

import { withDisplayAuth } from '@/lib/server/middleware/display-auth.middleware'
import { displayController } from '@/lib/server/controllers/display.controller'

export const GET = withDisplayAuth(async (_request: NextRequest, context) => {
  return displayController.getOrders(context)
})
