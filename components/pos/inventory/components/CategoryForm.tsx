"use client"

import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from "@/lib/shared/types"

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from "@heroui/input"
import { Switch } from "@heroui/switch"
import { Button } from "@heroui/button"

import {
  categoryFormSchema,
  type CategoryFormData,
} from '@/lib/client/validations/category-form.schema'

interface CategoryFormProps {
  initialData?: Category
  onSubmit: (data: CreateCategoryRequest | UpdateCategoryRequest) => Promise<void>
  isLoading?: boolean
  portalContainer?: HTMLElement | null
}

export function CategoryForm({ initialData, onSubmit, isLoading }: CategoryFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: isEditMode
      ? {
          name: initialData.name,
          image: initialData.image ?? '',
          sortOrder: initialData.sortOrder,
          hotkey: initialData.hotkey ?? '',
          isActive: initialData.isActive,
        }
      : {
          name: '',
          image: '',
          sortOrder: 0,
          hotkey: '',
        },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        image: initialData.image ?? '',
        sortOrder: initialData.sortOrder,
        hotkey: initialData.hotkey ?? '',
        isActive: initialData.isActive,
      })
    }
  }, [initialData, reset])

  const onSubmitForm = async (data: CategoryFormData) => {
    const cleaned: CreateCategoryRequest | UpdateCategoryRequest = {
      name: data.name,
      image: data.image || undefined,
      sortOrder: data.sortOrder,
      hotkey: data.hotkey || undefined,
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
            label="Category Name"
            placeholder="e.g., Beverages"
            isInvalid={!!errors.name}
            errorMessage={errors.name?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="image"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            value={field.value || ''}
            label="Image URL (Optional)"
            placeholder="https://..."
            isInvalid={!!errors.image}
            errorMessage={errors.image?.message}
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

      <Controller
        name="hotkey"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            value={field.value || ''}
            label="Keyboard Shortcut (Optional)"
            placeholder="e.g., B"
            description="Single key to quick-select this category"
            maxLength={1}
            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
            isInvalid={!!errors.hotkey}
            errorMessage={errors.hotkey?.message}
            radius="lg"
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
        {isEditMode ? 'Update Category' : 'Create Category'}
      </Button>
    </form>
  )
}
