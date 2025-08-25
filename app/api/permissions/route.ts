import { NextRequest } from 'next/server'

import { RoleController } from '@/lib/server/controllers/role.controller'

export async function GET(request: NextRequest) {
  return RoleController.getAllPermissions(request)
}
