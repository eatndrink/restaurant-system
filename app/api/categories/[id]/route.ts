import { NextRequest, NextResponse } from 'next/server'

import { withPermission } from '@/lib/server/middleware/auth.middleware'
import { categoryController } from '@/lib/server/controllers/category.controller'
import { categoryIdParamSchema, updateCategorySchema } from '@/lib/server/validations/category.schema'
import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'

export const GET = withPermission('products.read', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(categoryIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid category ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return categoryController.getById(paramValidation.data!.id, context)
})

export const PATCH = withPermission('products.update', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(categoryIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid category ID', paramValidation.errors),
      { status: 400 }
    )
  }

  const json = await request.json()
  const bodyValidation = validateRequest(updateCategorySchema, json)

  if (!bodyValidation.success) {
    return NextResponse.json(
      createApiError('Invalid request data', bodyValidation.errors),
      { status: 400 }
    )
  }

  return categoryController.update(paramValidation.data!.id, bodyValidation.data!, context)
})

export const DELETE = withPermission('products.delete', async (request: NextRequest, context, { params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params
  const paramValidation = validateRequest(categoryIdParamSchema, resolvedParams)

  if (!paramValidation.success) {
    return NextResponse.json(
      createApiError('Invalid category ID', paramValidation.errors),
      { status: 400 }
    )
  }

  return categoryController.delete(paramValidation.data!.id, context)
})
