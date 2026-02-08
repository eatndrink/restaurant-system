import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { variantController } from '@/lib/server/controllers/variant.controller'
import { variantIdParamSchema, updateVariantSchema } from '@/lib/server/validations/variant.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const GET = withPermission('products.read', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(variantIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid variant ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return variantController.getById(paramValidation.data!.id, context)
})

export const PATCH = withPermission('products.update', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(variantIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid variant ID', paramValidation.errors),
      { status: 400 }
    )
  }

  const json = await request.json()
  const bodyValidation = validateRequest(updateVariantSchema, json)

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid request data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return variantController.update(paramValidation.data!.id, bodyValidation.data!, context)
})

export const DELETE = withPermission('products.delete', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(variantIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid variant ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return variantController.delete(paramValidation.data!.id, context)
})
