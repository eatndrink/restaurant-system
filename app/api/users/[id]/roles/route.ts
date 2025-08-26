import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { userIdParamSchema, assignRoleSchema } from '@/lib/server/validations'
import { userController } from '@/lib/server/controllers/user.controller'
import { requirePermission } from '@/lib/server/middleware/auth.middleware'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check permissions first
    const permissionResult = await requirePermission('users.update')(request, async (_req, _auth) => {
      const resolvedParams = await params
      
      // Validate URL parameters
      const paramValidation = validateRequest(userIdParamSchema, resolvedParams)
      
      if (!paramValidation.success) {
        return NextResponse.json(
          createApiError('Invalid user ID', paramValidation.errors),
          { status: 400 }
        )
      }

      // Parse and validate request body
      const body = await request.json()
      const bodyValidation = validateRequest(assignRoleSchema, body)
      
      if (!bodyValidation.success) {
        return NextResponse.json(
          createApiError('Invalid request data', bodyValidation.errors),
          { status: 400 }
        )
      }

      // Delegate to controller with validated data
      return userController.assignRole(request, { params: resolvedParams })
    })

    return permissionResult

  } catch (error: any) {
    console.error('❌ User assign role route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
