import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { productController } from '@/lib/server/controllers/product.controller'
import { productIdParamSchema, updateProductSchema } from '@/lib/server/validations/product.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const GET = withPermission('products.read', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(productIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid product ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return productController.getById(paramValidation.data!.id, context)
})

export const PATCH = withPermission('products.update', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(productIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid product ID', paramValidation.errors),
      { status: 400 }
    )
  }

  const json = await request.json()
  const bodyValidation = validateRequest(updateProductSchema, json)

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid request data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return productController.update(paramValidation.data!.id, bodyValidation.data!, context)
})

export const DELETE = withPermission('products.delete', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(productIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid product ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return productController.delete(paramValidation.data!.id, context)
})
