import type { Product } from '@/lib/shared/types/product.types'

import { prisma } from '@/lib/server/prisma'

export const productService = {
  /**
   * Get all products for a tenant with optional category filter
   */
  async getProducts(tenantId: string, categoryId?: string): Promise<Product[]> {
    const whereClause: any = {
      tenantId,
      isActive: true,
      isAvailable: true
    }

    if (categoryId) {
      whereClause.categoryId = categoryId
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      select: {
        id: true,
        categoryId: true,
        category: {
          select: { name: true }
        },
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
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { name: 'asc' }
      ]
    })

    return products.map(p => ({
      id: p.id,
      categoryId: p.categoryId,
      categoryName: p.category.name,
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
  }
}
