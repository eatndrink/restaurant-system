"use client";

import type { EmployeeRow } from "@/lib/shared/types/report.types";

import { useCallback, useMemo } from "react";

import { formatNumber } from "./columns/report.utils";
import {
    EMPLOYEE_COLUMNS,
    renderEmployeeCell,
} from "./columns/employee.columns";

import { DataTable } from "@/components/ui/data-table";

interface EmployeeTableProps {
    data: EmployeeRow[];
}

export function EmployeeTable({ data }: EmployeeTableProps) {
    const totalOrders = data.reduce((s, e) => s + e.ordersCreated, 0);
    const totalRevenue = data.reduce((s, e) => s + e.totalRevenue, 0);

    const renderCell = useCallback(
        (item: EmployeeRow, columnKey: string) =>
            renderEmployeeCell(item, columnKey, { totalRevenue }),
        [totalRevenue],
    );

    const endContent = useMemo(
        () =>
            data.length > 0 ? (
                <div className="flex items-center justify-between pt-3 text-sm font-semibold border-t border-divider">
                    <span>Totals</span>
                    <div className="flex gap-6">
                        <span>Orders: {totalOrders}</span>
                        <span>Revenue: {formatNumber(totalRevenue)}</span>
                    </div>
                </div>
            ) : null,
        [data.length, totalOrders, totalRevenue],
    );

    return (
        <DataTable
            hoverable
            columns={EMPLOYEE_COLUMNS}
            data={data}
            renderCell={renderCell}
            title="Employee Attribution"
            description={`${data.length} staff`}
            emptyContent="No employee data for this period."
            enableSearch={false}
            enablePagination
            endContent={endContent}
        />
    );
}
