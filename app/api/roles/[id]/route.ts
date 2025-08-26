import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { roleIdParamSchema, updateRoleSchema } from '@/lib/server/validations'
import { roleController } from '@/lib/server/controllers/role.controller'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    
    // Validate URL parameters
    const validation = validateRequest(roleIdParamSchema, resolvedParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid role ID', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return roleController.getRoleById(request, { params: resolvedParams })

  } catch (error: any) {
    console.error('❌ Role GET by ID route error:', error)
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
    const resolvedParams = await params
    
    // Validate URL parameters
    const paramValidation = validateRequest(roleIdParamSchema, resolvedParams)
    
    if (!paramValidation.success) {
      return NextResponse.json(
        createApiError('Invalid role ID', paramValidation.errors),
        { status: 400 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const bodyValidation = validateRequest(updateRoleSchema, body)
    
    if (!bodyValidation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', bodyValidation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return roleController.updateRole(request, { params: resolvedParams })

  } catch (error: any) {
    console.error('❌ Role PATCH route error:', error)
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
    const resolvedParams = await params
    
    // Validate URL parameters
    const validation = validateRequest(roleIdParamSchema, resolvedParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid role ID', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return roleController.deleteRole(request, { params: resolvedParams })

  } catch (error: any) {
    console.error('❌ Role DELETE route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
