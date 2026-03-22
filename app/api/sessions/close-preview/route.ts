import { NextRequest } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { sessionController } from '@/lib/server/controllers/session.controller'

export const GET = withPermission('sessions.manage', async (_request: NextRequest, context) => {
  return sessionController.getClosePreview(context)
})
