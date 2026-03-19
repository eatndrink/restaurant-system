"use client";

import type { CancelledOrdersSection } from "@/lib/shared/types/report.types";

import { useMemo } from "react";

import { formatNumber } from "./columns/report.utils";
import {
    CANCELLED_ORDERS_COLUMNS,
    renderCancelledOrderCell,
} from "./columns/cancelled-orders.columns";

import { DataTable } from "@/components/ui/data-table";

interface CancelledOrdersTableProps {
    data: CancelledOrdersSection;
}

export function CancelledOrdersTable({ data }: CancelledOrdersTableProps) {
    const endContent = useMemo(
        () =>
            data.orders.length > 0 ? (
                <div className="flex items-center justify-end pt-3 text-sm font-semibold border-t border-divider text-danger">
                    {data.totalCount} cancelled — Total: {formatNumber(data.totalValue)}
                </div>
            ) : null,
        [data.totalCount, data.totalValue, data.orders.length],
    );

    return (
        <DataTable
            hoverable
            columns={CANCELLED_ORDERS_COLUMNS}
            data={data.orders}
            renderCell={renderCancelledOrderCell}
            title="Cancelled Orders"
            description={`${data.totalCount} cancelled`}
            emptyContent="No cancelled orders in this period."
            enableSearch={false}
            enablePagination
            endContent={endContent}
        />
    );
}
