import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { userIdParamSchema } from '@/lib/server/validations'
import { userController } from '@/lib/server/controllers/user.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const DELETE = withPermission(
  'users.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string; roleId: string }> }) => {
    try {
      const resolvedParams = await params
      
      // Validate URL parameters (we only validate the user ID since roleId is passed through)
      const paramValidation = validateRequest(userIdParamSchema, { id: resolvedParams.id })
      
      if (!paramValidation.success) {
        return NextResponse.json(
          createApiError('Invalid user ID', paramValidation.errors),
          { status: 400 }
        )
      }

      // Basic validation for roleId (should be a non-empty string)
      if (!resolvedParams.roleId || typeof resolvedParams.roleId !== 'string') {
        return NextResponse.json(
          createApiError('Invalid role ID'),
          { status: 400 }
        )
      }

      // Delegate to controller with validated data
      return userController.removeRole(request, { params: resolvedParams })

    } catch (error: any) {
      console.error('❌ User remove role route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)
