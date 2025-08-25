import { NextRequest } from 'next/server'

import { UserController } from '@/lib/server/controllers/user.controller'
import { withPermission } from '@/lib/server/middleware/rbac'

export const GET = withPermission('users.read', async (request: NextRequest) => {
  return UserController.getUsers(request)
})

export const POST = withPermission('users.create', async (request: NextRequest) => {
  return UserController.createUser(request)
})
