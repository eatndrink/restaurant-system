"use client"

import type { Table, CreateTableRequest, UpdateTableRequest, TableStatus } from "@/lib/shared/types"

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Button } from "@heroui/button"

import { createTableFormSchema, updateTableFormSchema, type CreateTableFormData, type UpdateTableFormData } from '@/lib/client/validations/table-form.schema'

interface TableFormProps {
  initialData?: Table
  onSubmit: (data: CreateTableRequest | UpdateTableRequest) => Promise<void>
  isLoading?: boolean
  portalContainer?: HTMLElement | null
}

const STATUS_OPTIONS: { key: TableStatus; label: string }[] = [
  { key: 'AVAILABLE', label: 'Available' },
  { key: 'OCCUPIED', label: 'Occupied' },
  { key: 'RESERVED', label: 'Reserved' },
  { key: 'CLEANING', label: 'Cleaning' },
  { key: 'OUT_OF_ORDER', label: 'Out of Order' },
]

export function TableForm({ initialData, onSubmit, isLoading, portalContainer }: TableFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTableFormData | UpdateTableFormData>({
    resolver: zodResolver(isEditMode ? updateTableFormSchema : createTableFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: isEditMode
      ? {
          number: initialData.number,
          name: initialData.name ?? undefined,
          hotkey: initialData.hotkey ?? '',
          capacity: initialData.capacity,
          status: initialData.status,
        }
      : {
          number: '',
          name: '',
          hotkey: '',
          capacity: 2,
        },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        number: initialData.number,
        name: initialData.name ?? undefined,
        hotkey: initialData.hotkey ?? '',
        capacity: initialData.capacity,
        status: initialData.status,
      })
    }
  }, [initialData, reset])

  const onSubmitForm = async (data: CreateTableFormData | UpdateTableFormData) => {
    try {
      await onSubmit(data as CreateTableRequest | UpdateTableRequest)
    } catch (error) {
      console.error('Failed to save table:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <Controller
        name="number"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Table Number"
            placeholder="e.g., T1, A5"
            isInvalid={!!errors.number}
            errorMessage={errors.number?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            value={field.value || ''}
            label="Table Name (Optional)"
            placeholder="e.g., Window Table"
            radius="lg"
          />
        )}
      />

      <Controller
        name="hotkey"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            value={field.value || ''}
            label="Keyboard Shortcut (Optional)"
            placeholder="e.g., 1"
            description="Single key to quick-select this table"
            maxLength={1}
            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
            isInvalid={!!errors.hotkey}
            errorMessage={errors.hotkey?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="capacity"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Capacity"
            placeholder="Number of seats"
            value={field.value?.toString() || ''}
            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
            isInvalid={!!errors.capacity}
            errorMessage={errors.capacity?.message}
            radius="lg"
            min={1}
          />
        )}
      />

      {isEditMode && (
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select
              label="Status"
              placeholder="Select status"
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(keys) => {
                const selectedValue = Array.from(keys as Set<string>)[0] as TableStatus
                field.onChange(selectedValue)
              }}
              radius="lg"
              {...(portalContainer && { popoverProps: { portalContainer } })}
            >
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.key}>{option.label}</SelectItem>
              ))}
            </Select>
          )}
        />
      )}

      <Button
        type="submit"
        color="primary"
        isLoading={isLoading}
        radius="lg"
        className="w-full font-semibold"
      >
        {isEditMode ? 'Update Table' : 'Create Table'}
      </Button>
    </form>
  )
}
