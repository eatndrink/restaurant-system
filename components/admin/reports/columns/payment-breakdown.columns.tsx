"use client";

import type { Column } from "@/components/ui/data-table";
import type { PaymentMethodRow } from "@/lib/shared/types/report.types";

import React from "react";
import { Chip } from "@heroui/chip";

import { formatNumber } from "./report.utils";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
    CASH: "Cash",
    CARD: "Card",
    BANK_TRANSFER: "Bank Transfer",
    DIGITAL_WALLET: "Digital Wallet",
};

const PAYMENT_METHOD_COLORS: Record<
    string,
    "success" | "primary" | "secondary" | "warning"
> = {
    CASH: "success",
    CARD: "primary",
    BANK_TRANSFER: "secondary",
    DIGITAL_WALLET: "warning",
};

export const PAYMENT_BREAKDOWN_COLUMNS: Column<PaymentMethodRow>[] = [
    { uid: "method", name: "PAYMENT METHOD", sortable: true, sortType: "string" },
    {
        uid: "count",
        name: "ORDERS",
        sortable: true,
        sortType: "number",
        align: "center",
    },
    {
        uid: "total",
        name: "TOTAL",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "percentage",
        name: "% OF REVENUE",
        sortable: true,
        sortType: "number",
        align: "end",
    },
];

export function renderPaymentBreakdownCell(
    item: PaymentMethodRow,
    columnKey: string,
): React.ReactNode {
    switch (columnKey) {
        case "method":
            return (
                <Chip
                    size="sm"
                    variant="flat"
                    color={PAYMENT_METHOD_COLORS[item.method] ?? "default"}
                >
                    {PAYMENT_METHOD_LABELS[item.method] ?? item.method}
                </Chip>
            );
        case "count":
            return item.count;
        case "total":
            return <span className="font-medium">{formatNumber(item.total)}</span>;
        case "percentage":
            return `${item.percentage.toFixed(1)}%`;
        default:
            return "—";
    }
}
