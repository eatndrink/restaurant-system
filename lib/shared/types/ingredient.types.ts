export interface Ingredient {
  id: string
  name: string
  intakeUnit: string
  usageUnit: string
  conversionRate: number
  currentStock: number
  lowStockThreshold: number
  costPerIntakeUnit: number | null
  supplier: string | null
  reportCategoryId: string | null
  reportCategoryName: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateIngredientRequest {
  name: string
  intakeUnit: string
  usageUnit: string
  conversionRate: number
  currentStock?: number
  lowStockThreshold?: number
  costPerIntakeUnit?: number
  supplier?: string
  reportCategoryId?: string
}

export interface UpdateIngredientRequest {
  name?: string
  intakeUnit?: string
  usageUnit?: string
  conversionRate?: number
  lowStockThreshold?: number
  costPerIntakeUnit?: number | null
  supplier?: string | null
  reportCategoryId?: string | null
  isActive?: boolean
}

export interface RestockIngredientRequest {
  quantityInIntakeUnit: number
  notes?: string
}

export interface AdjustStockRequest {
  quantity: number
  type: 'ADJUSTMENT' | 'WASTE'
  notes?: string
}

export interface IngredientQueryParams {
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}

export interface IngredientListResponse {
  ingredients: Ingredient[]
  total: number
  page: number
  limit: number
}

export interface BatchRestockItem {
  ingredientId: string
  quantityInIntakeUnit: number
  notes?: string
}

export interface BatchRestockRequest {
  items: BatchRestockItem[]
}

export interface BatchRestockResponse {
  restockedCount: number
}

export interface BatchAdjustItem {
  ingredientId: string
  quantity: number
  notes?: string
}

export interface BatchAdjustRequest {
  items: BatchAdjustItem[]
  type: 'ADJUSTMENT' | 'WASTE'
}

export interface BatchAdjustResponse {
  adjustedCount: number
}
