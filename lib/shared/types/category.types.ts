export interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  sortOrder: number
  isActive: boolean
  productCount: number
}

export interface CreateCategoryRequest {
  name: string
  image?: string
  sortOrder?: number
}

export interface UpdateCategoryRequest {
  name?: string
  image?: string | null
  sortOrder?: number
  isActive?: boolean
}

export interface CategoryQueryParams {
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}

export interface CategoryListResponse {
  categories: Category[]
  total: number
  page: number
  limit: number
}
