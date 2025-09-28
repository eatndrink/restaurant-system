import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { roleQuerySchema, createRoleSchema } from '@/lib/server/validations'
import { roleController } from '@/lib/server/controllers/role.controller'

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())
    
    const validation = validateRequest(roleQuerySchema, queryParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return roleController.getRoles(request)

  } catch (error: any) {
    console.error('❌ Roles GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validation = validateRequest(createRoleSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return roleController.createRole(validation.data!)

  } catch (error: any) {
    console.error('❌ Roles POST route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
