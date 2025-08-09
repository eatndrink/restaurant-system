import { NextRequest } from 'next/server'
import { UserController } from '@/lib/server/controllers/user.controller'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; roleId: string }> }
) {
  const resolvedParams = await params
  return UserController.removeRole(request, { params: resolvedParams })
}
