import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { roleIdParamSchema, updateRoleSchema } from '@/lib/server/validations'
import { roleController } from '@/lib/server/controllers/role.controller'
import { withPermission } from '@/lib/server/middleware/auth.middleware'

export const GET = withPermission(
  'roles.read',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const resolvedParams = await params

      const validation = validateRequest(roleIdParamSchema, resolvedParams)

      if (!validation.success) {
        return NextResponse.json(
          createApiError('Invalid role ID', validation.errors),
          { status: 400 }
        )
      }

      return roleController.getRoleById(context, resolvedParams)
    } catch (error: any) {
      console.error('❌ Role GET by ID route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

export const PATCH = withPermission(
  'roles.update',
  async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const resolvedParams = await params

      const paramValidation = validateRequest(roleIdParamSchema, resolvedParams)

      if (!paramValidation.success) {
        return NextResponse.json(
          createApiError('Invalid role ID', paramValidation.errors),
          { status: 400 }
        )
      }

      const body = await request.json()
      const bodyValidation = validateRequest(updateRoleSchema, body)

      if (!bodyValidation.success) {
        return NextResponse.json(
          createApiError('Invalid request data', bodyValidation.errors),
          { status: 400 }
        )
      }

      return roleController.updateRole(resolvedParams.id, bodyValidation.data!, context)
    } catch (error: any) {
      console.error('❌ Role PATCH route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)

export const DELETE = withPermission(
  'roles.delete',
  async (_request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const resolvedParams = await params

      const validation = validateRequest(roleIdParamSchema, resolvedParams)

      if (!validation.success) {
        return NextResponse.json(
          createApiError('Invalid role ID', validation.errors),
          { status: 400 }
        )
      }

      return roleController.deleteRole(resolvedParams.id, context)
    } catch (error: any) {
      console.error('❌ Role DELETE route error:', error)
      return NextResponse.json(
        createApiError('Internal server error'),
        { status: 500 }
      )
    }
  }
)
