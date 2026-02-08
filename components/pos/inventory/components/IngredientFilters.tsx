"use client"

import type { StockLevel } from "@/lib/shared/constants/inventory.constants"

import { Select, SelectItem } from "@heroui/select"

import { STOCK_LEVEL_OPTIONS } from "@/lib/shared/constants/inventory.constants"

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

const ACTIVE_OPTIONS: { key: ActiveFilter; label: string }[] = [
  { key: 'ALL', label: 'All Status' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'INACTIVE', label: 'Inactive' },
]

interface IngredientFiltersProps {
  selectedStockLevel: StockLevel
  onStockLevelChange: (level: StockLevel) => void
  selectedActive: ActiveFilter
  onActiveChange: (active: ActiveFilter) => void
}

export function IngredientFilters({
  selectedStockLevel,
  onStockLevelChange,
  selectedActive,
  onActiveChange,
}: IngredientFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <Select
        label="Stock Level"
        placeholder="All Levels"
        selectedKeys={new Set([selectedStockLevel])}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys as Set<string>)[0] as StockLevel
          onStockLevelChange(selected || 'ALL')
        }}
        radius="lg"
        size="sm"
        className="w-44"
      >
        {STOCK_LEVEL_OPTIONS.map((option) => (
          <SelectItem key={option.key}>{option.label}</SelectItem>
        ))}
      </Select>

      <Select
        label="Status"
        placeholder="All Status"
        selectedKeys={new Set([selectedActive])}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys as Set<string>)[0] as ActiveFilter
          onActiveChange(selected || 'ALL')
        }}
        radius="lg"
        size="sm"
        className="w-40"
      >
        {ACTIVE_OPTIONS.map((option) => (
          <SelectItem key={option.key}>{option.label}</SelectItem>
        ))}
      </Select>
    </div>
  )
}
