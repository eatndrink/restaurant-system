"use client";

import type { Column } from "@/components/ui/data-table";
import type { ProductSalesRow } from "@/lib/shared/types/report.types";

import React from "react";
import { Chip } from "@heroui/chip";

import { formatNumber } from "./report.utils";

export const PRODUCT_SALES_COLUMNS: Column<ProductSalesRow>[] = [
    { uid: "productName", name: "PRODUCT", sortable: true, sortType: "string" },
    {
        uid: "quantity",
        name: "QTY",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "revenue",
        name: "REVENUE",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "costTotal",
        name: "COST",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "profit",
        name: "PROFIT",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "marginPercent",
        name: "MARGIN",
        sortable: true,
        sortType: "number",
        align: "end",
    },
];

export const PRODUCT_SALES_COLUMNS_NO_COST = PRODUCT_SALES_COLUMNS.filter(
    (c) => !["costTotal", "profit", "marginPercent"].includes(c.uid),
);

export function renderProductSalesCell(
    item: ProductSalesRow,
    columnKey: string,
): React.ReactNode {
    switch (columnKey) {
        case "productName":
            return (
                <div>
                    <span className="font-medium">{item.productName}</span>
                    {item.variantName &&
                        item.variantName !== "Default" && (
                            <span className="ml-1 text-sm text-default-500">
                                — {item.variantName}
                            </span>
                        )}
                </div>
            );
        case "quantity":
            return item.quantity;
        case "revenue":
            return <span className="font-medium">{formatNumber(item.revenue)}</span>;
        case "costTotal":
            return item.costTotal != null ? formatNumber(item.costTotal) : "—";
        case "profit":
            return item.profit != null ? (
                <span className="font-medium">{formatNumber(item.profit)}</span>
            ) : (
                "—"
            );
        case "marginPercent":
            return item.marginPercent != null ? (
                <Chip
                    size="sm"
                    variant="flat"
                    color={item.marginPercent >= 0 ? "success" : "danger"}
                >
                    {item.marginPercent}%
                </Chip>
            ) : (
                "—"
            );
        default:
            return "—";
    }
}
