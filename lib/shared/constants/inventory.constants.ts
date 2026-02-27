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

export const STOCK_LEVEL_LABELS: Record<StockLevel, string> = {
  ALL: 'All Levels',
  EMPTY: 'Empty',
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
}

export function getStockLevel(currentStock: number, lowStockThreshold: number): Exclude<StockLevel, 'ALL'> {
  if (currentStock <= 0) return 'EMPTY'
  if (currentStock <= lowStockThreshold) return 'LOW'
  if (currentStock <= lowStockThreshold * 3) return 'MEDIUM'
  return 'HIGH'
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

export type InventoryTab = 'products' | 'categories' | 'variants' | 'ingredients' | 'stock-logs'
