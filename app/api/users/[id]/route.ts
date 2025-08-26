import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { userIdParamSchema, updateUserSchema } from '@/lib/server/validations'
import { userController } from '@/lib/server/controllers/user.controller'
import { requirePermission } from '@/lib/server/middleware/auth.middleware'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check permissions first
    const permissionResult = await requirePermission('users.read')(request, async (_req, _auth) => {
      const resolvedParams = await params
      
      // Validate URL parameters
      const validation = validateRequest(userIdParamSchema, resolvedParams)
      
      if (!validation.success) {
        return NextResponse.json(
          createApiError('Invalid user ID', validation.errors),
          { status: 400 }
        )
      }

      // Delegate to controller with validated data
      return userController.getUserById(request, { params: resolvedParams })
    })

    return permissionResult

  } catch (error: any) {
    console.error('❌ User GET by ID route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}

export async function PATCH(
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
      const bodyValidation = validateRequest(updateUserSchema, body)
      
      if (!bodyValidation.success) {
        return NextResponse.json(
          createApiError('Invalid request data', bodyValidation.errors),
          { status: 400 }
        )
      }

      // Delegate to controller with validated data
      return userController.updateUser(request, { params: resolvedParams })
    })

    return permissionResult

  } catch (error: any) {
    console.error('❌ User PATCH route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check permissions first
    const permissionResult = await requirePermission('users.delete')(request, async (_req, _auth) => {
      const resolvedParams = await params
      
      // Validate URL parameters
      const validation = validateRequest(userIdParamSchema, resolvedParams)
      
      if (!validation.success) {
        return NextResponse.json(
          createApiError('Invalid user ID', validation.errors),
          { status: 400 }
        )
      }

      // Delegate to controller with validated data
      return userController.deleteUser(request, { params: resolvedParams })
    })

    return permissionResult

  } catch (error: any) {
    console.error('❌ User DELETE route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
