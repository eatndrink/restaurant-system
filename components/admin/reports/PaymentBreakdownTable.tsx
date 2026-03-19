"use client";

import type { PaymentMethodRow } from "@/lib/shared/types/report.types";

import { useMemo } from "react";

import { formatNumber } from "./columns/report.utils";
import {
    PAYMENT_BREAKDOWN_COLUMNS,
    renderPaymentBreakdownCell,
} from "./columns/payment-breakdown.columns";

import { DataTable } from "@/components/ui/data-table";

interface PaymentBreakdownTableProps {
    data: PaymentMethodRow[];
}

export function PaymentBreakdownTable({ data }: PaymentBreakdownTableProps) {
    const grandTotal = data.reduce((sum, r) => sum + r.total, 0);

    const endContent = useMemo(
        () =>
            data.length > 0 ? (
                <div className="flex items-center justify-between pt-3 text-sm font-semibold border-t border-divider">
                    <span>Total</span>
                    <span>{formatNumber(grandTotal)}</span>
                </div>
            ) : null,
        [data.length, grandTotal],
    );

    return (
        <DataTable
            hoverable
            columns={PAYMENT_BREAKDOWN_COLUMNS}
            data={data}
            renderCell={renderPaymentBreakdownCell}
            title="Payment Breakdown"
            emptyContent="No payment data available."
            enableSearch={false}
            enablePagination={false}
            endContent={endContent}
        />
    );
}
