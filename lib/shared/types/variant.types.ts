export interface Variant {
  id: string
  name: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateVariantRequest {
  name: string
  sortOrder?: number
}

export interface UpdateVariantRequest {
  name?: string
  sortOrder?: number
  isActive?: boolean
}

export interface VariantQueryParams {
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}

export interface VariantListResponse {
  variants: Variant[]
  total: number
  page: number
  limit: number
}
