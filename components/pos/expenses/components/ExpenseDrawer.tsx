"use client"

import type { Expense, ExpenseCategory, CreateExpenseRequest, UpdateExpenseRequest } from "@/lib/shared/types"

import { useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

import { ExpenseForm } from "./ExpenseForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { EXPENSE_PERMISSIONS } from "@/lib/shared/utils/permissions"
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_COLORS } from "@/lib/shared/constants/expense.constants"

type DrawerMode = 'view' | 'edit' | 'create'

interface ExpenseDrawerProps {
    mode: DrawerMode
    expense: Expense | null
    categories: ExpenseCategory[]
    isOpen: boolean
    onOpenChange: () => void
    onEdit?: (expense: Expense) => void
    onCreate?: (data: CreateExpenseRequest) => Promise<void>
    onUpdate?: (id: string, data: UpdateExpenseRequest) => Promise<void>
    onDelete?: (id: string) => Promise<void>
    isLoading?: boolean
}

export function ExpenseDrawer({
    mode,
    expense,
    categories,
    isOpen,
    onOpenChange,
    onEdit,
    onCreate,
    onUpdate,
    onDelete,
    isLoading,
}: ExpenseDrawerProps) {
    const bodyRef = useRef<HTMLDivElement>(null)

    const handleSubmit = async (
        data: CreateExpenseRequest | UpdateExpenseRequest,
        onClose: () => void
    ) => {
        try {
            if (mode === 'create') {
                await onCreate?.(data as CreateExpenseRequest)
            } else if (mode === 'edit' && expense) {
                await onUpdate?.(expense.id, data as UpdateExpenseRequest)
            }
            onClose()
        } catch {
            // Error handled by mutation
        }
    }

    const handleDelete = async (onClose: () => void) => {
        if (!expense) return
        if (confirm('Are you sure you want to delete this expense?')) {
            try {
                await onDelete?.(expense.id)
                onClose()
            } catch {
                // Error handled by mutation
            }
        }
    }

    const getTitle = () => {
        if (mode === 'view') return 'Expense Details'
        if (mode === 'edit') return 'Edit Expense'
        return 'Log Expense'
    }

    const formatCurrency = (amount: number) =>
        `₨ ${amount.toLocaleString('en-PK')}`

    return (
        <Drawer isOpen={isOpen} onOpenChange={onOpenChange} size="md" placement="right">
            <DrawerContent>
                {(onClose) => (
                    <>
                        <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
                            <h2 className="text-xl font-bold">{getTitle()}</h2>
                        </DrawerHeader>

                        <DrawerBody className="py-4">
                            <div ref={bodyRef}>
                                {mode === 'view' && expense && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-default-500">Category</p>
                                                <p className="text-lg font-bold">{expense.categoryName}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-default-500">Amount</p>
                                                <p className="text-lg font-bold text-danger">
                                                    {formatCurrency(expense.amount)}
                                                </p>
                                            </div>
                                        </div>

                                        <Divider />

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-default-500">Payment Method</p>
                                                <Chip
                                                    size="sm"
                                                    variant="flat"
                                                    color={PAYMENT_METHOD_COLORS[expense.paymentMethod] || 'default'}
                                                >
                                                    {PAYMENT_METHOD_LABELS[expense.paymentMethod] || expense.paymentMethod}
                                                </Chip>
                                            </div>
                                            <div>
                                                <p className="text-xs text-default-500">Date</p>
                                                <p className="font-medium">{expense.date}</p>
                                            </div>
                                        </div>

                                        {expense.description && (
                                            <>
                                                <Divider />
                                                <div>
                                                    <p className="text-xs text-default-500">Description</p>
                                                    <p className="text-sm">{expense.description}</p>
                                                </div>
                                            </>
                                        )}

                                        <Divider />

                                        <div>
                                            <p className="text-xs text-default-500">Logged by</p>
                                            <p className="text-sm font-medium">{expense.createdByName}</p>
                                            <p className="text-xs text-default-400">
                                                {new Date(expense.createdAt).toLocaleString()}
                                            </p>
                                        </div>

                                        <Divider />

                                        <PermissionGate permission={EXPENSE_PERMISSIONS.UPDATE}>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="flat"
                                                    color="primary"
                                                    radius="lg"
                                                    className="flex-1"
                                                    startContent={<PencilSimpleIcon size={16} />}
                                                    onPress={() => onEdit?.(expense)}
                                                >
                                                    Edit
                                                </Button>
                                                <PermissionGate permission={EXPENSE_PERMISSIONS.DELETE}>
                                                    <Button
                                                        variant="flat"
                                                        color="danger"
                                                        radius="lg"
                                                        startContent={<TrashIcon size={16} />}
                                                        isLoading={isLoading}
                                                        onPress={() => handleDelete(onClose)}
                                                    >
                                                        Delete
                                                    </Button>
                                                </PermissionGate>
                                            </div>
                                        </PermissionGate>
                                    </div>
                                )}

                                {(mode === 'create' || mode === 'edit') && (
                                    <ExpenseForm
                                        initialData={mode === 'edit' ? expense ?? undefined : undefined}
                                        categories={categories}
                                        onSubmit={(data) => handleSubmit(data, onClose)}
                                        isLoading={isLoading}
                                        portalContainer={bodyRef.current}
                                    />
                                )}
                            </div>
                        </DrawerBody>
                    </>
                )}
            </DrawerContent>
        </Drawer>
    )
}
