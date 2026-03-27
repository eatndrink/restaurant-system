import type { Product, ProductListResponse } from '@/lib/shared/types'
import type { CreateProductInput, UpdateProductInput, ProductQueryInput } from '@/lib/server/validations/product.schema'

import { prisma } from '@/lib/server/prisma'
import { mediaService } from '@/lib/server/services/media.service'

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
    excludeFromKOT: prismaProduct.excludeFromKOT,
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
    const { search, categoryId, isActive, isAvailable, fetchAll, page, limit } = params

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

    const queryOptions = {
      where,
      include: productInclude,
      orderBy: [{ category: { sortOrder: 'asc' as const } }, { name: 'asc' as const }],
      ...(fetchAll ? {} : {
        skip: (page - 1) * limit,
        take: limit,
      }),
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany(queryOptions),
      prisma.product.count({ where }),
    ])

    return {
      products: products.map(toProduct),
      total,
      page: fetchAll ? 1 : page,
      limit: fetchAll ? total : limit,
    }
  },

  getById: async (id: string, tenantId: string): Promise<Product | null> => {
    const product = await prisma.product.findFirst({
      where: { id, tenantId },
      include: productInclude,
    })

    return product ? toProduct(product) : null
  },

  create: async (data: CreateProductInput, tenantId: string, uploadedById: string): Promise<Product> => {
    const slug = slugify(data.name)
    const deleteMediaIds: string[] = []

    await mediaService.runOpportunisticCleanup()

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          tenantId,
          name: data.name,
          slug,
          categoryId: data.categoryId,
          description: data.description,
          image: data.imageUploadId ? undefined : data.image,
          isAvailable: data.isAvailable ?? true,
          excludeFromKOT: data.excludeFromKOT ?? false,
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

      const mediaResult = await mediaService.applyEntityImageChange({
        tx,
        entityType: 'PRODUCT',
        entityId: created.id,
        targetTenantId: tenantId,
        uploadId: data.imageUploadId,
        remove: data.removeImage,
        legacyUrl: data.image,
        expectedUploadedById: uploadedById,
      })

      deleteMediaIds.push(...mediaResult.deleteMediaIds)

      return tx.product.findFirstOrThrow({
        where: { id: created.id },
        include: productInclude,
      })
    }, { timeout: 15000 })

    await mediaService.deleteManagedMediaByIds(deleteMediaIds)

    return toProduct(product)
  },

  update: async (id: string, data: UpdateProductInput, tenantId: string, uploadedById: string): Promise<Product> => {
    const deleteMediaIds: string[] = []

    await mediaService.runOpportunisticCleanup()

    return prisma.$transaction(async (tx) => {
      const existing = await tx.product.findFirst({
        where: { id, tenantId },
        select: {
          updatedAt: true,
          productVariants: {
            select: {
              id: true,
              variantId: true,
              productIngredients: { select: { id: true, ingredientId: true } },
            },
          },
        },
      })

      if (!existing) throw new Error('Product not found')

      if (data.updatedAt && new Date(data.updatedAt).getTime() !== existing.updatedAt.getTime()) {
        throw new Error('CONFLICT: This product was modified by another user. Please reload and try again.')
      }

      const updateData: any = {}

      if (data.name !== undefined) {
        updateData.name = data.name
        updateData.slug = slugify(data.name)
      }
      if (data.categoryId !== undefined) updateData.categoryId = data.categoryId
      if (data.description !== undefined) updateData.description = data.description
      if (data.isActive !== undefined) updateData.isActive = data.isActive
      if (data.isAvailable !== undefined) updateData.isAvailable = data.isAvailable
      if (data.excludeFromKOT !== undefined) updateData.excludeFromKOT = data.excludeFromKOT

      if (data.variants) {
        const existingMap = new Map(existing.productVariants.map(v => [v.id, v]))
        const incomingWithId = data.variants.filter(v => v.id)
        const incomingIds = new Set(incomingWithId.map(v => v.id!))

        const toDelete = existing.productVariants.filter(v => !incomingIds.has(v.id))
        const toUpdate = incomingWithId.filter(v => existingMap.has(v.id!))
        const toCreate = data.variants.filter(v => !v.id)

        if (toDelete.length > 0) {
          updateData.productVariants = {
            deleteMany: toDelete.map(v => ({ id: v.id })),
          }
        }

        await tx.product.update({ where: { id, tenantId }, data: updateData })

        const variantOps: Promise<any>[] = []

        for (const v of toUpdate) {
          const existingVariant = existingMap.get(v.id!)!
          const existingIngMap = new Map(
            existingVariant.productIngredients.map(i => [i.ingredientId, i])
          )
          const incomingIngs = v.ingredients ?? []
          const incomingIngIds = new Set(incomingIngs.map(i => i.ingredientId))

          const ingsToDelete = existingVariant.productIngredients
            .filter(i => !incomingIngIds.has(i.ingredientId))
            .map(i => i.id)

          const ingsToUpdate = incomingIngs.filter(i => existingIngMap.has(i.ingredientId))
          const ingsToCreate = incomingIngs.filter(i => !existingIngMap.has(i.ingredientId))

          variantOps.push(
            tx.productVariant.update({
              where: { id: v.id! },
              data: {
                variantId: v.variantId,
                price: v.price,
                costPrice: v.costPrice,
                sku: v.sku,
                isAvailable: v.isAvailable ?? true,
                productIngredients: {
                  deleteMany: ingsToDelete.length > 0 ? ingsToDelete.map(iid => ({ id: iid })) : [],
                  createMany: ingsToCreate.length > 0 ? { data: ingsToCreate.map(i => ({ ingredientId: i.ingredientId, quantityNeeded: i.quantityNeeded })) } : undefined,
                },
              },
            })
          )

          for (const ing of ingsToUpdate) {
            const existingIng = existingIngMap.get(ing.ingredientId)!
            variantOps.push(
              tx.productIngredient.update({
                where: { id: existingIng.id },
                data: { quantityNeeded: ing.quantityNeeded },
              })
            )
          }
        }

        for (const v of toCreate) {
          variantOps.push(
            tx.productVariant.create({
              data: {
                productId: id,
                variantId: v.variantId,
                price: v.price,
                costPrice: v.costPrice,
                sku: v.sku,
                isAvailable: v.isAvailable ?? true,
                productIngredients: v.ingredients?.length ? {
                  createMany: { data: v.ingredients.map(i => ({ ingredientId: i.ingredientId, quantityNeeded: i.quantityNeeded })) },
                } : undefined,
              },
            })
          )
        }

        await Promise.all(variantOps)
      } else {
        await tx.product.update({ where: { id, tenantId }, data: updateData })
      }

      const mediaResult = await mediaService.applyEntityImageChange({
        tx,
        entityType: 'PRODUCT',
        entityId: id,
        targetTenantId: tenantId,
        uploadId: data.imageUploadId,
        remove: data.removeImage,
        legacyUrl: data.image,
        expectedUploadedById: uploadedById,
      })

      deleteMediaIds.push(...mediaResult.deleteMediaIds)

      const updated = await tx.product.findFirst({
        where: { id, tenantId },
        include: productInclude,
      })

      return toProduct(updated)
    }, { timeout: 15000 }).then(async (updatedProduct) => {
      await mediaService.deleteManagedMediaByIds(deleteMediaIds)
      return updatedProduct
    })
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    const deleteMediaIds: string[] = []

    await prisma.$transaction(async (tx) => {
      const attachedMedia = await tx.mediaAsset.findMany({
        where: {
          entityType: 'PRODUCT',
          entityId: id,
          status: 'ATTACHED',
        },
        select: { id: true },
      })

      if (attachedMedia.length > 0) {
        deleteMediaIds.push(...attachedMedia.map(media => media.id))
        await tx.mediaAsset.updateMany({
          where: {
            id: {
              in: deleteMediaIds,
            },
          },
          data: {
            status: 'DELETE_PENDING',
            deleteError: null,
          },
        })
      }

      await tx.product.deleteMany({
        where: { id, tenantId },
      })
    })

    await mediaService.deleteManagedMediaByIds(deleteMediaIds)
  },
}
