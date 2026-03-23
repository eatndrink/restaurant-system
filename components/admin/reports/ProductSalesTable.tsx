"use client";

import type { ProductSalesSection } from "@/lib/shared/types/report.types";

import { useMemo } from "react";

import { formatNumber } from "./columns/report.utils";
import {
    PRODUCT_SALES_COLUMNS,
    PRODUCT_SALES_COLUMNS_NO_COST,
    renderProductSalesCell,
} from "./columns/product-sales.columns";
import { ProductSalesFilters } from "./ProductSalesFilters";

import { DataTable } from "@/components/ui/data-table";
import { useProductSalesFilters } from "@/lib/client/hooks/reports";

interface ProductSalesTableProps {
    data: ProductSalesSection;
}

export function ProductSalesTable({ data }: ProductSalesTableProps) {
    const {
        selectedCategories,
        setSelectedCategories,
        selectedVariants,
        setSelectedVariants,
        categoryOptions,
        variantOptions,
        filteredData,
        hasActiveFilters,
    } = useProductSalesFilters(data);

    const hasCostData = filteredData.totalCost != null;
    const columns = hasCostData
        ? PRODUCT_SALES_COLUMNS
        : PRODUCT_SALES_COLUMNS_NO_COST;

    const description = hasActiveFilters
        ? `${filteredData.items.length} of ${data.items.length} products (filtered)`
        : `${data.items.length} products`;

    const showFilters = categoryOptions.length > 0 || variantOptions.length > 0;

    const topContent = useMemo(
        () => (
            <div className="flex flex-col gap-4 w-full">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Product Sales Breakdown</h2>
                        <p className="text-sm text-default-500">{description}</p>
                    </div>
                    {showFilters && (
                        <ProductSalesFilters
                            categoryOptions={categoryOptions}
                            variantOptions={variantOptions}
                            selectedCategories={selectedCategories}
                            selectedVariants={selectedVariants}
                            onCategoriesChange={setSelectedCategories}
                            onVariantsChange={setSelectedVariants}
                        />
                    )}
                </div>
            </div>
        ),
        [
            description,
            showFilters,
            categoryOptions,
            variantOptions,
            selectedCategories,
            selectedVariants,
            setSelectedCategories,
            setSelectedVariants,
        ],
    );

    const endContent = useMemo(
        () => (
            <div className="flex items-center justify-between pt-3 text-sm font-semibold border-t border-divider">
                <span>Totals</span>
                <div className="flex gap-6">
                    <span>Qty: {filteredData.totalQuantity}</span>
                    <span>Revenue: {formatNumber(filteredData.totalRevenue)}</span>
                    {hasCostData && filteredData.totalCost != null && (
                        <span>Cost: {formatNumber(filteredData.totalCost)}</span>
                    )}
                    {hasCostData && filteredData.totalProfit != null && (
                        <span>Profit: {formatNumber(filteredData.totalProfit)}</span>
                    )}
                </div>
            </div>
        ),
        [filteredData, hasCostData],
    );

    return (
        <DataTable
            hoverable
            columns={columns}
            data={filteredData.items}
            renderCell={renderProductSalesCell}
            topContent={topContent}
            emptyContent="No product sales in this period."
            enableSearch={false}
            enablePagination
            defaultRowsPerPage={15}
            endContent={endContent}
        />
    );
}
