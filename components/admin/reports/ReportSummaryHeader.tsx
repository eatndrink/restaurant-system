"use client";

import type {
    ReportSummary,
    PeriodComparison,
} from "@/lib/shared/types/report.types";

import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import {
    CurrencyDollarIcon,
    ShoppingCartIcon,
    ReceiptIcon,
    TrendUpIcon,
    TrendDownIcon,
    WarningIcon,
} from "@phosphor-icons/react";

function formatCurrency(value: number): string {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
}

function ChangeChip({ value }: { value: number }) {
    if (value === 0) return null;
    const isPositive = value > 0;
    return (
        <Chip
            size="sm"
            variant="flat"
            color={isPositive ? "success" : "danger"}
            startContent={
                isPositive ? <TrendUpIcon size={14} /> : <TrendDownIcon size={14} />
            }
        >
            {isPositive ? "+" : ""}
            {value}%
        </Chip>
    );
}

interface ReportSummaryHeaderProps {
    summary: ReportSummary;
    comparison: PeriodComparison | null;
}

export function ReportSummaryHeader({
    summary,
    comparison,
}: ReportSummaryHeaderProps) {
    const kpis = [
        {
            label: "Total Revenue",
            value: formatCurrency(summary.totalRevenue),
            icon: CurrencyDollarIcon,
            color: "text-success" as const,
            change: comparison?.revenueChange,
        },
        {
            label: "Total Orders",
            value: summary.totalOrders.toLocaleString(),
            icon: ShoppingCartIcon,
            color: "text-primary" as const,
            change: comparison?.ordersChange,
        },
        {
            label: "Total Expenses",
            value: formatCurrency(summary.totalExpenses),
            icon: ReceiptIcon,
            color: "text-warning" as const,
            change: comparison?.expensesChange,
        },
        {
            label: "Net P&L",
            value: formatCurrency(summary.netProfitLoss),
            icon: summary.netProfitLoss >= 0 ? TrendUpIcon : TrendDownIcon,
            color:
                summary.netProfitLoss >= 0
                    ? ("text-success" as const)
                    : ("text-danger" as const),
            change: comparison?.netChange,
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold">{summary.outletName}</h2>
                    <p className="text-sm text-default-500">{summary.periodLabel}</p>
                </div>
                {summary.hasCashDiscrepancy && (
                    <Chip color="danger" variant="flat" startContent={<WarningIcon size={16} />}>
                        Cash Discrepancy Detected
                    </Chip>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {kpis.map((kpi) => (
                    <Card key={kpi.label} shadow="sm" radius="lg">
                        <CardBody className="gap-1 p-4">
                            <div className="flex items-center gap-2">
                                <kpi.icon size={18} className={kpi.color} weight="duotone" />
                                <span className="text-xs text-default-500">{kpi.label}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xl font-bold">{kpi.value}</span>
                                {kpi.change != null && <ChangeChip value={kpi.change} />}
                            </div>
                        </CardBody>
                    </Card>
                ))}
            </div>
        </div>
    );
}
