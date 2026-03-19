"use client";

import type { SessionRow } from "@/lib/shared/types/report.types";

import {
    SESSION_COLUMNS,
    renderSessionCell,
} from "./columns/session.columns";

import { DataTable } from "@/components/ui/data-table";

interface SessionSummaryTableProps {
    data: SessionRow[];
}

export function SessionSummaryTable({ data }: SessionSummaryTableProps) {
    return (
        <DataTable
            hoverable
            columns={SESSION_COLUMNS}
            data={data}
            renderCell={renderSessionCell}
            title="Session Summary"
            description={`${data.length} sessions`}
            emptyContent="No sessions in this period."
            enableSearch={false}
            enablePagination
        />
    );
}
