"use client";

import type { Column } from "@/components/ui/data-table";
import type { EmployeeRow } from "@/lib/shared/types/report.types";

import React from "react";

import { formatNumber } from "./report.utils";

export const EMPLOYEE_COLUMNS: Column<EmployeeRow>[] = [
    {
        uid: "employeeName",
        name: "EMPLOYEE",
        sortable: true,
        sortType: "string",
    },
    {
        uid: "ordersCreated",
        name: "ORDERS",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "totalRevenue",
        name: "REVENUE",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "percentOfTotal",
        name: "% OF TOTAL",
        align: "end",
    },
];

interface EmployeeCellOptions {
    totalRevenue: number;
}

export function renderEmployeeCell(
    item: EmployeeRow,
    columnKey: string,
    options: EmployeeCellOptions,
): React.ReactNode {
    switch (columnKey) {
        case "employeeName":
            return <span className="font-medium">{item.employeeName}</span>;
        case "ordersCreated":
            return item.ordersCreated;
        case "totalRevenue":
            return (
                <span className="font-medium">{formatNumber(item.totalRevenue)}</span>
            );
        case "percentOfTotal":
            return options.totalRevenue > 0
                ? `${Math.round((item.totalRevenue / options.totalRevenue) * 100)}%`
                : "0%";
        default:
            return "—";
    }
}
