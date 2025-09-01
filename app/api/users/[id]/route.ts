import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { userIdParamSchema, updateUserSchema } from '@/lib/server/validations'
import { userController } from '@/lib/server/controllers/user.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission(
  'users.read',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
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

    } catch (error: any) {
      console.error('❌ User get route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

export const PUT = withPermission(
  'users.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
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
      return userController.updateUser(resolvedParams.id, bodyValidation.data!)

    } catch (error: any) {
      console.error('❌ User update route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

// Add PATCH method for partial updates (same implementation as PUT for this API)
export const PATCH = PUT

export const DELETE = withPermission(
  'users.delete',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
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

    } catch (error: any) {
      console.error('❌ User delete route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)
