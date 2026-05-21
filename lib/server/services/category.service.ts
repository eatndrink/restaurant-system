import type { Category, CategoryListResponse, MenuData } from '@/lib/shared/types'
import type { CreateCategoryInput, UpdateCategoryInput, CategoryQueryInput } from '@/lib/server/validations/category.schema'

import { prisma } from '@/lib/server/prisma'

function slugify(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

function toCategory(prismaCat: any): Category {
  return {
    id: prismaCat.id,
    name: prismaCat.name,
    slug: prismaCat.slug,
    image: prismaCat.image,
    sortOrder: prismaCat.sortOrder,
    hotkey: prismaCat.hotkey,
    isActive: prismaCat.isActive,
    productCount: prismaCat._count?.products ?? 0,
  }
}

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  image: true,
  sortOrder: true,
  hotkey: true,
  isActive: true,
  _count: {
    select: { products: true },
  },
}

export const categoryService = {
  getAll: async (params: CategoryQueryInput, tenantId: string): Promise<CategoryListResponse> => {
    const { search, isActive, page, limit } = params

    const where: any = { tenantId }

    if (isActive !== undefined) {
      where.isActive = isActive
    }

    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        select: categorySelect,
        orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.category.count({ where }),
    ])

    return {
      categories: categories.map(toCategory),
      total,
      page,
      limit,
    }
  },

  getById: async (id: string, tenantId: string): Promise<Category | null> => {
    const category = await prisma.category.findFirst({
      where: { id, tenantId },
      select: categorySelect,
    })

    return category ? toCategory(category) : null
  },

  create: async (data: CreateCategoryInput, tenantId: string): Promise<Category> => {
    const slug = slugify(data.name)

    const category = await prisma.category.create({
      data: {
        tenantId,
        name: data.name,
        slug,
        image: data.image,
        sortOrder: data.sortOrder ?? 0,
        hotkey: data.hotkey,
      },
      select: categorySelect,
    })

    return toCategory(category)
  },

  update: async (id: string, data: UpdateCategoryInput, tenantId: string): Promise<Category> => {
    const updateData: any = { ...data }

    if (data.name) {
      updateData.slug = slugify(data.name)
    }

    const category = await prisma.category.update({
      where: { id, tenantId },
      data: updateData,
      select: categorySelect,
    })

    return toCategory(category)
  },

  delete: async (id: string, tenantId: string): Promise<void> => {
    await prisma.category.deleteMany({
      where: { id, tenantId },
    })
  },

  getCategories: async (tenantId: string): Promise<Category[]> => {
    const categories = await prisma.category.findMany({
      where: { tenantId, isActive: true },
      select: categorySelect,
      orderBy: { sortOrder: 'asc' },
    })

    return categories.map(toCategory)
  },

  getCategoriesWithProducts: async (tenantId: string): Promise<MenuData> => {
    const categories = await prisma.category.findMany({
      where: { tenantId, isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        sortOrder: true,
        hotkey: true,
        isActive: true,
        products: {
          where: { isActive: true, isAvailable: true },
          select: {
            id: true,
            categoryId: true,
            name: true,
            slug: true,
            description: true,
            image: true,
            isActive: true,
            isAvailable: true,
            excludeFromKOT: true,
            prepTime: true,
            updatedAt: true,
            productVariants: {
              where: { isAvailable: true },
              select: {
                id: true,
                variantId: true,
                price: true,
                costPrice: true,
                sku: true,
                isAvailable: true,
                variant: { select: { name: true } },
              },
              orderBy: { variant: { sortOrder: 'asc' } },
            },
          },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    })

    return categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      sortOrder: cat.sortOrder,
      hotkey: cat.hotkey,
      isActive: cat.isActive,
      productCount: cat.products.length,
      products: cat.products.map(p => ({
        id: p.id,
        categoryId: p.categoryId,
        categoryName: cat.name,
        name: p.name,
        slug: p.slug,
        description: p.description,
        image: p.image,
        isActive: p.isActive,
        isAvailable: p.isAvailable,
        excludeFromKOT: p.excludeFromKOT,
        prepTime: p.prepTime,
        updatedAt: p.updatedAt.toISOString(),
        variants: p.productVariants.map(pv => ({
          id: pv.id,
          variantId: pv.variantId,
          variantName: pv.variant.name,
          price: pv.price,
          costPrice: pv.costPrice,
          sku: pv.sku,
          isAvailable: pv.isAvailable,
        })),
      })),
    }))
  },
}
