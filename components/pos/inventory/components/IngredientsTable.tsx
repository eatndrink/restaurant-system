"use client"

import type { Ingredient } from "@/lib/shared/types"
import type { StockLevel } from "@/lib/shared/constants/inventory.constants"

import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { EyeIcon } from "@phosphor-icons/react"

import { IngredientFilters } from "./IngredientFilters"

import { DataTable, type Column } from "@/components/ui/data-table"
import { getStockLevel, STOCK_LEVEL_COLORS, STOCK_LEVEL_LABELS } from "@/lib/shared/constants/inventory.constants"

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

const columns: Column<Ingredient>[] = [
  { uid: 'name', name: 'Name', sortable: true },
  { uid: 'intakeUnit', name: 'Intake Unit' },
  { uid: 'usageUnit', name: 'Usage Unit' },
  { uid: 'stock', name: 'Stock', sortable: true, sortType: 'number' },
  { uid: 'stockLevel', name: 'Stock Level' },
  { uid: 'supplier', name: 'Supplier', sortable: true },
  { uid: 'status', name: 'Status' },
  { uid: 'actions', name: 'Actions', align: 'end' },
]

interface IngredientsTableProps {
  ingredients: Ingredient[]
  isLoading?: boolean
  selectedStockLevel: StockLevel
  onStockLevelChange: (level: StockLevel) => void
  selectedActive: ActiveFilter
  onActiveChange: (active: ActiveFilter) => void
  onView?: (ingredient: Ingredient) => void
}

export function IngredientsTable({
  ingredients,
  isLoading,
  selectedStockLevel,
  onStockLevelChange,
  selectedActive,
  onActiveChange,
  onView,
}: IngredientsTableProps) {
  const renderCell = (item: Ingredient, columnKey: string) => {
    switch (columnKey) {
      case 'name':
        return <span className="font-medium">{item.name}</span>
      case 'intakeUnit':
        return <span className="text-sm">{item.intakeUnit}</span>
      case 'usageUnit':
        return <span className="text-sm">{item.usageUnit}</span>
      case 'stock':
        return (
          <span className="text-sm">
            {item.currentStock} / {item.lowStockThreshold} {item.usageUnit}
          </span>
        )
      case 'stockLevel': {
        const level = getStockLevel(item.currentStock, item.lowStockThreshold)
        return (
          <Chip
            color={STOCK_LEVEL_COLORS[level]}
            variant="flat"
            size="sm"
          >
            {STOCK_LEVEL_LABELS[level]}
          </Chip>
        )
      }
      case 'supplier':
        return <span className="text-sm text-default-500">{item.supplier || '—'}</span>
      case 'status':
        return (
          <Chip
            color={item.isActive ? 'success' : 'default'}
            variant="flat"
            size="sm"
          >
            {item.isActive ? 'Active' : 'Inactive'}
          </Chip>
        )
      case 'actions':
        return (
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={() => onView?.(item)}
          >
            <EyeIcon size={16} />
          </Button>
        )
      default:
        return null
    }
  }

  const topContent = (
    <div className="flex flex-col gap-4 w-full">
      <IngredientFilters
        selectedStockLevel={selectedStockLevel}
        onStockLevelChange={onStockLevelChange}
        selectedActive={selectedActive}
        onActiveChange={onActiveChange}
      />
    </div>
  )

  return (
    <DataTable
      columns={columns}
      data={ingredients}
      renderCell={renderCell}
      isLoading={isLoading}
      emptyContent="No ingredients found. Add your first ingredient to get started."
      enableSearch={false}
      topContent={topContent}
    />
  )
}
