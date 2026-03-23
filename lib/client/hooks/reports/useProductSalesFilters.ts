"use client";

import type { ProductSalesSection } from "@/lib/shared/types/report.types";

import { useState, useMemo } from "react";

export function useProductSalesFilters(data: ProductSalesSection | undefined) {
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set(),
  );
  const [selectedVariants, setSelectedVariants] = useState<Set<string>>(
    new Set(),
  );

  const categoryOptions = useMemo(() => {
    if (!data?.items) return [];
    const names = new Set<string>();
    for (const item of data.items) {
      if (item.categoryName) names.add(item.categoryName);
    }
    return Array.from(names).sort();
  }, [data?.items]);

  const variantOptions = useMemo(() => {
    if (!data?.items) return [];
    const names = new Set<string>();
    for (const item of data.items) {
      if (item.variantName && item.variantName !== "Default") {
        names.add(item.variantName);
      }
    }
    return Array.from(names).sort();
  }, [data?.items]);

  const filteredData = useMemo(() => {
    let items = data?.items ?? [];

    if (selectedCategories.size > 0) {
      items = items.filter(
        (i) => i.categoryName && selectedCategories.has(i.categoryName),
      );
    }
    if (selectedVariants.size > 0) {
      items = items.filter(
        (i) => i.variantName && selectedVariants.has(i.variantName),
      );
    }

    const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);
    const totalRevenue = items.reduce((s, i) => s + i.revenue, 0);
    const hasCost = items.some((i) => i.costTotal != null);
    const totalCost = hasCost
      ? items.reduce((s, i) => s + (i.costTotal ?? 0), 0)
      : null;
    const totalProfit = totalCost != null ? totalRevenue - totalCost : null;

    return { items, totalQuantity, totalRevenue, totalCost, totalProfit };
  }, [data, selectedCategories, selectedVariants]);

  const hasActiveFilters =
    selectedCategories.size > 0 || selectedVariants.size > 0;

  return {
    selectedCategories,
    setSelectedCategories,
    selectedVariants,
    setSelectedVariants,
    categoryOptions,
    variantOptions,
    filteredData,
    hasActiveFilters,
  };
}
