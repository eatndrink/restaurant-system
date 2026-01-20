import type { Category, MenuData } from '@/lib/shared/types/product.types'

import { prisma } from '@/lib/server/prisma'

export const categoryService = {
  async getCategories(tenantId: string): Promise<Category[]> {
    const categories = await prisma.category.findMany({
      where: {
        tenantId,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        sortOrder: true,
        isActive: true,
        _count: {
          select: {
            products: {
              where: {
                isActive: true,
                isAvailable: true
              }
            }
          }
        }
      },
      orderBy: { sortOrder: 'asc' }
    })

    return categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      productCount: cat._count.products
    }))
  },

  async getCategoriesWithProducts(tenantId: string): Promise<MenuData> {
    const categories = await prisma.category.findMany({
      where: {
        tenantId,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        sortOrder: true,
        isActive: true,
        products: {
          where: {
            isActive: true,
            isAvailable: true
          },
          select: {
            id: true,
            categoryId: true,
            name: true,
            slug: true,
            description: true,
            image: true,
            price: true,
            sku: true,
            stockQuantity: true,
            isActive: true,
            isAvailable: true
          },
          orderBy: { name: 'asc' }
        }
      },
      orderBy: { sortOrder: 'asc' }
    })

    return categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      sortOrder: cat.sortOrder,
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
        price: p.price,
        sku: p.sku,
        stockQuantity: p.stockQuantity,
        isActive: p.isActive,
        isAvailable: p.isAvailable
      }))
    }))
  }
}
