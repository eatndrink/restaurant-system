"use client"

import type { Table, TableStatus } from "@/lib/shared/types/table.types"

import { useMemo } from "react"
import { Chip } from "@heroui/chip"


interface TableFiltersProps {
    selectedStatus: TableStatus | "ALL"
    onStatusChange: (status: TableStatus | "ALL") => void
    tables: Table[]
}

export function TableFilters({ selectedStatus, onStatusChange, tables }: TableFiltersProps) {
    const counts = useMemo(() => {
        const acc = {
            ALL: tables.length,
            AVAILABLE: 0,
            OCCUPIED: 0,
            RESERVED: 0,
            CLEANING: 0,
            OUT_OF_ORDER: 0
        }

        tables.forEach(table => {
            if (acc[table.status] !== undefined) {
                acc[table.status]++
            }
        })

        return acc
    }, [tables])

    const filters: Array<{ key: TableStatus | "ALL"; label: string }> = [
        { key: "ALL", label: "All Tables" },
        { key: "AVAILABLE", label: "Available" },
        { key: "OCCUPIED", label: "Occupied" },
        { key: "RESERVED", label: "Reserved" },
        { key: "CLEANING", label: "Cleaning" },
        { key: "OUT_OF_ORDER", label: "Out of Order" }
    ]

    return (
        <div className="flex flex-wrap gap-2 mb-6">
            {filters.map((filter) => {
                const isSelected = selectedStatus === filter.key
                const count = counts[filter.key]

                if (count === 0 && filter.key !== "ALL" && filter.key !== "AVAILABLE") return null

                return (
                    <Chip
                        key={filter.key}
                        variant={isSelected ? "solid" : "flat"}
                        color={isSelected ? "primary" : "default"}
                        radius="lg"
                        className="cursor-pointer px-4"
                        onClick={() => onStatusChange(filter.key)}
                    >
                        <span className="font-medium">
                            {filter.label} <span className="ml-1">{count}</span>
                        </span>
                    </Chip>
                )
            })}
        </div>
    )
}
