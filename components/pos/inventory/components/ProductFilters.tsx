"use client"

import type { Category } from "@/lib/shared/types/product.types"
import type { ProductAvailability } from "@/lib/shared/constants/inventory.constants"

import { Chip } from "@heroui/chip"
import { Select, SelectItem } from "@heroui/select"

import { PRODUCT_AVAILABILITY_LABELS } from "@/lib/shared/constants/inventory.constants"

interface ProductFiltersProps {
  selectedCategory: string
  onCategoryChange: (category: string) => void
  selectedAvailability: ProductAvailability
  onAvailabilityChange: (availability: ProductAvailability) => void
  categories: Category[]
}

const AVAILABILITY_FILTERS: ProductAvailability[] = ['ALL', 'AVAILABLE', 'UNAVAILABLE']

export function ProductFilters({
  selectedCategory,
  onCategoryChange,
  selectedAvailability,
  onAvailabilityChange,
  categories,
}: ProductFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        label="Category"
        placeholder="All Categories"
        selectedKeys={selectedCategory !== 'ALL' ? new Set([selectedCategory]) : new Set()}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys as Set<string>)[0]
          onCategoryChange(selected || 'ALL')
        }}
        radius="lg"
        size="sm"
        className="w-48"
      >
        {categories.map((category) => (
          <SelectItem key={category.id}>{category.name}</SelectItem>
        ))}
      </Select>

      <div className="flex gap-2">
        {AVAILABILITY_FILTERS.map((filter) => {
          const isSelected = selectedAvailability === filter
          return (
            <Chip
              key={filter}
              variant={isSelected ? "solid" : "flat"}
              color={isSelected ? "primary" : "default"}
              radius="lg"
              className="cursor-pointer px-3"
              onClick={() => onAvailabilityChange(filter)}
            >
              <span className="font-medium text-xs">
                {PRODUCT_AVAILABILITY_LABELS[filter]}
              </span>
            </Chip>
          )
        })}
      </div>
    </div>
  )
}
