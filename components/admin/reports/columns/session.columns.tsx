"use client";

import type { Column } from "@/components/ui/data-table";
import type { SessionRow } from "@/lib/shared/types/report.types";

import React from "react";
import { Chip } from "@heroui/chip";
import { WarningIcon } from "@phosphor-icons/react";

import { formatNumber } from "./report.utils";

function formatDuration(minutes: number | null): string {
    if (minutes == null) return "—";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
}

function formatTime(iso: string | null): string {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export const SESSION_COLUMNS: Column<SessionRow>[] = [
    { uid: "openedBy", name: "OPENED BY", sortable: true, sortType: "string" },
    { uid: "closedBy", name: "CLOSED BY" },
    { uid: "time", name: "TIME" },
    { uid: "durationMinutes", name: "DURATION", sortable: true, sortType: "number" },
    {
        uid: "openingCash",
        name: "OPENING CASH",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "expectedClosingCash",
        name: "EXPECTED CLOSE",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    {
        uid: "totalOrders",
        name: "ORDERS",
        sortable: true,
        sortType: "number",
        align: "end",
    },
    { uid: "status", name: "STATUS", align: "center" },
];

export function renderSessionCell(
    item: SessionRow,
    columnKey: string,
): React.ReactNode {
    switch (columnKey) {
        case "openedBy":
            return <span className="font-medium">{item.openedBy}</span>;
        case "closedBy":
            return item.closedBy ?? "—";
        case "time":
            return (
                <span className="text-sm">
                    {formatTime(item.openedAt)}
                    {item.closedAt ? ` – ${formatTime(item.closedAt)}` : ""}
                </span>
            );
        case "durationMinutes":
            return formatDuration(item.durationMinutes);
        case "openingCash":
            return formatNumber(item.openingCash);
        case "expectedClosingCash":
            return item.expectedClosingCash != null
                ? formatNumber(item.expectedClosingCash)
                : "—";
        case "totalOrders":
            return item.totalOrders;
        case "status":
            if (
                item.cashDiscrepancy != null &&
                item.cashDiscrepancy !== 0
            ) {
                return (
                    <Chip
                        size="sm"
                        variant="flat"
                        color="danger"
                        startContent={<WarningIcon size={14} />}
                    >
                        {formatNumber(item.cashDiscrepancy)}
                    </Chip>
                );
            }
            if (item.closedBy) {
                return (
                    <Chip size="sm" variant="flat" color="success">
                        OK
                    </Chip>
                );
            }
            return (
                <Chip size="sm" variant="flat" color="warning">
                    Open
                </Chip>
            );
        default:
            return "—";
    }
}
