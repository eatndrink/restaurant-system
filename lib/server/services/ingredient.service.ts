import type { Ingredient, IngredientListResponse } from '@/lib/shared/types'
import type { CreateIngredientInput, UpdateIngredientInput, RestockIngredientInput, AdjustStockInput, IngredientQueryInput, BatchRestockInput } from '@/lib/server/validations/ingredient.schema'
import type { BatchRestockResponse } from '@/lib/shared/types'

import { prisma } from '@/lib/server/prisma'

function toIngredient(prismaIngredient: any): Ingredient {
  return {
    id: prismaIngredient.id,
    name: prismaIngredient.name,
    intakeUnit: prismaIngredient.intakeUnit,
    usageUnit: prismaIngredient.usageUnit,
    conversionRate: prismaIngredient.conversionRate,
    currentStock: prismaIngredient.currentStock,
    lowStockThreshold: prismaIngredient.lowStockThreshold,
    costPerIntakeUnit: prismaIngredient.costPerIntakeUnit,
    supplier: prismaIngredient.supplier,
    isActive: prismaIngredient.isActive,
    createdAt: prismaIngredient.createdAt.toISOString(),
    updatedAt: prismaIngredient.updatedAt.toISOString(),
  }
}

const ingredientSelect = {
  id: true,
  name: true,
  intakeUnit: true,
  usageUnit: true,
  conversionRate: true,
  currentStock: true,
  lowStockThreshold: true,
  costPerIntakeUnit: true,
  supplier: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
}

export const ingredientService = {
  getAll: async (params: IngredientQueryInput, tenantId: string): Promise<IngredientListResponse> => {
    const { search, isActive, page, limit } = params

    const where: any = { tenantId }

    if (isActive !== undefined) {
      where.isActive = isActive
    }

    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }

    const [ingredients, total] = await Promise.all([
      prisma.ingredient.findMany({
        where,
        select: ingredientSelect,
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.ingredient.count({ where }),
    ])

    return {
      ingredients: ingredients.map(toIngredient),
      total,
      page,
      limit,
    }
  },

  getById: async (id: string, tenantId: string): Promise<Ingredient | null> => {
    const ingredient = await prisma.ingredient.findFirst({
      where: { id, tenantId },
      select: ingredientSelect,
    })

    return ingredient ? toIngredient(ingredient) : null
  },

  create: async (data: CreateIngredientInput, tenantId: string): Promise<Ingredient> => {
    const ingredient = await prisma.ingredient.create({
      data: {
        ...data,
        tenantId,
      },
      select: ingredientSelect,
    })

    return toIngredient(ingredient)
  },

  update: async (id: string, data: UpdateIngredientInput, tenantId: string): Promise<Ingredient> => {
    const ingredient = await prisma.ingredient.update({
      where: { id, tenantId },
      data,
      select: ingredientSelect,
    })

    return toIngredient(ingredient)
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    await prisma.ingredient.deleteMany({
      where: { id, tenantId },
    })
  },

  restock: async (
    id: string,
    data: RestockIngredientInput,
    userId: string,
    tenantId: string,
    sessionId: string
  ): Promise<Ingredient> => {
    return prisma.$transaction(async (tx) => {
      const ingredient = await tx.ingredient.findFirst({
        where: { id, tenantId },
        select: { id: true, conversionRate: true },
      })

      if (!ingredient) {
        throw new Error('Ingredient not found')
      }

      const addedQuantity = data.quantityInIntakeUnit * ingredient.conversionRate

      const updated = await tx.ingredient.update({
        where: { id, tenantId },
        data: { currentStock: { increment: addedQuantity } },
        select: ingredientSelect,
      })

      const newStock = updated.currentStock
      const previousStock = newStock - addedQuantity

      await tx.inventoryLog.create({
        data: {
          tenantId,
          ingredientId: id,
          type: 'RESTOCK',
          quantity: addedQuantity,
          previousStock,
          newStock,
          notes: data.notes,
          performedById: userId,
          sessionId,
        },
      })

      return toIngredient(updated)
    })
  },

  adjustStock: async (
    id: string,
    data: AdjustStockInput,
    userId: string,
    tenantId: string,
    sessionId: string
  ): Promise<Ingredient> => {
    return prisma.$transaction(async (tx) => {
      const ingredient = await tx.ingredient.findFirst({
        where: { id, tenantId },
        select: { id: true },
      })

      if (!ingredient) {
        throw new Error('Ingredient not found')
      }

      const updated = await tx.ingredient.update({
        where: { id, tenantId },
        data: { currentStock: { increment: data.quantity } },
        select: ingredientSelect,
      })

      const newStock = updated.currentStock
      const previousStock = newStock - data.quantity

      if (newStock < 0) {
        throw new Error('Insufficient stock for this adjustment')
      }

      await tx.inventoryLog.create({
        data: {
          tenantId,
          ingredientId: id,
          type: data.type,
          quantity: data.quantity,
          previousStock,
          newStock,
          notes: data.notes,
          performedById: userId,
          sessionId,
        },
      })

      return toIngredient(updated)
    })
  },

  batchRestock: async (
    data: BatchRestockInput,
    userId: string,
    tenantId: string,
    sessionId: string
  ): Promise<BatchRestockResponse> => {
    return prisma.$transaction(async (tx) => {
      for (const item of data.items) {
        const ingredient = await tx.ingredient.findFirst({
          where: { id: item.ingredientId, tenantId },
          select: { id: true, conversionRate: true },
        })

        if (!ingredient) {
          throw new Error(`Ingredient ${item.ingredientId} not found`)
        }

        const addedQuantity = item.quantityInIntakeUnit * ingredient.conversionRate

        const updated = await tx.ingredient.update({
          where: { id: item.ingredientId, tenantId },
          data: { currentStock: { increment: addedQuantity } },
          select: { currentStock: true },
        })

        const newStock = updated.currentStock
        const previousStock = newStock - addedQuantity

        await tx.inventoryLog.create({
          data: {
            tenantId,
            ingredientId: item.ingredientId,
            type: 'RESTOCK',
            quantity: addedQuantity,
            previousStock,
            newStock,
            notes: item.notes,
            performedById: userId,
            sessionId,
          },
        })
      }

      return { restockedCount: data.items.length }
    })
  },
}
