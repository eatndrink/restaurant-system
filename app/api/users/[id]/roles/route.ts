import { NextRequest } from 'next/server'
import { UserController } from '@/lib/server/controllers/user.controller'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  return UserController.assignRole(request, { params: resolvedParams })
}
