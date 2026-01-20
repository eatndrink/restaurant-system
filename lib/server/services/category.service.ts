import type { Category } from '@/lib/shared/types/product.types'

import { prisma } from '@/lib/server/prisma'

export const categoryService = {
  /**
   * Get all categories for a tenant with product counts
   */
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
  }
}
