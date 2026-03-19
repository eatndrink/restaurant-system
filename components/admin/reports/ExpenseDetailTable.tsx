"use client";

import type { ExpenseSection } from "@/lib/shared/types/report.types";

import { useMemo } from "react";

import { formatNumber } from "./columns/report.utils";
import {
    EXPENSE_COLUMNS,
    renderExpenseReportCell,
} from "./columns/expense.columns";

import { DataTable } from "@/components/ui/data-table";

interface ExpenseDetailTableProps {
    data: ExpenseSection;
}

export function ExpenseDetailTable({ data }: ExpenseDetailTableProps) {
    const endContent = useMemo(
        () => (
            <div className="space-y-4">
                {data.categoryTotals.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-default-600">
                            By Category
                        </h4>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                            {data.categoryTotals.map((cat) => (
                                <div
                                    key={cat.categoryName}
                                    className="flex items-center justify-between p-2 rounded-lg bg-default-100"
                                >
                                    <span className="text-sm">{cat.categoryName}</span>
                                    <span className="text-sm font-semibold">
                                        {formatNumber(cat.total)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <div className="flex items-center justify-end pt-3 text-sm font-semibold border-t border-divider">
                    Grand Total: {formatNumber(data.grandTotal)}
                </div>
            </div>
        ),
        [data.categoryTotals, data.grandTotal],
    );

    return (
        <DataTable
            hoverable
            columns={EXPENSE_COLUMNS}
            data={data.items}
            renderCell={renderExpenseReportCell}
            title="Expense Detail"
            description={`${data.items.length} entries`}
            emptyContent="No expenses recorded in this period."
            enableSearch={false}
            enablePagination
            defaultRowsPerPage={15}
            endContent={endContent}
        />
    );
}
