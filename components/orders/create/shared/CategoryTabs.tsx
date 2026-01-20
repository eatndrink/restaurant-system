"use client"

import type { Category } from "@/lib/shared/types/product.types"

import { Tabs, Tab } from "@heroui/tabs"
import { Chip } from "@heroui/chip"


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
      classNames={{
        tabList: "gap-2 overflow-x-auto",
        cursor: "bg-primary",
        tab: "px-4 py-2",
      }}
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
              {category.productCount > 0 && (
                <Chip size="sm" variant="flat" radius="full">
                  {category.productCount}
                </Chip>
              )}
            </div>
          }
        />
      ))}
    </Tabs>
  )
}
