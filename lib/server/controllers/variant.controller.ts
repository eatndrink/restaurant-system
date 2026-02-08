import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { CreateVariantInput, UpdateVariantInput, VariantQueryInput } from '@/lib/server/validations/variant.schema'

import { NextResponse } from 'next/server'

import { variantService } from '@/lib/server/services/variant.service'
import { createApiResponse, createApiError, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const variantController = {
  getAll: async (params: VariantQueryInput, context: AuthContext) => {
    try {
      const result = await variantService.getAll(params, context.user.tenantId!)
      return NextResponse.json(createApiResponse(result))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  getById: async (id: string, context: AuthContext) => {
    try {
      const variant = await variantService.getById(id, context.user.tenantId!)

      if (!variant) {
        return NextResponse.json(createApiError('Variant not found'), { status: 404 })
      }

      return NextResponse.json(createApiResponse(variant))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  create: async (data: CreateVariantInput, context: AuthContext) => {
    try {
      const variant = await variantService.create(data, context.user.tenantId!)
      return NextResponse.json(createApiResponse(variant, 'Variant created'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  update: async (id: string, data: UpdateVariantInput, context: AuthContext) => {
    try {
      const variant = await variantService.update(id, data, context.user.tenantId!)
      return NextResponse.json(createApiResponse(variant, 'Variant updated'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  delete: async (id: string, context: AuthContext) => {
    try {
      await variantService.delete(id, context.user.tenantId!)
      return NextResponse.json(createApiResponse(null, 'Variant deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
