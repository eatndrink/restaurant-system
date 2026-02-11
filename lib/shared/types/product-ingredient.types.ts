export interface ProductIngredientItem {
  id: string
  productVariantId: string
  ingredientId: string
  ingredientName: string
  quantityNeeded: number
  usageUnit: string
}

export interface SetProductIngredientInput {
  ingredientId: string
  quantityNeeded: number
}

export interface BulkSetProductIngredientsRequest {
  ingredients: SetProductIngredientInput[]
}
