import { NextRequest } from 'next/server'
import { UserController } from '@/lib/server/controllers/user.controller'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return UserController.getUserById(request, { params: resolvedParams })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return UserController.updateUser(request, { params: resolvedParams })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return UserController.deleteUser(request, { params: resolvedParams })
}
