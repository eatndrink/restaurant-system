"use client"

import type { ExpenseCategory } from "@/lib/shared/types"

import { Select, SelectItem } from "@heroui/select"

import { PAYMENT_METHOD_OPTIONS } from "@/lib/shared/constants/expense.constants"

interface ExpenseFiltersProps {
    categories: ExpenseCategory[]
    selectedCategory: string
    onCategoryChange: (value: string) => void
    selectedPaymentMethod: string
    onPaymentMethodChange: (value: string) => void
}

export function ExpenseFilters({
    categories,
    selectedCategory,
    onCategoryChange,
    selectedPaymentMethod,
    onPaymentMethodChange,
}: ExpenseFiltersProps) {
    const activeCategories = categories.filter((c) => c.isActive)

    return (
        <div className="flex gap-3">
            <Select
                label="Category"
                size="sm"
                radius="lg"
                className="w-48"
                selectedKeys={new Set([selectedCategory])}
                onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string
                    onCategoryChange(selected || 'ALL')
                }}
            >
                {[
                    <SelectItem key="ALL">All Categories</SelectItem>,
                    ...activeCategories.map((cat) => (
                        <SelectItem key={cat.id}>{cat.name}</SelectItem>
                    )),
                ]}
            </Select>

            <Select
                label="Payment Method"
                size="sm"
                radius="lg"
                className="w-48"
                selectedKeys={new Set([selectedPaymentMethod])}
                onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string
                    onPaymentMethodChange(selected || 'ALL')
                }}
            >
                {[
                    <SelectItem key="ALL">All Methods</SelectItem>,
                    ...PAYMENT_METHOD_OPTIONS.map((opt) => (
                        <SelectItem key={opt.key}>{opt.label}</SelectItem>
                    )),
                ]}
            </Select>
        </div>
    )
}
