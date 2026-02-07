"use client"

import { useForm, Controller } from 'react-hook-form'
import { Input } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Button } from "@heroui/button"

import {
  INGREDIENT_CATEGORY_OPTIONS,
  UNIT_OPTIONS,
} from "@/lib/shared/constants/inventory.constants"

interface IngredientFormData {
  name: string
  category: string
  unit: string
  currentStock: number
  lowStockThreshold: number
  supplier: string
}

interface IngredientFormProps {
  initialData?: { id: string; name: string }
  onSubmit: (data: IngredientFormData) => Promise<void>
  isLoading?: boolean
}

export function IngredientForm({ initialData, onSubmit, isLoading }: IngredientFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IngredientFormData>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: initialData?.name ?? '',
      category: '',
      unit: 'kg',
      currentStock: 0,
      lowStockThreshold: 0,
      supplier: '',
    },
  })

  const onSubmitForm = async (data: IngredientFormData) => {
    await onSubmit(data)
  }

  const categoryOptions = INGREDIENT_CATEGORY_OPTIONS.filter(o => o.key !== 'ALL')

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <Controller
        name="name"
        control={control}
        rules={{ required: 'Ingredient name is required' }}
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

      <Controller
        name="category"
        control={control}
        rules={{ required: 'Category is required' }}
        render={({ field }) => (
          <Select
            label="Category"
            placeholder="Select category"
            selectedKeys={field.value ? new Set([field.value]) : new Set()}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys as Set<string>)[0]
              field.onChange(selected)
            }}
            isInvalid={!!errors.category}
            errorMessage={errors.category?.message}
            radius="lg"
          >
            {categoryOptions.map((option) => (
              <SelectItem key={option.key}>{option.label}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="unit"
        control={control}
        render={({ field }) => (
          <Select
            label="Unit"
            placeholder="Select unit"
            selectedKeys={field.value ? new Set([field.value]) : new Set()}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys as Set<string>)[0]
              field.onChange(selected)
            }}
            radius="lg"
          >
            {UNIT_OPTIONS.map((option) => (
              <SelectItem key={option.key}>{option.label}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="currentStock"
        control={control}
        rules={{ min: { value: 0, message: 'Stock must be positive' } }}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Current Stock"
            placeholder="0"
            value={field.value?.toString() || ''}
            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
            isInvalid={!!errors.currentStock}
            errorMessage={errors.currentStock?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="lowStockThreshold"
        control={control}
        rules={{ min: { value: 0, message: 'Threshold must be positive' } }}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Low Stock Threshold"
            placeholder="0"
            value={field.value?.toString() || ''}
            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
            isInvalid={!!errors.lowStockThreshold}
            errorMessage={errors.lowStockThreshold?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="supplier"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Supplier (Optional)"
            placeholder="e.g., Fresh Foods Co."
            radius="lg"
          />
        )}
      />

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
