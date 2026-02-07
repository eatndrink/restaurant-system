export type ProductAvailability = 'ALL' | 'AVAILABLE' | 'UNAVAILABLE'

export const PRODUCT_AVAILABILITY_LABELS: Record<ProductAvailability, string> = {
  ALL: 'All',
  AVAILABLE: 'Available',
  UNAVAILABLE: 'Unavailable',
}

export const PRODUCT_AVAILABILITY_COLORS: Record<ProductAvailability, 'default' | 'success' | 'danger'> = {
  ALL: 'default',
  AVAILABLE: 'success',
  UNAVAILABLE: 'danger',
}

export type IngredientCategory = 'ALL' | 'FRESH_PRODUCE' | 'MEAT_POULTRY' | 'DAIRY_EGGS' | 'DRY_GOODS'

export const INGREDIENT_CATEGORY_OPTIONS: { key: IngredientCategory; label: string }[] = [
  { key: 'ALL', label: 'All Categories' },
  { key: 'FRESH_PRODUCE', label: 'Fresh Produce' },
  { key: 'MEAT_POULTRY', label: 'Meat & Poultry' },
  { key: 'DAIRY_EGGS', label: 'Dairy & Eggs' },
  { key: 'DRY_GOODS', label: 'Dry Goods & Staples' },
]

export const INGREDIENT_CATEGORY_LABELS: Record<IngredientCategory, string> = {
  ALL: 'All Categories',
  FRESH_PRODUCE: 'Fresh Produce',
  MEAT_POULTRY: 'Meat & Poultry',
  DAIRY_EGGS: 'Dairy & Eggs',
  DRY_GOODS: 'Dry Goods & Staples',
}

export type StockLevel = 'ALL' | 'EMPTY' | 'LOW' | 'MEDIUM' | 'HIGH'

export const STOCK_LEVEL_OPTIONS: { key: StockLevel; label: string }[] = [
  { key: 'ALL', label: 'All Levels' },
  { key: 'EMPTY', label: 'Empty' },
  { key: 'LOW', label: 'Low' },
  { key: 'MEDIUM', label: 'Medium' },
  { key: 'HIGH', label: 'High' },
]

export const STOCK_LEVEL_COLORS: Record<StockLevel, 'default' | 'danger' | 'warning' | 'success'> = {
  ALL: 'default',
  EMPTY: 'danger',
  LOW: 'warning',
  MEDIUM: 'default',
  HIGH: 'success',
}

export const UNIT_OPTIONS: { key: string; label: string }[] = [
  { key: 'kg', label: 'Kilogram (kg)' },
  { key: 'g', label: 'Gram (g)' },
  { key: 'litre', label: 'Litre (L)' },
  { key: 'ml', label: 'Millilitre (mL)' },
  { key: 'pieces', label: 'Pieces' },
  { key: 'dozen', label: 'Dozen' },
  { key: 'pack', label: 'Pack' },
  { key: 'bottle', label: 'Bottle' },
  { key: 'can', label: 'Can' },
  { key: 'box', label: 'Box' },
]

export type InventoryTab = 'products' | 'ingredients'
