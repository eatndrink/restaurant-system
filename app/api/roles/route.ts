import { NextRequest } from 'next/server'
import { RoleController } from '@/lib/server/controllers/role.controller'

export async function GET(request: NextRequest) {
  return RoleController.getRoles(request)
}

export async function POST(request: NextRequest) {
  return RoleController.createRole(request)
}
