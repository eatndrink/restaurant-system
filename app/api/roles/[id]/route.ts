import { NextRequest } from 'next/server'
import { RoleController } from '@/lib/server/controllers/role.controller'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return RoleController.getRoleById(request, { params: resolvedParams })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return RoleController.updateRole(request, { params: resolvedParams })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return RoleController.deleteRole(request, { params: resolvedParams })
}
