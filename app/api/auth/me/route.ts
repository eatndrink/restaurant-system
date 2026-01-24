import { NextRequest } from 'next/server'

import { withAuth } from '@/lib/server/middleware/auth.middleware'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { userService } from '@/lib/server/services/user.service'

export const GET = withAuth(async (_request: NextRequest, context) => {
  const user = await userService.getUserById(context.userId)

  if (!user) {
    return Response.json(
      createApiError('User not found'),
      { status: 404 }
    )
  }

  return Response.json(
    createApiResponse(user, 'User authenticated successfully')
  )
})
