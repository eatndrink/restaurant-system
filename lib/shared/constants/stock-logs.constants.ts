import type { Column } from '@/components/ui/data-table'
import type { InventoryLogItem, InventoryLogType, DailyInventoryItem } from '@/lib/shared/types'

export const INVENTORY_LOG_TYPE_LABELS: Record<InventoryLogType, string> = {
  RESTOCK: 'Restock',
  USAGE: 'Usage',
  ADJUSTMENT: 'Adjustment',
  WASTE: 'Waste',
}

export const INVENTORY_LOG_TYPE_COLORS: Record<InventoryLogType, 'success' | 'danger' | 'warning' | 'secondary'> = {
  RESTOCK: 'success',
  USAGE: 'danger',
  ADJUSTMENT: 'warning',
  WASTE: 'secondary',
}

export const STOCK_LOG_COLUMNS: Column<InventoryLogItem>[] = [
  {
    uid: 'createdAt',
    name: 'Time',
    sortable: true,
    sortType: 'date',
  },
  {
    uid: 'ingredientName',
    name: 'Ingredient',
    sortable: true,
    sortType: 'string',
  },
  {
    uid: 'type',
    name: 'Type',
    sortable: true,
  },
  {
    uid: 'source',
    name: 'Source',
    sortable: false,
  },
  {
    uid: 'quantity',
    name: 'Quantity',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
  {
    uid: 'stock',
    name: 'Stock Change',
    sortable: false,
    align: 'end',
  },
  {
    uid: 'performedBy',
    name: 'Performed By',
    sortable: true,
    sortType: 'string',
  },
  {
    uid: 'notes',
    name: 'Notes',
    sortable: false,
  },
]

export const DAILY_REPORT_COLUMNS: Column<DailyInventoryItem>[] = [
  {
    uid: 'ingredientName',
    name: 'Ingredient',
    sortable: true,
    sortType: 'string',
  },
  {
    uid: 'usageUnit',
    name: 'Unit',
    sortable: false,
  },
  {
    uid: 'openingStock',
    name: 'Opening',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
  {
    uid: 'totalIntake',
    name: 'Restocked',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
  {
    uid: 'totalUsage',
    name: 'Used',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
  {
    uid: 'totalWaste',
    name: 'Waste',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
  {
    uid: 'adjustments',
    name: 'Adjusted',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
  {
    uid: 'closingStock',
    name: 'Closing',
    sortable: true,
    sortType: 'number',
    align: 'end',
  },
]

export type StockLogsView = 'logs' | 'report'
