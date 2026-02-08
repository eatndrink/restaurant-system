import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { CreateCategoryInput, UpdateCategoryInput, CategoryQueryInput } from '@/lib/server/validations/category.schema'

import { NextResponse } from 'next/server'

import { categoryService } from '@/lib/server/services/category.service'
import { createApiResponse, createApiError, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const categoryController = {
  getAll: async (params: CategoryQueryInput, context: AuthContext) => {
    try {
      const result = await categoryService.getAll(params, context.user.tenantId!)
      return NextResponse.json(createApiResponse(result))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  getById: async (id: string, context: AuthContext) => {
    try {
      const category = await categoryService.getById(id, context.user.tenantId!)

      if (!category) {
        return NextResponse.json(createApiError('Category not found'), { status: 404 })
      }

      return NextResponse.json(createApiResponse(category))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  create: async (data: CreateCategoryInput, context: AuthContext) => {
    try {
      const category = await categoryService.create(data, context.user.tenantId!)
      return NextResponse.json(createApiResponse(category, 'Category created'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  update: async (id: string, data: UpdateCategoryInput, context: AuthContext) => {
    try {
      const category = await categoryService.update(id, data, context.user.tenantId!)
      return NextResponse.json(createApiResponse(category, 'Category updated'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  delete: async (id: string, context: AuthContext) => {
    try {
      await categoryService.delete(id, context.user.tenantId!)
      return NextResponse.json(createApiResponse(null, 'Category deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  getCategories: async (context: AuthContext) => {
    try {
      const categories = await categoryService.getCategories(context.user.tenantId!)
      return NextResponse.json(createApiResponse(categories))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  getCategoriesWithProducts: async (context: AuthContext) => {
    try {
      const data = await categoryService.getCategoriesWithProducts(context.user.tenantId!)
      return NextResponse.json(createApiResponse(data))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
