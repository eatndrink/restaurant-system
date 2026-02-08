"use client"

import type { Product, Category, Variant, CreateProductRequest, UpdateProductRequest } from "@/lib/shared/types"

import { useEffect } from 'react'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from "@heroui/input"
import { Textarea } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Switch } from "@heroui/switch"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { PlusIcon, TrashIcon } from "@phosphor-icons/react"

import {
  productFormSchema,
  type ProductFormData,
} from '@/lib/client/validations/product-form.schema'

interface ProductFormProps {
  initialData?: Product
  onSubmit: (data: CreateProductRequest | UpdateProductRequest) => Promise<void>
  isLoading?: boolean
  portalContainer?: HTMLElement | null
  categories: Category[]
  availableVariants: Variant[]
}

export function ProductForm({
  initialData,
  onSubmit,
  isLoading,
  portalContainer,
  categories,
  availableVariants,
}: ProductFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: isEditMode
      ? {
          name: initialData.name,
          categoryId: initialData.categoryId,
          description: initialData.description ?? '',
          image: initialData.image ?? '',
          isAvailable: initialData.isAvailable,
          isActive: initialData.isActive,
          variants: initialData.variants.map((v) => ({
            variantId: v.variantId,
            price: v.price,
            costPrice: v.costPrice ?? undefined,
            sku: v.sku ?? '',
            isAvailable: v.isAvailable,
          })),
        }
      : {
          name: '',
          categoryId: '',
          description: '',
          image: '',
          isAvailable: true,
          variants: [{ variantId: '', price: 0, costPrice: undefined, sku: '', isAvailable: true }],
        },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants',
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        categoryId: initialData.categoryId,
        description: initialData.description ?? '',
        image: initialData.image ?? '',
        isAvailable: initialData.isAvailable,
        isActive: initialData.isActive,
        variants: initialData.variants.map((v) => ({
          variantId: v.variantId,
          price: v.price,
          costPrice: v.costPrice ?? undefined,
          sku: v.sku ?? '',
          isAvailable: v.isAvailable,
        })),
      })
    }
  }, [initialData, reset])

  const onSubmitForm = async (data: ProductFormData) => {
    const cleaned = {
      ...data,
      description: data.description || undefined,
      image: data.image || undefined,
      isActive: isEditMode ? data.isActive : undefined,
      variants: data.variants.map((v) => ({
        ...v,
        costPrice: v.costPrice || undefined,
        sku: v.sku || undefined,
      })),
    }
    await onSubmit(cleaned as CreateProductRequest | UpdateProductRequest)
  }

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <Controller
        name="name"
        control={control}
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
        name="categoryId"
        control={control}
        render={({ field }) => (
          <Select
            label="Category"
            placeholder="Select a category"
            selectedKeys={field.value ? new Set([field.value]) : new Set()}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys as Set<string>)[0]
              field.onChange(selected)
            }}
            isInvalid={!!errors.categoryId}
            errorMessage={errors.categoryId?.message}
            radius="lg"
            {...(portalContainer && { popoverProps: { portalContainer } })}
          >
            {categories.map((cat) => (
              <SelectItem key={cat.id}>{cat.name}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <Textarea
            {...field}
            value={field.value || ''}
            label="Description (Optional)"
            placeholder="Product description"
            radius="lg"
            minRows={2}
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

      {isEditMode && (
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-default-700">Active</span>
              <Switch
                isSelected={field.value ?? false}
                onValueChange={field.onChange}
                size="sm"
              />
            </div>
          )}
        />
      )}

      <Divider />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Variants</p>
          <Button
            type="button"
            size="sm"
            variant="flat"
            color="primary"
            radius="lg"
            startContent={<PlusIcon size={14} />}
            onPress={() => append({ variantId: '', price: 0, costPrice: undefined, sku: '', isAvailable: true })}
          >
            Add Variant
          </Button>
        </div>

        {errors.variants && !Array.isArray(errors.variants) && (
          <p className="text-xs text-danger">{errors.variants.message}</p>
        )}

        {fields.map((field, index) => (
          <div key={field.id} className="p-3 rounded-lg border border-default-200 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-default-500">Variant {index + 1}</p>
              {fields.length > 1 && (
                <Button
                  type="button"
                  isIconOnly
                  size="sm"
                  variant="light"
                  color="danger"
                  onPress={() => remove(index)}
                >
                  <TrashIcon size={14} />
                </Button>
              )}
            </div>

            <Controller
              name={`variants.${index}.variantId`}
              control={control}
              render={({ field: variantField }) => (
                <Select
                  label="Variant"
                  placeholder="Select variant"
                  selectedKeys={variantField.value ? new Set([variantField.value]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys as Set<string>)[0]
                    variantField.onChange(selected)
                  }}
                  isInvalid={!!errors.variants?.[index]?.variantId}
                  errorMessage={errors.variants?.[index]?.variantId?.message}
                  radius="lg"
                  size="sm"
                  {...(portalContainer && { popoverProps: { portalContainer } })}
                >
                  {availableVariants.map((v) => (
                    <SelectItem key={v.id}>{v.name}</SelectItem>
                  ))}
                </Select>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <Controller
                name={`variants.${index}.price`}
                control={control}
                render={({ field: priceField }) => (
                  <Input
                    {...priceField}
                    type="number"
                    label="Price"
                    placeholder="0.00"
                    value={priceField.value?.toString() || ''}
                    onChange={(e) => priceField.onChange(parseFloat(e.target.value) || 0)}
                    isInvalid={!!errors.variants?.[index]?.price}
                    errorMessage={errors.variants?.[index]?.price?.message}
                    radius="lg"
                    size="sm"
                    startContent={<span className="text-default-400 text-xs">Rs.</span>}
                    min={0}
                    step="any"
                  />
                )}
              />

              <Controller
                name={`variants.${index}.costPrice`}
                control={control}
                render={({ field: costField }) => (
                  <Input
                    {...costField}
                    type="number"
                    label="Cost Price (Optional)"
                    placeholder="0.00"
                    value={costField.value?.toString() || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value)
                      costField.onChange(isNaN(val) ? undefined : val)
                    }}
                    isInvalid={!!errors.variants?.[index]?.costPrice}
                    errorMessage={errors.variants?.[index]?.costPrice?.message}
                    radius="lg"
                    size="sm"
                    startContent={<span className="text-default-400 text-xs">Rs.</span>}
                    min={0}
                    step="any"
                  />
                )}
              />
            </div>

            <Controller
              name={`variants.${index}.sku`}
              control={control}
              render={({ field: skuField }) => (
                <Input
                  {...skuField}
                  value={skuField.value || ''}
                  label="SKU (Optional)"
                  placeholder="e.g., PROD-001-REG"
                  radius="lg"
                  size="sm"
                />
              )}
            />

            <Controller
              name={`variants.${index}.isAvailable`}
              control={control}
              render={({ field: availField }) => (
                <div className="flex items-center justify-between py-1">
                  <span className="text-xs text-default-700">Available</span>
                  <Switch
                    isSelected={availField.value}
                    onValueChange={availField.onChange}
                    size="sm"
                  />
                </div>
              )}
            />
          </div>
        ))}
      </div>

      <Button
        type="submit"
        color="primary"
        isLoading={isLoading}
        radius="lg"
        className="w-full font-semibold"
      >
        {isEditMode ? 'Update Product' : 'Create Product'}
      </Button>
    </form>
  )
}
