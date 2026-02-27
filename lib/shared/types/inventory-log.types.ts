export type InventoryLogType = 'RESTOCK' | 'USAGE' | 'ADJUSTMENT' | 'WASTE'

export interface InventoryLogItem {
  id: string
  ingredientId: string
  ingredientName: string
  type: InventoryLogType
  quantity: number
  previousStock: number
  newStock: number
  orderId: string | null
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
}

export interface DailyInventoryReport {
  businessDate: string
  items: DailyInventoryItem[]
  isClosed: boolean
  closedAt: string | null
  closedBy: string | null
}

export interface CloseDayRequest {
  businessDate: string
}

export interface CloseDayResponse {
  businessDate: string
  closedAt: string
  itemCount: number
}
