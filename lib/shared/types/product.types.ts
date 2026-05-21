import type { Category } from './category.types'
import type { ProductIngredientItem, SetProductIngredientInput } from './product-ingredient.types'

export type { Category }

export interface ProductVariant {
  id: string
  variantId: string
  variantName: string
  price: number
  costPrice: number | null
  sku: string | null
  isAvailable: boolean
  ingredients?: ProductIngredientItem[]
}

export interface Product {
  id: string
  categoryId: string
  categoryName: string
  name: string
  slug: string
  description: string | null
  image: string | null
  isActive: boolean
  isAvailable: boolean
  excludeFromKOT: boolean
  prepTime: number
  variants: ProductVariant[]
  updatedAt: string
}

export interface CreateProductVariantInput {
  variantId: string
  price: number
  costPrice?: number
  sku?: string
  isAvailable?: boolean
  ingredients?: SetProductIngredientInput[]
}

export interface CreateProductRequest {
  name: string
  categoryId: string
  description?: string
  image?: string
  imageUploadId?: string
  removeImage?: boolean
  isAvailable?: boolean
  excludeFromKOT?: boolean
  prepTime?: number
  variants: CreateProductVariantInput[]
}

export interface UpdateProductVariantInput {
  id?: string
  variantId: string
  price: number
  costPrice?: number | null
  sku?: string | null
  isAvailable?: boolean
  ingredients?: SetProductIngredientInput[]
}

export interface UpdateProductRequest {
  name?: string
  categoryId?: string
  description?: string | null
  image?: string | null
  imageUploadId?: string
  removeImage?: boolean
  isActive?: boolean
  isAvailable?: boolean
  excludeFromKOT?: boolean
  prepTime?: number
  variants?: UpdateProductVariantInput[]
  updatedAt?: string
}

export interface ProductQueryParams {
  search?: string
  categoryId?: string
  isActive?: boolean
  isAvailable?: boolean
  fetchAll?: boolean
  page?: number
  limit?: number
}

export interface ProductListResponse {
  products: Product[]
  total: number
  page: number
  limit: number
}

export interface CategoryWithProducts extends Category {
  products: Product[]
}

export type MenuData = CategoryWithProducts[]
