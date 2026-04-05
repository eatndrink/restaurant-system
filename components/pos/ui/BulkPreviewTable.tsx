"use client"

import type { CSVHeader } from "@/lib/shared/utils/csv"
import type { ValidatedRow, RowValidationStatus } from "@/lib/shared/types"

import { useState, useCallback, useRef, useEffect } from "react"
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
} from "@heroui/table"
import { Input } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Chip } from "@heroui/chip"
import { Tooltip } from "@heroui/tooltip"
import { Pagination } from "@heroui/pagination"
import { WarningCircleIcon, ArrowRightIcon } from "@phosphor-icons/react"


const STATUS_CONFIG: Record<RowValidationStatus, { color: "success" | "warning" | "danger" | "primary"; label: string }> = {
    valid: { color: "success", label: "New" },
    updated: { color: "primary", label: "Update" },
    warning: { color: "warning", label: "Warning" },
    error: { color: "danger", label: "Error" },
}

const ROWS_PER_PAGE = 25

interface BulkPreviewTableProps {
    rows: ValidatedRow[]
    headers: CSVHeader[]
    onRowUpdate: (rowIndex: number, key: string, value: string | number | null) => void
    portalContainer?: HTMLElement | null
}

export function BulkPreviewTable({
    rows,
    headers,
    onRowUpdate,
    portalContainer,
}: BulkPreviewTableProps) {
    const [page, setPage] = useState(1)
    const [editingCell, setEditingCell] = useState<{ rowIndex: number; key: string } | null>(null)
    const isClickingCellRef = useRef(false)

    const visibleHeaders = headers.filter(h => h.key !== "productVariantId")
    const totalPages = Math.ceil(rows.length / ROWS_PER_PAGE)
    const paginatedRows = rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

    const saveCell = useCallback((rowIndex: number, key: string, value: string, header: CSVHeader) => {
        if (header.type === "number") {
            const num = value === "" ? null : Number(value)
            if (value !== "" && isNaN(num as number)) return
            onRowUpdate(rowIndex, key, num)
        } else {
            onRowUpdate(rowIndex, key, value)
        }
    }, [onRowUpdate])

    const handleCellClick = useCallback((rowIndex: number, header: CSVHeader) => {
        if (header.readOnly) return
        isClickingCellRef.current = true
        setEditingCell({ rowIndex, key: header.key })
        requestAnimationFrame(() => { isClickingCellRef.current = false })
    }, [])

    const handleCellBlur = useCallback((rowIndex: number, key: string, value: string, header: CSVHeader) => {
        saveCell(rowIndex, key, value, header)
        if (!isClickingCellRef.current) {
            setEditingCell(null)
        }
    }, [saveCell])

    const handleSelectCommit = useCallback((rowIndex: number, key: string, value: string, header: CSVHeader) => {
        saveCell(rowIndex, key, value, header)
        setEditingCell(null)
    }, [saveCell])

    const handleKeyDown = useCallback((e: React.KeyboardEvent, rowIndex: number, key: string, value: string, header: CSVHeader) => {
        if (e.key === "Enter") {
            saveCell(rowIndex, key, value, header)
            setEditingCell(null)
        } else if (e.key === "Escape") {
            setEditingCell(null)
        }
    }, [saveCell])

    const allColumns = [
        { key: "__row", label: "#", required: false, readOnly: true },
        { key: "__status", label: "Status", required: false, readOnly: true },
        ...visibleHeaders.map(h => ({ key: h.key, label: h.label, required: h.required, readOnly: h.readOnly })),
    ]

    return (
        <div className="space-y-3">
            <Table
                aria-label="Import preview"
                radius="lg"
                shadow="sm"
                isHeaderSticky
                classNames={{
                    wrapper: "max-h-[60vh] overflow-auto",
                    th: "text-xs",
                }}
            >
                <TableHeader columns={allColumns}>
                    {(column) => (
                        <TableColumn
                            key={column.key}
                            align={column.key === "__row" || column.key === "__status" ? "center" : "start"}
                            width={column.key === "__row" ? 50 : column.key === "__status" ? 80 : undefined}
                            minWidth={column.key !== "__row" && column.key !== "__status" ? 120 : undefined}
                        >
                            {column.key === "__row" || column.key === "__status" ? (
                                column.label
                            ) : (
                                <div className="flex items-center gap-1">
                                    {column.label}
                                    {column.required && <span className="text-xs text-danger">*</span>}
                                    {column.readOnly && <span className="text-xs text-default-400">(read-only)</span>}
                                </div>
                            )}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody items={paginatedRows}>
                    {(row) => (
                        <TableRow
                            key={row.rowIndex}
                            className={row.status === "error" ? "bg-danger-50/50" : row.status === "updated" ? "bg-primary-50/30" : ""}
                        >
                            {(columnKey) => {
                                const key = String(columnKey)
                                if (key === "__row") {
                                    return (
                                        <TableCell>
                                            <span className="text-xs text-default-400">{row.rowIndex}</span>
                                        </TableCell>
                                    )
                                }
                                if (key === "__status") {
                                    return (
                                        <TableCell>
                                            <Chip
                                                size="sm"
                                                variant="flat"
                                                color={STATUS_CONFIG[row.status].color}
                                            >
                                                {STATUS_CONFIG[row.status].label}
                                            </Chip>
                                        </TableCell>
                                    )
                                }
                                const h = visibleHeaders.find(header => header.key === key)!
                                return (
                                    <TableCell>
                                        <CellContent
                                            row={row}
                                            header={h}
                                            isEditing={editingCell?.rowIndex === row.rowIndex && editingCell?.key === h.key}
                                            onCellClick={() => handleCellClick(row.rowIndex, h)}
                                            onCellBlur={(value) => handleCellBlur(row.rowIndex, h.key, value, h)}
                                            onSelectCommit={(value) => handleSelectCommit(row.rowIndex, h.key, value, h)}
                                            onKeyDown={(e, value) => handleKeyDown(e, row.rowIndex, h.key, value, h)}
                                            portalContainer={portalContainer}
                                        />
                                    </TableCell>
                                )
                            }}
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            {totalPages > 1 && (
                <div className="flex justify-center">
                    <Pagination
                        total={totalPages}
                        page={page}
                        onChange={setPage}
                        size="sm"
                        radius="lg"
                        showControls
                    />
                </div>
            )}
        </div>
    )
}

function CellContent({
    row,
    header,
    isEditing,
    onCellClick,
    onCellBlur,
    onSelectCommit,
    onKeyDown,
    portalContainer,
}: {
    row: ValidatedRow
    header: CSVHeader
    isEditing: boolean
    onCellClick: () => void
    onCellBlur: (value: string) => void
    onSelectCommit: (value: string) => void
    onKeyDown: (e: React.KeyboardEvent, value: string) => void
    portalContainer?: HTMLElement | null
}) {
    const data = row.data as Record<string, unknown>
    const value = data[header.key]
    const error = row.errors[header.key]
    const diff = row.diff?.[header.key]
    const displayValue = value === null || value === undefined ? "" : String(value)

    if (isEditing && !header.readOnly) {
        if (header.options) {
            return (
                <Select
                    aria-label={header.label}
                    size="sm"
                    radius="lg"
                    selectedKeys={displayValue ? new Set([displayValue]) : new Set()}
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as string
                        onSelectCommit(selected ?? "")
                    }}
                    {...(portalContainer && { popoverProps: { portalContainer } })}
                >
                    {header.options.map(opt => (
                        <SelectItem key={opt}>{opt}</SelectItem>
                    ))}
                </Select>
            )
        }

        return (
            <AutoFocusInput
                size="sm"
                radius="lg"
                type={header.type === "number" ? "number" : "text"}
                defaultValue={displayValue}
                onBlur={(e) => onCellBlur(e.target.value)}
                onKeyDown={(e) => onKeyDown(e, (e.target as HTMLInputElement).value)}
                classNames={{ inputWrapper: "min-w-[80px]" }}
            />
        )
    }

    return (
        <div
            className={`flex items-center gap-1 min-h-[28px] ${header.readOnly ? "text-default-400" : "cursor-pointer hover:bg-default-100 rounded-lg px-1 -mx-1"}`}
            onMouseDown={header.readOnly ? undefined : onCellClick}
        >
            <div className="flex-1 truncate">
                {diff ? (
                    <span className="flex items-center gap-1 text-sm">
                        <span className="line-through text-default-400">{String(diff.old)}</span>
                        <ArrowRightIcon size={10} className="text-default-400 shrink-0" />
                        <span className="font-medium text-primary">{String(diff.new)}</span>
                    </span>
                ) : (
                    <span className="text-sm">{displayValue || <span className="text-default-300">—</span>}</span>
                )}
            </div>

            {error && (
                <Tooltip content={error} color="danger" size="sm">
                    <WarningCircleIcon size={16} className="text-danger shrink-0" />
                </Tooltip>
            )}
        </div>
    )
}

function AutoFocusInput(props: React.ComponentProps<typeof Input>) {
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    return <Input ref={inputRef} {...props} />
}
