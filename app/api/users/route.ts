import { NextRequest } from 'next/server'
import { UserController } from '@/lib/server/controllers/user.controller'

export async function GET(request: NextRequest) {
  return UserController.getUsers(request)
}

export async function POST(request: NextRequest) {
  return UserController.createUser(request)
}
