import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError, parseQueryParams } from '@/lib/server/utils/api.utils'
import { roleQuerySchema, createRoleSchema } from '@/lib/server/validations'
import { roleController } from '@/lib/server/controllers/role.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission('roles.read', async (request: NextRequest, context) => {
  try {
    const queryParams = parseQueryParams(request)
    const validation = validateRequest(roleQuerySchema, queryParams)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    return roleController.getRoles(validation.data!, context)
  } catch (error: any) {
    console.error('❌ Roles GET route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})

export const POST = withPermission('roles.create', async (request: NextRequest, context) => {
  try {
    const body = await request.json()
    const validation = validateRequest(createRoleSchema, body)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    return roleController.createRole(validation.data!, context)
  } catch (error: any) {
    console.error('❌ Roles POST route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
})
