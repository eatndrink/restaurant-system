"use client"

import type { IngredientCategory, StockLevel } from "@/lib/shared/constants/inventory.constants"

import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { EyeIcon } from "@phosphor-icons/react"

import { IngredientFilters } from "./IngredientFilters"

import { DataTable, type Column } from "@/components/ui/data-table"
import { STOCK_LEVEL_COLORS } from "@/lib/shared/constants/inventory.constants"

interface PlaceholderIngredient {
  id: string
  name: string
  category: string
  quantity: number
  unit: string
  stockLevel: StockLevel
}

const PLACEHOLDER_DATA: PlaceholderIngredient[] = []

const columns: Column<PlaceholderIngredient>[] = [
  { uid: 'name', name: 'Name', sortable: true },
  { uid: 'category', name: 'Category', sortable: true },
  { uid: 'quantity', name: 'Qty / Unit', sortable: true, sortType: 'number' },
  { uid: 'stockLevel', name: 'Stock Level' },
  { uid: 'actions', name: 'Actions', align: 'end' },
]

interface IngredientsTableProps {
  selectedCategory: IngredientCategory
  onCategoryChange: (category: IngredientCategory) => void
  selectedStockLevel: StockLevel
  onStockLevelChange: (level: StockLevel) => void
  onView?: (ingredient: { id: string; name: string }) => void
}

export function IngredientsTable({
  selectedCategory,
  onCategoryChange,
  selectedStockLevel,
  onStockLevelChange,
  onView,
}: IngredientsTableProps) {
  const renderCell = (item: PlaceholderIngredient, columnKey: string) => {
    switch (columnKey) {
      case 'name':
        return <span className="font-medium">{item.name}</span>
      case 'category':
        return <Chip variant="flat" size="sm">{item.category}</Chip>
      case 'quantity':
        return <span>{item.quantity} {item.unit}</span>
      case 'stockLevel':
        return (
          <Chip
            color={STOCK_LEVEL_COLORS[item.stockLevel]}
            variant="flat"
            size="sm"
          >
            {item.stockLevel}
          </Chip>
        )
      case 'actions':
        return (
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={() => onView?.({ id: item.id, name: item.name })}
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
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        selectedStockLevel={selectedStockLevel}
        onStockLevelChange={onStockLevelChange}
      />
    </div>
  )

  return (
    <DataTable
      columns={columns}
      data={PLACEHOLDER_DATA}
      renderCell={renderCell}
      emptyContent="No ingredients found. Ingredients will be available after schema implementation."
      enableSearch={false}
      topContent={topContent}
    />
  )
}
