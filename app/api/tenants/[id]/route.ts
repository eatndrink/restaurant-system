import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { tenantIdParamSchema, updateTenantSchema } from '@/lib/server/validations'
import { tenantController } from '@/lib/server/controllers/tenant.controller'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params

    const validation = validateRequest(tenantIdParamSchema, resolvedParams)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid tenant ID', validation.errors),
        { status: 400 }
      )
    }

    return tenantController.getTenantById(resolvedParams.id)

  } catch (error: any) {
    console.error('❌ Tenant GET by ID route error:', error)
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

    const paramValidation = validateRequest(tenantIdParamSchema, resolvedParams)

    if (!paramValidation.success) {
      return NextResponse.json(
        createApiError('Invalid tenant ID', paramValidation.errors),
        { status: 400 }
      )
    }

    const body = await request.json()
    const bodyValidation = validateRequest(updateTenantSchema, body)

    if (!bodyValidation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', bodyValidation.errors),
        { status: 400 }
      )
    }

    return tenantController.updateTenant(resolvedParams.id, bodyValidation.data!)

  } catch (error: any) {
    console.error('❌ Tenant PATCH route error:', error)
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

    const validation = validateRequest(tenantIdParamSchema, resolvedParams)

    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid tenant ID', validation.errors),
        { status: 400 }
      )
    }

    return tenantController.disableTenant(resolvedParams.id)

  } catch (error: any) {
    console.error('❌ Tenant DELETE route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}