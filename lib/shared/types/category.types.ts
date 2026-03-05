export interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  sortOrder: number
  hotkey: string | null
  isActive: boolean
  productCount: number
}

export interface CreateCategoryRequest {
  name: string
  image?: string
  sortOrder?: number
  hotkey?: string
}

export interface UpdateCategoryRequest {
  name?: string
  image?: string | null
  sortOrder?: number
  hotkey?: string | null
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
