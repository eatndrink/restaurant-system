"use client"

import type { Product } from "@/lib/shared/types"

import { useForm, Controller } from 'react-hook-form'
import { Input } from "@heroui/input"
import { Textarea } from "@heroui/input"
import { Switch } from "@heroui/switch"
import { Button } from "@heroui/button"

interface ProductFormData {
  name: string
  description: string
  price: number
  sku: string
  imageUrl: string
  isAvailable: boolean
}

interface ProductFormProps {
  initialData?: Product
  onSubmit: (data: ProductFormData) => Promise<void>
  isLoading?: boolean
}

export function ProductForm({ initialData, onSubmit, isLoading }: ProductFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormData>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: isEditMode
      ? {
          name: initialData.name,
          description: initialData.description ?? '',
          price: initialData.price,
          sku: initialData.sku ?? '',
          imageUrl: initialData.image ?? '',
          isAvailable: initialData.isAvailable,
        }
      : {
          name: '',
          description: '',
          price: 0,
          sku: '',
          imageUrl: '',
          isAvailable: true,
        },
  })

  const onSubmitForm = async (data: ProductFormData) => {
    await onSubmit(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <Controller
        name="name"
        control={control}
        rules={{ required: 'Product name is required' }}
        render={({ field }) => (
          <Input
            {...field}
            label="Product Name"
            placeholder="e.g., Nasi Goreng"
            isInvalid={!!errors.name}
            errorMessage={errors.name?.message}
            radius="lg"
          />
        )}
      />

      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <Textarea
            {...field}
            label="Description"
            placeholder="Product description"
            radius="lg"
            minRows={2}
          />
        )}
      />

      <Controller
        name="price"
        control={control}
        rules={{ required: 'Price is required', min: { value: 0, message: 'Price must be positive' } }}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Price"
            placeholder="0.00"
            value={field.value?.toString() || ''}
            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
            isInvalid={!!errors.price}
            errorMessage={errors.price?.message}
            radius="lg"
            startContent={<span className="text-default-400 text-sm">$</span>}
          />
        )}
      />

      <Controller
        name="sku"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="SKU (Optional)"
            placeholder="e.g., PROD-001"
            radius="lg"
          />
        )}
      />

      <Controller
        name="imageUrl"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Image URL (Optional)"
            placeholder="https://..."
            radius="lg"
          />
        )}
      />

      <Controller
        name="isAvailable"
        control={control}
        render={({ field }) => (
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-default-700">Available for ordering</span>
            <Switch
              isSelected={field.value}
              onValueChange={field.onChange}
              size="sm"
            />
          </div>
        )}
      />

      <div className="pt-2 space-y-2">
        <p className="text-xs text-default-400">
          Sizes and ingredient linking will be available in a future update.
        </p>

        <Button
          type="submit"
          color="primary"
          isLoading={isLoading}
          radius="lg"
          className="w-full font-semibold"
        >
          {isEditMode ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  )
}
