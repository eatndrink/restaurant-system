"use client"

import type { Expense } from "@/lib/shared/types"

import { Card, CardBody } from "@heroui/card"
import { Chip } from "@heroui/chip"

import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_COLORS } from "@/lib/shared/constants/expense.constants"

interface ExpenseCardProps {
    expense: Expense
    onClick: (expense: Expense) => void
}

export function ExpenseCard({ expense, onClick }: ExpenseCardProps) {
    const formatCurrency = (amount: number) =>
        `₨ ${amount.toLocaleString('en-PK')}`

    return (
        <Card
            isPressable
            onPress={() => onClick(expense)}
            radius="lg"
            shadow="sm"
            className="border border-default-200"
        >
            <CardBody className="flex flex-row items-center justify-between gap-3 py-3 px-4">
                <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="font-semibold text-sm truncate">{expense.categoryName}</p>
                    {expense.description && (
                        <p className="text-xs text-default-400 truncate">{expense.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                        <Chip
                            size="sm"
                            variant="flat"
                            color={PAYMENT_METHOD_COLORS[expense.paymentMethod] || 'default'}
                        >
                            {PAYMENT_METHOD_LABELS[expense.paymentMethod] || expense.paymentMethod}
                        </Chip>
                        <span className="text-xs text-default-400">
                            {new Date(expense.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </span>
                    </div>
                </div>

                <p className="text-lg font-bold text-danger whitespace-nowrap">
                    {formatCurrency(expense.amount)}
                </p>
            </CardBody>
        </Card>
    )
}
