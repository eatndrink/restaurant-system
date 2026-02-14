import type { Product, ProductListResponse } from '@/lib/shared/types'
import type { CreateProductInput, UpdateProductInput, ProductQueryInput } from '@/lib/server/validations/product.schema'

import { prisma } from '@/lib/server/prisma'

function slugify(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

function toProduct(prismaProduct: any): Product {
  return {
    id: prismaProduct.id,
    categoryId: prismaProduct.categoryId,
    categoryName: prismaProduct.category?.name ?? '',
    name: prismaProduct.name,
    slug: prismaProduct.slug,
    description: prismaProduct.description,
    image: prismaProduct.image,
    isActive: prismaProduct.isActive,
    isAvailable: prismaProduct.isAvailable,
    variants: (prismaProduct.productVariants ?? []).map((pv: any) => ({
      id: pv.id,
      variantId: pv.variantId,
      variantName: pv.variant?.name ?? '',
      price: pv.price,
      costPrice: pv.costPrice,
      sku: pv.sku,
      isAvailable: pv.isAvailable,
      ingredients: (pv.productIngredients ?? []).map((pi: any) => ({
        id: pi.id,
        productVariantId: pi.productVariantId,
        ingredientId: pi.ingredientId,
        ingredientName: pi.ingredient?.name ?? '',
        quantityNeeded: pi.quantityNeeded,
        usageUnit: pi.ingredient?.usageUnit ?? '',
      })),
    })),
    updatedAt: prismaProduct.updatedAt.toISOString(),
  }
}

const productInclude = {
  category: { select: { name: true } },
  productVariants: {
    include: {
      variant: { select: { name: true } },
      productIngredients: {
        include: { ingredient: { select: { name: true, usageUnit: true } } },
      },
    },
    orderBy: { variant: { sortOrder: 'asc' as const } },
  },
}

export const productService = {
  getAll: async (params: ProductQueryInput, tenantId: string): Promise<ProductListResponse> => {
    const { search, categoryId, isActive, isAvailable, page, limit } = params

    const where: any = { tenantId }

    if (isActive !== undefined) where.isActive = isActive
    if (isAvailable !== undefined) where.isAvailable = isAvailable
    if (categoryId) where.categoryId = categoryId

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { productVariants: { some: { sku: { contains: search, mode: 'insensitive' } } } },
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return {
      products: products.map(toProduct),
      total,
      page,
      limit,
    }
  },

  getById: async (id: string, tenantId: string): Promise<Product | null> => {
    const product = await prisma.product.findFirst({
      where: { id, tenantId },
      include: productInclude,
    })

    return product ? toProduct(product) : null
  },

  create: async (data: CreateProductInput, tenantId: string): Promise<Product> => {
    const slug = slugify(data.name)

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          tenantId,
          name: data.name,
          slug,
          categoryId: data.categoryId,
          description: data.description,
          image: data.image,
          isAvailable: data.isAvailable ?? true,
          productVariants: {
            create: data.variants.map(v => ({
              variantId: v.variantId,
              price: v.price,
              costPrice: v.costPrice,
              sku: v.sku,
              isAvailable: v.isAvailable ?? true,
            })),
          },
        },
        include: {
          productVariants: { select: { id: true, variantId: true } },
        },
      })

      const ingredientRecords = data.variants.flatMap(v => {
        if (!v.ingredients?.length) return []
        const pv = created.productVariants.find(p => p.variantId === v.variantId)
        if (!pv) return []
        return v.ingredients.map(ing => ({
          productVariantId: pv.id,
          ingredientId: ing.ingredientId,
          quantityNeeded: ing.quantityNeeded,
        }))
      })

      if (ingredientRecords.length > 0) {
        await tx.productIngredient.createMany({ data: ingredientRecords })
      }

      return tx.product.findFirstOrThrow({
        where: { id: created.id },
        include: productInclude,
      })
    })

    return toProduct(product)
  },

  update: async (id: string, data: UpdateProductInput, tenantId: string): Promise<Product> => {
    return prisma.$transaction(async (tx) => {
      if (data.updatedAt) {
        const existing = await tx.product.findFirst({
          where: { id, tenantId },
          select: { updatedAt: true },
        })
        if (existing && new Date(data.updatedAt).getTime() !== existing.updatedAt.getTime()) {
          throw new Error('CONFLICT: This product was modified by another user. Please reload and try again.')
        }
      }

      const updateData: any = {}

      if (data.name !== undefined) {
        updateData.name = data.name
        updateData.slug = slugify(data.name)
      }
      if (data.categoryId !== undefined) updateData.categoryId = data.categoryId
      if (data.description !== undefined) updateData.description = data.description
      if (data.image !== undefined) updateData.image = data.image
      if (data.isActive !== undefined) updateData.isActive = data.isActive
      if (data.isAvailable !== undefined) updateData.isAvailable = data.isAvailable

      await tx.product.update({
        where: { id, tenantId },
        data: updateData,
      })

      if (data.variants) {
        await tx.productVariant.deleteMany({ where: { productId: id } })
        await tx.productVariant.createMany({
          data: data.variants.map(v => ({
            productId: id,
            variantId: v.variantId,
            price: v.price,
            costPrice: v.costPrice,
            sku: v.sku,
            isAvailable: v.isAvailable ?? true,
          })),
        })

        const newVariants = await tx.productVariant.findMany({
          where: { productId: id },
          select: { id: true, variantId: true },
        })

        const ingredientRecords = data.variants.flatMap(v => {
          if (!v.ingredients?.length) return []
          const pv = newVariants.find(p => p.variantId === v.variantId)
          if (!pv) return []
          return v.ingredients.map(ing => ({
            productVariantId: pv.id,
            ingredientId: ing.ingredientId,
            quantityNeeded: ing.quantityNeeded,
          }))
        })

        if (ingredientRecords.length > 0) {
          await tx.productIngredient.createMany({ data: ingredientRecords })
        }
      }

      const updated = await tx.product.findFirst({
        where: { id, tenantId },
        include: productInclude,
      })

      return toProduct(updated)
    })
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    await prisma.product.deleteMany({
      where: { id, tenantId },
    })
  },
}
