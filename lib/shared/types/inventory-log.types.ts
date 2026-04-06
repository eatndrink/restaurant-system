export type InventoryLogType = 'RESTOCK' | 'USAGE' | 'ADJUSTMENT' | 'WASTE'

export interface InventoryLogItem {
  id: string
  ingredientId: string
  ingredientName: string
  type: InventoryLogType
  quantity: number
  previousStock: number
  newStock: number
  sessionId: string | null
  orderId: string | null
  orderNumber: string | null
  consumedBy: string[]
  notes: string | null
  performedBy: {
    id: string
    name: string
  }
  createdAt: string
}

export interface InventoryLogsResponse {
  logs: InventoryLogItem[]
  total: number
}

export interface InventoryLogsQuery {
  date?: string
  type?: InventoryLogType
  ingredientId?: string
  sessionId?: string
}

export interface DailyInventoryItem {
  ingredientId: string
  ingredientName: string
  usageUnit: string
  openingStock: number
  totalIntake: number
  totalUsage: number
  totalWaste: number
  adjustments: number
  closingStock: number
  reportCategoryId: string | null
  reportCategoryName: string | null
}

export interface DailyInventoryReport {
  businessDate: string
  sessionId?: string | null
  sessionCount?: number
  items: DailyInventoryItem[]
  isClosed: boolean
  closedAt: string | null
  closedBy: string | null
}

export interface CloseDayRequest {
  businessDate: string
}

export interface CloseDayResponse {
  sessionId: string
  businessDate: string
  closedAt: string
  itemCount: number
}
