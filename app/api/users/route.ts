import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { userQuerySchema, createUserSchema } from '@/lib/server/validations'
import { userController } from '@/lib/server/controllers/user.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('users.read', async (request: NextRequest, _context) => {
  try {
    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())
    
    const validation = validateRequest(userQuerySchema, queryParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return userController.getUsers(request)

  } catch (error: any) {
    console.error('❌ Users GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})

export const POST = withPermission('users.create', async (request: NextRequest, _context) => {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validation = validateRequest(createUserSchema, body)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return userController.createUser(validation.data!)

  } catch (error: any) {
    console.error('❌ Users POST route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
