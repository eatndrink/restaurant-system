"use client"

import type { Ingredient, CreateIngredientRequest, UpdateIngredientRequest } from "@/lib/shared/types"

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Switch } from "@heroui/switch"
import { Button } from "@heroui/button"

import {
  createIngredientFormSchema,
  updateIngredientFormSchema,
  type CreateIngredientFormData,
  type UpdateIngredientFormData,
} from '@/lib/client/validations/ingredient-form.schema'
import { useReportCategories } from '@/lib/client/queries/report-category.query'
import { UNIT_OPTIONS } from "@/lib/shared/constants/inventory.constants"

interface IngredientFormProps {
  initialData?: Ingredient
  onSubmit: (data: CreateIngredientRequest | UpdateIngredientRequest) => Promise<void>
  isLoading?: boolean
  portalContainer?: HTMLElement | null
}

export function IngredientForm({ initialData, onSubmit, isLoading, portalContainer }: IngredientFormProps) {
  const isEditMode = !!initialData
  const { data: reportCategories } = useReportCategories()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateIngredientFormData | UpdateIngredientFormData>({
    resolver: zodResolver(isEditMode ? updateIngredientFormSchema : createIngredientFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: isEditMode
      ? {
          name: initialData.name,
          intakeUnit: initialData.intakeUnit,
          usageUnit: initialData.usageUnit,
          conversionRate: initialData.conversionRate,
          lowStockThreshold: initialData.lowStockThreshold,
          costPerIntakeUnit: initialData.costPerIntakeUnit ?? undefined,
          supplier: initialData.supplier ?? undefined,
          reportCategoryId: initialData.reportCategoryId ?? undefined,
          isActive: initialData.isActive,
        }
      : {
          name: '',
          intakeUnit: '',
          usageUnit: '',
          conversionRate: 1,
          currentStock: 0,
          lowStockThreshold: 0,
          costPerIntakeUnit: undefined,
          supplier: '',
          reportCategoryId: undefined,
        },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        intakeUnit: initialData.intakeUnit,
        usageUnit: initialData.usageUnit,
        conversionRate: initialData.conversionRate,
        lowStockThreshold: initialData.lowStockThreshold,
        costPerIntakeUnit: initialData.costPerIntakeUnit ?? undefined,
        supplier: initialData.supplier ?? undefined,
        reportCategoryId: initialData.reportCategoryId ?? undefined,
        isActive: initialData.isActive,
      })
    }
  }, [initialData, reset])

  const onSubmitForm = async (data: CreateIngredientFormData | UpdateIngredientFormData) => {
    const cleaned = {
      ...data,
      supplier: data.supplier || undefined,
      costPerIntakeUnit: data.costPerIntakeUnit || undefined,
      reportCategoryId: data.reportCategoryId || null,
    }
    await onSubmit(cleaned as CreateIngredientRequest | UpdateIngredientRequest)
  }

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Ingredient Name"
            placeholder="e.g., Chicken Breast"
            isInvalid={!!errors.name}
            errorMessage={errors.name?.message}
            radius="lg"
          />
        )}
      />

      <div className="grid grid-cols-2 gap-3">
        <Controller
          name="intakeUnit"
          control={control}
          render={({ field }) => (
            <Select
              label="Intake Unit"
              placeholder="Buy in..."
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys as Set<string>)[0]
                field.onChange(selected)
              }}
              isInvalid={!!errors.intakeUnit}
              errorMessage={errors.intakeUnit?.message}
              radius="lg"
              {...(portalContainer && { popoverProps: { portalContainer } })}
            >
              {UNIT_OPTIONS.map((option) => (
                <SelectItem key={option.key}>{option.label}</SelectItem>
              ))}
            </Select>
          )}
        />

        <Controller
          name="usageUnit"
          control={control}
          render={({ field }) => (
            <Select
              label="Usage Unit"
              placeholder="Use in..."
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys as Set<string>)[0]
                field.onChange(selected)
              }}
              isInvalid={!!errors.usageUnit}
              errorMessage={errors.usageUnit?.message}
              radius="lg"
              {...(portalContainer && { popoverProps: { portalContainer } })}
            >
              {UNIT_OPTIONS.map((option) => (
                <SelectItem key={option.key}>{option.label}</SelectItem>
              ))}
            </Select>
          )}
        />
      </div>

      <Controller
        name="conversionRate"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Conversion Rate"
            description="1 intake unit = N usage units"
            placeholder="e.g., 1000"
            value={field.value?.toString() || ''}
            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
            isInvalid={!!errors.conversionRate}
            errorMessage={errors.conversionRate?.message}
            radius="lg"
            min={0}
            step="any"
          />
        )}
      />

      {!isEditMode && (
        <Controller
          name="currentStock"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type="number"
              label="Initial Stock (in usage units)"
              placeholder="0"
              value={field.value?.toString() || '0'}
              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
              isInvalid={!!(errors as Record<string, { message?: string }>).currentStock}
              errorMessage={(errors as Record<string, { message?: string }>).currentStock?.message}
              radius="lg"
              min={0}
              step="any"
            />
          )}
        />
      )}

      <Controller
        name="lowStockThreshold"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Low Stock Threshold (in usage units)"
            placeholder="0"
            value={field.value?.toString() || '0'}
            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
            isInvalid={!!errors.lowStockThreshold}
            errorMessage={errors.lowStockThreshold?.message}
            radius="lg"
            min={0}
            step="any"
          />
        )}
      />

      <Controller
        name="costPerIntakeUnit"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Cost per Intake Unit (Optional)"
            placeholder="0.00"
            value={field.value?.toString() || ''}
            onChange={(e) => {
              const val = parseFloat(e.target.value)
              field.onChange(isNaN(val) ? undefined : val)
            }}
            isInvalid={!!errors.costPerIntakeUnit}
            errorMessage={errors.costPerIntakeUnit?.message}
            radius="lg"
            min={0}
            step="any"
          />
        )}
      />

      <Controller
        name="supplier"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            value={field.value || ''}
            label="Supplier (Optional)"
            placeholder="e.g., Fresh Foods Co."
            radius="lg"
          />
        )}
      />

      {reportCategories && reportCategories.length > 0 && (
        <Controller
          name="reportCategoryId"
          control={control}
          render={({ field }) => (
            <Select
              label="Report Category (Optional)"
              placeholder="Select report category"
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys as Set<string>)[0]
                field.onChange(selected || undefined)
              }}
              radius="lg"
              {...(portalContainer && { popoverProps: { portalContainer } })}
            >
              {reportCategories
                .filter((c) => c.isActive)
                .map((category) => (
                  <SelectItem key={category.id}>{category.name}</SelectItem>
                ))}
            </Select>
          )}
        />
      )}

      {isEditMode && (
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm">Active</span>
              <Switch
                isSelected={field.value as boolean}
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
        {isEditMode ? 'Update Ingredient' : 'Create Ingredient'}
      </Button>
    </form>
  )
}
