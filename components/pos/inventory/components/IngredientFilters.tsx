"use client"

import type { IngredientCategory, StockLevel } from "@/lib/shared/constants/inventory.constants"

import { Select, SelectItem } from "@heroui/select"

import {
  INGREDIENT_CATEGORY_OPTIONS,
  STOCK_LEVEL_OPTIONS,
} from "@/lib/shared/constants/inventory.constants"

interface IngredientFiltersProps {
  selectedCategory: IngredientCategory
  onCategoryChange: (category: IngredientCategory) => void
  selectedStockLevel: StockLevel
  onStockLevelChange: (level: StockLevel) => void
}

export function IngredientFilters({
  selectedCategory,
  onCategoryChange,
  selectedStockLevel,
  onStockLevelChange,
}: IngredientFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <Select
        label="Category"
        placeholder="All Categories"
        selectedKeys={new Set([selectedCategory])}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys as Set<string>)[0] as IngredientCategory
          onCategoryChange(selected || 'ALL')
        }}
        radius="lg"
        size="sm"
        className="w-48"
      >
        {INGREDIENT_CATEGORY_OPTIONS.map((option) => (
          <SelectItem key={option.key}>{option.label}</SelectItem>
        ))}
      </Select>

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
    </div>
  )
}
