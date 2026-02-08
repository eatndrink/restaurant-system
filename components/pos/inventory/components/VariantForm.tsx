"use client"

import type { Variant, CreateVariantRequest, UpdateVariantRequest } from "@/lib/shared/types"

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from "@heroui/input"
import { Switch } from "@heroui/switch"
import { Button } from "@heroui/button"

import {
  variantFormSchema,
  type VariantFormData,
} from '@/lib/client/validations/variant-form.schema'

interface VariantFormProps {
  initialData?: Variant
  onSubmit: (data: CreateVariantRequest | UpdateVariantRequest) => Promise<void>
  isLoading?: boolean
  portalContainer?: HTMLElement | null
}

export function VariantForm({ initialData, onSubmit, isLoading }: VariantFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VariantFormData>({
    resolver: zodResolver(variantFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: isEditMode
      ? {
          name: initialData.name,
          sortOrder: initialData.sortOrder,
          isActive: initialData.isActive,
        }
      : {
          name: '',
          sortOrder: 0,
        },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        sortOrder: initialData.sortOrder,
        isActive: initialData.isActive,
      })
    }
  }, [initialData, reset])

  const onSubmitForm = async (data: VariantFormData) => {
    const cleaned: CreateVariantRequest | UpdateVariantRequest = {
      name: data.name,
      sortOrder: data.sortOrder,
      ...(isEditMode && { isActive: data.isActive ?? true }),
    }
    await onSubmit(cleaned)
  }

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Variant Name"
            placeholder="e.g., Regular, Large"
            isInvalid={!!errors.name}
            errorMessage={errors.name?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="sortOrder"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Sort Order"
            placeholder="0"
            value={field.value?.toString() || '0'}
            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
            isInvalid={!!errors.sortOrder}
            errorMessage={errors.sortOrder?.message}
            radius="lg"
            min={0}
          />
        )}
      />

      {isEditMode && (
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm">Active</span>
              <Switch
                isSelected={field.value ?? false}
                onValueChange={field.onChange}
                size="sm"
              />
            </div>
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
        {isEditMode ? 'Update Variant' : 'Create Variant'}
      </Button>
    </form>
  )
}
