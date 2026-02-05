"use client"

import type { Table } from "@/lib/shared/types/table.types"

import { Card, CardBody, CardFooter } from "@heroui/card"
import { Chip } from "@heroui/chip"
import { Users } from "@phosphor-icons/react"

import { TABLE_STATUS_COLORS, TABLE_STATUS_LABELS } from "@/lib/shared/constants/table.constants"

interface TableCardProps {
    table: Table
    onClick: (table: Table) => void
}

export function TableCard({ table, onClick }: TableCardProps) {
    return (
        <Card
            isPressable
            onPress={() => onClick(table)}
            className="h-full border-none shadow-sm hover:shadow-md transition-shadow"
            radius="lg"
        >
            <CardBody className="flex flex-col items-center justify-center py-8 gap-3">
                <h3 className="text-3xl font-bold text-default-900">{table.number}</h3>
                {table.name && (
                    <p className="text-small text-default-500 font-medium">{table.name}</p>
                )}
                <div className="flex items-center gap-1.5 text-default-400">
                    <Users size={16} weight="fill" />
                    <span className="text-small font-medium">{table.capacity} Seats</span>
                </div>
            </CardBody>
            <CardFooter className="justify-center border-t border-default-100 bg-default-50/50 p-3">
                <Chip
                    color={TABLE_STATUS_COLORS[table.status]}
                    variant="flat"
                    size="sm"
                    classNames={{
                        base: "font-semibold px-2",
                        content: "text-xs"
                    }}
                >
                    {TABLE_STATUS_LABELS[table.status]}
                </Chip>
            </CardFooter>
        </Card>
    )
}
