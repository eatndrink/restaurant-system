"use client"

import type { Category } from "@/lib/shared/types/product.types"

import { Tabs, Tab } from "@heroui/tabs"
import { Chip } from "@heroui/chip"
import { Kbd } from "@heroui/kbd"


interface CategoryTabsProps {
  categories: Category[]
  selectedCategory: string | null
  onCategoryChange: (categoryId: string | null) => void
  productCounts?: Record<string, number>
}

export function CategoryTabs({
  categories,
  selectedCategory,
  onCategoryChange,
  productCounts = {},
}: CategoryTabsProps) {
  const allCount = Object.values(productCounts).reduce((sum, count) => sum + count, 0)

  return (
    <Tabs
      selectedKey={selectedCategory || "all"}
      onSelectionChange={(key) => onCategoryChange(key === "all" ? null : key as string)}
      variant="solid"
      radius="lg"
      size="sm"
    >
      <Tab
        key="all"
        title={
          <div className="flex items-center gap-2">
            <span>All</span>
            {allCount > 0 && (
              <Chip size="sm" variant="flat" radius="full">
                {allCount}
              </Chip>
            )}
          </div>
        }
      />
      {categories.map((category) => (
        <Tab
          key={category.id}
          title={
            <div className="flex items-center gap-2">
              <span>{category.name}</span>
              {category.hotkey && <Kbd>{category.hotkey.toUpperCase()}</Kbd>}
            </div>
          }
        />
      ))}
    </Tabs>
  )
}
