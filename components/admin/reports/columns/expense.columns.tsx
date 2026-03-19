"use client";

import type { Column } from "@/components/ui/data-table";
import type { ExpenseRow } from "@/lib/shared/types/report.types";

import React from "react";
import { Chip } from "@heroui/chip";

import { formatNumber } from "./report.utils";

const PAYMENT_LABELS: Record<string, string> = {
    CASH: "Cash",
    CARD: "Card",
    BANK_TRANSFER: "Bank Transfer",
    DIGITAL_WALLET: "Digital Wallet",
};

export const EXPENSE_COLUMNS: Column<ExpenseRow>[] = [
    {
        uid: "description",
        name: "DESCRIPTION",
        sortable: true,
        sortType: "string",
    },
    { uid: "categoryName", name: "CATEGORY", sortable: true, sortType: "string" },
    {
        uid: "amount",
        name: "AMOUNT",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    { uid: "paymentMethod", name: "METHOD" },
    { uid: "recordedBy", name: "RECORDED BY", sortable: true, sortType: "string" },
    { uid: "date", name: "DATE", sortable: true, sortType: "date" },
];

export function renderExpenseReportCell(
    item: ExpenseRow,
    columnKey: string,
): React.ReactNode {
    switch (columnKey) {
        case "description":
            return item.description || "—";
        case "categoryName":
            return (
                <Chip size="sm" variant="flat">
                    {item.categoryName}
                </Chip>
            );
        case "amount":
            return <span className="font-medium">{formatNumber(item.amount)}</span>;
        case "paymentMethod":
            return PAYMENT_LABELS[item.paymentMethod] ?? item.paymentMethod;
        case "recordedBy":
            return item.recordedBy;
        case "date":
            return <span className="text-default-500">{item.date}</span>;
        default:
            return "—";
    }
}
