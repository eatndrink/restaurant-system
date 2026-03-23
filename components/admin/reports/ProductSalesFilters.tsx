"use client";

import type { Selection } from "@heroui/table";

import { Select, SelectItem } from "@heroui/select";

interface ProductSalesFiltersProps {
  categoryOptions: string[];
  variantOptions: string[];
  selectedCategories: Set<string>;
  selectedVariants: Set<string>;
  onCategoriesChange: (categories: Set<string>) => void;
  onVariantsChange: (variants: Set<string>) => void;
}

export function ProductSalesFilters({
  categoryOptions,
  variantOptions,
  selectedCategories,
  selectedVariants,
  onCategoriesChange,
  onVariantsChange,
}: ProductSalesFiltersProps) {
  const handleCategoriesChange = (keys: Selection) => {
    if (keys === "all") {
      onCategoriesChange(new Set(categoryOptions));
      return;
    }
    onCategoriesChange(new Set(Array.from(keys) as string[]));
  };

  const handleVariantsChange = (keys: Selection) => {
    if (keys === "all") {
      onVariantsChange(new Set(variantOptions));
      return;
    }
    onVariantsChange(new Set(Array.from(keys) as string[]));
  };

  return (
    <div className="flex items-center gap-2">
      {categoryOptions.length > 0 && (
        <Select
          size="sm"
          radius="lg"
          variant="flat"
          selectionMode="multiple"
          placeholder="All Categories"
          className="w-48 min-w-48"
          selectedKeys={selectedCategories}
          onSelectionChange={handleCategoriesChange}
          aria-label="Filter by category"
        >
          {categoryOptions.map((name) => (
            <SelectItem key={name}>{name}</SelectItem>
          ))}
        </Select>
      )}
      {variantOptions.length > 0 && (
        <Select
          size="sm"
          radius="lg"
          variant="flat"
          selectionMode="multiple"
          placeholder="All Variants"
          className="w-44 min-w-44"
          selectedKeys={selectedVariants}
          onSelectionChange={handleVariantsChange}
          aria-label="Filter by variant"
        >
          {variantOptions.map((name) => (
            <SelectItem key={name}>{name}</SelectItem>
          ))}
        </Select>
      )}
    </div>
  );
}
