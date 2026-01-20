export interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  sortOrder: number
  isActive: boolean
  productCount: number
}

export interface Product {
  id: string
  categoryId: string
  categoryName: string
  name: string
  slug: string
  description: string | null
  image: string | null
  price: number
  sku: string | null
  stockQuantity: number | null
  isActive: boolean
  isAvailable: boolean
}

export interface CategoryWithProducts extends Category {
  products: Product[]
}

export type MenuData = CategoryWithProducts[]
