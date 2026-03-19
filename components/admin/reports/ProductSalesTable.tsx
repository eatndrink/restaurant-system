"use client";

import type { ProductSalesSection } from "@/lib/shared/types/report.types";

import { useMemo } from "react";

import { formatNumber } from "./columns/report.utils";
import {
    PRODUCT_SALES_COLUMNS,
    PRODUCT_SALES_COLUMNS_NO_COST,
    renderProductSalesCell,
} from "./columns/product-sales.columns";

import { DataTable } from "@/components/ui/data-table";

interface ProductSalesTableProps {
    data: ProductSalesSection;
}

export function ProductSalesTable({ data }: ProductSalesTableProps) {
    const hasCostData = data.totalCost != null;
    const columns = hasCostData
        ? PRODUCT_SALES_COLUMNS
        : PRODUCT_SALES_COLUMNS_NO_COST;

    const endContent = useMemo(
        () => (
            <div className="flex items-center justify-between pt-3 text-sm font-semibold border-t border-divider">
                <span>Totals</span>
                <div className="flex gap-6">
                    <span>Qty: {data.totalQuantity}</span>
                    <span>Revenue: {formatNumber(data.totalRevenue)}</span>
                    {hasCostData && data.totalCost != null && (
                        <span>Cost: {formatNumber(data.totalCost)}</span>
                    )}
                    {hasCostData && data.totalProfit != null && (
                        <span>Profit: {formatNumber(data.totalProfit)}</span>
                    )}
                </div>
            </div>
        ),
        [data, hasCostData],
    );

    return (
        <DataTable
            hoverable
            columns={columns}
            data={data.items}
            renderCell={renderProductSalesCell}
            title="Product Sales Breakdown"
            description={`${data.items.length} products`}
            emptyContent="No product sales in this period."
            enableSearch={false}
            enablePagination
            defaultRowsPerPage={15}
            endContent={endContent}
        />
    );
}
