"use client"

import type { Expense, ExpenseCategory, CreateExpenseRequest, UpdateExpenseRequest } from "@/lib/shared/types"

import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { Input, Textarea } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Button } from "@heroui/button"

import { PAYMENT_METHOD_OPTIONS } from "@/lib/shared/constants/expense.constants"

interface ExpenseFormProps {
    initialData?: Expense
    categories: ExpenseCategory[]
    onSubmit: (data: CreateExpenseRequest | UpdateExpenseRequest) => Promise<void>
    isLoading?: boolean
    portalContainer?: HTMLElement | null
}

export function ExpenseForm({
    initialData,
    categories,
    onSubmit,
    isLoading,
    portalContainer,
}: ExpenseFormProps) {
    const isEditMode = !!initialData

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CreateExpenseRequest>({
        defaultValues: isEditMode
            ? {
                categoryId: initialData.categoryId,
                amount: initialData.amount,
                description: initialData.description ?? '',
                paymentMethod: initialData.paymentMethod as CreateExpenseRequest['paymentMethod'],
            }
            : {
                categoryId: '',
                amount: 0,
                description: '',
                paymentMethod: 'CASH',
            },
    })

    useEffect(() => {
        if (initialData) {
            reset({
                categoryId: initialData.categoryId,
                amount: initialData.amount,
                description: initialData.description ?? '',
                paymentMethod: initialData.paymentMethod as CreateExpenseRequest['paymentMethod'],
            })
        }
    }, [initialData, reset])

    const onSubmitForm = async (data: CreateExpenseRequest) => {
        await onSubmit(data)
    }

    const activeCategories = categories.filter((c) => c.isActive)

    return (
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
            <Controller
                name="categoryId"
                control={control}
                rules={{ required: 'Category is required' }}
                render={({ field }) => (
                    <Select
                        label="Category"
                        placeholder="Select category"
                        selectedKeys={field.value ? new Set([field.value]) : new Set()}
                        onSelectionChange={(keys) => {
                            const selected = Array.from(keys)[0] as string
                            field.onChange(selected)
                        }}
                        isInvalid={!!errors.categoryId}
                        errorMessage={errors.categoryId?.message}
                        radius="lg"
                        {...(portalContainer && { popoverProps: { portalContainer } })}
                    >
                        {activeCategories.map((cat) => (
                            <SelectItem key={cat.id}>{cat.name}</SelectItem>
                        ))}
                    </Select>
                )}
            />

            <Controller
                name="amount"
                control={control}
                rules={{
                    required: 'Amount is required',
                    min: { value: 1, message: 'Amount must be positive' },
                }}
                render={({ field }) => (
                    <Input
                        label="Amount (PKR)"
                        type="number"
                        placeholder="0"
                        value={field.value?.toString() || ''}
                        onValueChange={(val) => field.onChange(Number(val))}
                        isInvalid={!!errors.amount}
                        errorMessage={errors.amount?.message}
                        radius="lg"
                    />
                )}
            />

            <Controller
                name="paymentMethod"
                control={control}
                rules={{ required: 'Payment method is required' }}
                render={({ field }) => (
                    <Select
                        label="Payment Method"
                        selectedKeys={field.value ? new Set([field.value]) : new Set()}
                        onSelectionChange={(keys) => {
                            const selected = Array.from(keys)[0] as string
                            field.onChange(selected)
                        }}
                        isInvalid={!!errors.paymentMethod}
                        errorMessage={errors.paymentMethod?.message}
                        radius="lg"
                        {...(portalContainer && { popoverProps: { portalContainer } })}
                    >
                        {PAYMENT_METHOD_OPTIONS.map((opt) => (
                            <SelectItem key={opt.key}>{opt.label}</SelectItem>
                        ))}
                    </Select>
                )}
            />

            <Controller
                name="description"
                control={control}
                render={({ field }) => (
                    <Textarea
                        label="Description (optional)"
                        placeholder="e.g., Chicken 5kg, vegetables"
                        value={field.value || ''}
                        onValueChange={field.onChange}
                        isInvalid={!!errors.description}
                        errorMessage={errors.description?.message}
                        radius="lg"
                        minRows={2}
                    />
                )}
            />

            <Button
                type="submit"
                color="primary"
                radius="lg"
                className="w-full font-semibold"
                isLoading={isLoading}
            >
                {isEditMode ? 'Update Expense' : 'Log Expense'}
            </Button>
        </form>
    )
}
