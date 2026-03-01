import type { Variant, VariantListResponse } from '@/lib/shared/types'
import type { CreateVariantInput, UpdateVariantInput, VariantQueryInput } from '@/lib/server/validations/variant.schema'

import { prisma } from '@/lib/server/prisma'

function toVariant(prismaVariant: any): Variant {
  return {
    id: prismaVariant.id,
    name: prismaVariant.name,
    sortOrder: prismaVariant.sortOrder,
    isActive: prismaVariant.isActive,
    createdAt: prismaVariant.createdAt.toISOString(),
    updatedAt: prismaVariant.updatedAt.toISOString(),
  }
}

const variantSelect = {
  id: true,
  name: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
}

export const variantService = {
  getAll: async (params: VariantQueryInput, tenantId: string): Promise<VariantListResponse> => {
    const { search, isActive, page, limit } = params

    const where: any = { tenantId }

    if (isActive !== undefined) {
      where.isActive = isActive
    }

    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }

    const [variants, total] = await Promise.all([
      prisma.variant.findMany({
        where,
        select: variantSelect,
        orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.variant.count({ where }),
    ])

    return {
      variants: variants.map(toVariant),
      total,
      page,
      limit,
    }
  },

  getById: async (id: string, tenantId: string): Promise<Variant | null> => {
    const variant = await prisma.variant.findFirst({
      where: { id, tenantId },
      select: variantSelect,
    })

    return variant ? toVariant(variant) : null
  },

  create: async (data: CreateVariantInput, tenantId: string): Promise<Variant> => {
    const variant = await prisma.variant.create({
      data: {
        tenantId,
        name: data.name,
        sortOrder: data.sortOrder ?? 0,
      },
      select: variantSelect,
    })

    return toVariant(variant)
  },

  update: async (id: string, data: UpdateVariantInput, tenantId: string): Promise<Variant> => {
    const variant = await prisma.variant.update({
      where: { id, tenantId },
      data,
      select: variantSelect,
    })

    return toVariant(variant)
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    await prisma.variant.deleteMany({
      where: { id, tenantId },
    })
  },
}
