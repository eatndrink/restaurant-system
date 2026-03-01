"use client"

import type { Expense } from "@/lib/shared/types"

import React from "react"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { EyeIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_COLORS } from "@/lib/shared/constants/expense.constants"

interface RenderExpenseCellOptions {
    onView?: (expense: Expense) => void
    onEdit?: (expense: Expense) => void
    onDelete?: (expense: Expense) => void
    canEdit?: boolean
    canDelete?: boolean
}

export const renderExpenseCell = (
    expense: Expense,
    columnKey: string,
    options: RenderExpenseCellOptions = {},
): React.ReactNode => {
    switch (columnKey) {
        case "categoryName":
            return <span className="font-medium">{expense.categoryName}</span>

        case "amount":
            return (
                <span className="font-semibold text-danger">
                    ₨ {expense.amount.toLocaleString('en-PK')}
                </span>
            )

        case "paymentMethod":
            return (
                <Chip
                    size="sm"
                    variant="flat"
                    color={PAYMENT_METHOD_COLORS[expense.paymentMethod] || 'default'}
                >
                    {PAYMENT_METHOD_LABELS[expense.paymentMethod] || expense.paymentMethod}
                </Chip>
            )

        case "description":
            return expense.description ? (
                <span className="text-sm text-default-600 line-clamp-1">{expense.description}</span>
            ) : (
                <span className="text-default-300">—</span>
            )

        case "createdByName":
            return <span className="text-sm">{expense.createdByName}</span>

        case "createdAt":
            return (
                <span className="text-sm text-default-500">
                    {new Date(expense.createdAt).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                    })}
                </span>
            )

        case "actions":
            return (
                <div className="flex items-center gap-1 justify-end">
                    <Button
                        isIconOnly
                        variant="light"
                        size="sm"
                        onPress={() => options.onView?.(expense)}
                    >
                        <EyeIcon size={16} />
                    </Button>
                    {options.canEdit && (
                        <Button
                            isIconOnly
                            variant="light"
                            size="sm"
                            onPress={() => options.onEdit?.(expense)}
                        >
                            <PencilSimpleIcon size={16} />
                        </Button>
                    )}
                    {options.canDelete && (
                        <Button
                            isIconOnly
                            variant="light"
                            size="sm"
                            color="danger"
                            onPress={() => options.onDelete?.(expense)}
                        >
                            <TrashIcon size={16} />
                        </Button>
                    )}
                </div>
            )

        default:
            return "—"
    }
}
