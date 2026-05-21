"use client"

import type { Product, Category, Variant, Ingredient, CreateProductRequest, UpdateProductRequest } from "@/lib/shared/types"

import { useEffect, useRef, type KeyboardEvent } from 'react'
import { useForm, Controller, useFieldArray, useWatch, type Control, type FieldErrors, type UseFormSetValue } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from "@heroui/input"
import { Textarea } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Autocomplete, AutocompleteItem } from "@heroui/autocomplete"
import { Switch } from "@heroui/switch"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { Accordion, AccordionItem } from "@heroui/accordion"
import { PlusIcon, TrashIcon } from "@phosphor-icons/react"

import {
  productFormSchema,
  type ProductFormData,
} from '@/lib/client/validations/product-form.schema'
import { useMediaUploadField } from '@/lib/client/hooks/useMediaUploadField'
import { ManagedImageUploadField } from '@/components/media/ManagedImageUploadField'

interface ProductFormProps {
  initialData?: Product
  onSubmit: (data: CreateProductRequest | UpdateProductRequest) => Promise<void>
  isLoading?: boolean
  isOpen?: boolean
  portalContainer?: HTMLElement | null
  categories: Category[]
  availableVariants: Variant[]
  availableIngredients?: Ingredient[]
}

export function ProductForm({
  initialData,
  onSubmit,
  isLoading,
  isOpen = true,
  portalContainer,
  categories,
  availableVariants,
  availableIngredients = [],
}: ProductFormProps) {
  const isEditMode = !!initialData

  const {
    control,
    handleSubmit,
    reset,
    setValue,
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
          isAvailable: initialData.isAvailable,
          isActive: initialData.isActive,
          excludeFromKOT: initialData.excludeFromKOT,
          prepTime: initialData.prepTime,
          variants: initialData.variants.map((v) => ({
            id: v.id,
            variantId: v.variantId,
            price: v.price,
            costPrice: v.costPrice ?? undefined,
            sku: v.sku ?? '',
            isAvailable: v.isAvailable,
            ingredients: v.ingredients?.map((ing) => ({
              ingredientId: ing.ingredientId,
              ingredientName: ing.ingredientName,
              quantityNeeded: ing.quantityNeeded,
              usageUnit: ing.usageUnit,
            })) ?? [],
          })),
        }
      : {
          name: '',
          categoryId: '',
          description: '',
          isAvailable: true,
          excludeFromKOT: false,
          prepTime: 15,
          variants: [{ variantId: '', price: 0, costPrice: undefined, sku: '', isAvailable: true, ingredients: [] }],
        },
  })

  const imageField = useMediaUploadField({
    entityType: 'PRODUCT',
    initialUrl: initialData?.image ?? null,
  })
  const {
    displayUrl,
    pendingUploadId,
    removeExisting,
    preparedUpload,
    isPreparing,
    isCompleting,
    prepareUpload,
    handleUploadSuccess,
    handleWidgetClose,
    removeImage,
    markCommitted,
    discardChanges,
  } = imageField

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants',
  })

  const watchedVariants = useWatch({ control, name: 'variants' })

  const getVariantTitle = (index: number) => {
    const variantId = watchedVariants?.[index]?.variantId
    const variant = availableVariants.find((v) => v.id === variantId)
    return variant?.name ?? `Variant ${index + 1}`
  }

  const getVariantSubtitle = (index: number) => {
    const price = watchedVariants?.[index]?.price
    return price ? `Rs. ${price}` : undefined
  }

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        categoryId: initialData.categoryId,
        description: initialData.description ?? '',
        isAvailable: initialData.isAvailable,
        isActive: initialData.isActive,
        prepTime: initialData.prepTime,
        variants: initialData.variants.map((v) => ({
          id: v.id,
          variantId: v.variantId,
          price: v.price,
          costPrice: v.costPrice ?? undefined,
          sku: v.sku ?? '',
          isAvailable: v.isAvailable,
          ingredients: v.ingredients?.map((ing) => ({
            ingredientId: ing.ingredientId,
            ingredientName: ing.ingredientName,
            quantityNeeded: ing.quantityNeeded,
            usageUnit: ing.usageUnit,
          })) ?? [],
        })),
      })
    }
  }, [initialData, reset])

  useEffect(() => {
    if (!isOpen) {
      void discardChanges(initialData?.image ?? null)
    }
  }, [discardChanges, initialData?.image, isOpen])

  const onSubmitForm = async (data: ProductFormData) => {
    const cleaned = {
      ...data,
      description: data.description || undefined,
      excludeFromKOT: data.excludeFromKOT ?? false,
      prepTime: data.prepTime ?? 15,
      imageUploadId: pendingUploadId || undefined,
      removeImage: removeExisting || undefined,
      isActive: isEditMode ? data.isActive : undefined,
      variants: data.variants.map((v) => ({
        ...v,
        costPrice: v.costPrice || undefined,
        sku: v.sku || undefined,
        ingredients: v.ingredients?.filter((ing) => ing.ingredientId)
          .map(({ ingredientId, quantityNeeded }) => ({ ingredientId, quantityNeeded })) ?? undefined,
      })),
    }
    await onSubmit(cleaned as CreateProductRequest | UpdateProductRequest)
    markCommitted()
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

      <ManagedImageUploadField
        label="Product Image"
        description="Upload a product image to Cloudinary. If you close without saving, the staged upload is deleted."
        alt={initialData?.name ?? 'Product image preview'}
        disabled={isLoading}
        displayUrl={displayUrl}
        preparedUpload={preparedUpload}
        isPreparing={isPreparing}
        isCompleting={isCompleting}
        onPrepareUpload={prepareUpload}
        onUploadSuccess={handleUploadSuccess}
        onWidgetClose={handleWidgetClose}
        onRemoveImage={removeImage}
        removeExisting={removeExisting}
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

      <Controller
        name="excludeFromKOT"
        control={control}
        render={({ field }) => (
          <div className="flex items-center justify-between py-2">
            <div>
              <span className="text-sm text-default-700">Exclude from Kitchen Ticket (KOT)</span>
              <p className="text-xs text-default-400">Enable for non-kitchen items like disposables, bottles, glasses</p>
            </div>
            <Switch
              isSelected={field.value ?? false}
              onValueChange={field.onChange}
              size="sm"
            />
          </div>
        )}
      />

      <Controller
        name="prepTime"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Prep Time (minutes)"
            placeholder="15"
            value={field.value?.toString() || '15'}
            onChange={(e) => field.onChange(parseInt(e.target.value) || 15)}
            isInvalid={!!errors.prepTime}
            errorMessage={errors.prepTime?.message}
            radius="lg"
            min={1}
            max={120}
            description="Estimated preparation time for wait time calculations"
          />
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
            onPress={() => append({ variantId: '', price: 0, costPrice: undefined, sku: '', isAvailable: true, ingredients: [] })}
          >
            Add Variant
          </Button>
        </div>

        {errors.variants && !Array.isArray(errors.variants) && (
          <p className="text-xs text-danger">{errors.variants.message}</p>
        )}

        <Accordion
          selectionMode="multiple"
          variant="bordered"
          defaultExpandedKeys={isEditMode ? [] : ['0']}
        >
          {fields.map((field, index) => (
            <AccordionItem
              key={index.toString()}
              aria-label={getVariantTitle(index)}
              title={
                <div className="flex items-center justify-between w-full pr-2">
                  <div>
                    <span className="text-sm font-medium">{getVariantTitle(index)}</span>
                    {getVariantSubtitle(index) && (
                      <span className="text-xs text-default-400 ml-2">{getVariantSubtitle(index)}</span>
                    )}
                  </div>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      isIconOnly
                      size="sm"
                      variant="light"
                      color="danger"
                      onPress={(e) => {
                        e.continuePropagation?.()
                        remove(index)
                      }}
                    >
                      <TrashIcon size={14} />
                    </Button>
                  )}
                </div>
              }
            >
              <div className="space-y-3 pb-2">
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

                {availableIngredients.length > 0 && (
                  <VariantRecipeSection
                    variantIndex={index}
                    control={control}
                    setValue={setValue}
                    errors={errors}
                    availableIngredients={availableIngredients}
                    portalContainer={portalContainer}
                  />
                )}
              </div>
            </AccordionItem>
          ))}
        </Accordion>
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

function VariantRecipeSection({
  variantIndex,
  control,
  setValue,
  errors,
  availableIngredients,
  portalContainer,
}: {
  variantIndex: number
  control: Control<ProductFormData>
  setValue: UseFormSetValue<ProductFormData>
  errors: FieldErrors<ProductFormData>
  availableIngredients: Ingredient[]
  portalContainer?: HTMLElement | null
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { fields, append, remove } = useFieldArray({
    control,
    name: `variants.${variantIndex}.ingredients`,
  })

  const watchedIngredients = useWatch({
    control,
    name: `variants.${variantIndex}.ingredients`,
  })

  const appendAndFocus = () => {
    append({ ingredientId: '', ingredientName: '', quantityNeeded: 0, usageUnit: '' })
    setTimeout(() => {
      const inputs = containerRef.current?.querySelectorAll<HTMLInputElement>('input[role="combobox"]')
      inputs?.[inputs.length - 1]?.focus()
    }, 50)
  }

  const handleQtyKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      appendAndFocus()
    }
  }

  return (
    <>
      <Divider className="my-1" />
      <div ref={containerRef} className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-default-500">Recipe</p>
          <Button
            type="button"
            size="sm"
            variant="light"
            color="primary"
            radius="lg"
            startContent={<PlusIcon size={12} />}
            onPress={appendAndFocus}
            className="h-6 min-w-0 text-xs px-2"
          >
            Add Ingredient
          </Button>
        </div>

        {fields.map((field, ingIndex) => {
          const currentIngId = watchedIngredients?.[ingIndex]?.ingredientId
          const resolvedIngredient = availableIngredients.find((i) => i.id === currentIngId)

          return (
            <div key={field.id} className="flex items-start gap-2">
              <Controller
                name={`variants.${variantIndex}.ingredients.${ingIndex}.ingredientId`}
                control={control}
                render={({ field: ingField }) => (
                  <Autocomplete
                    label="Ingredient"
                    placeholder="Search..."
                    size="sm"
                    radius="lg"
                    defaultSelectedKey={ingField.value || undefined}
                    onSelectionChange={(key) => {
                      const ing = availableIngredients.find((i) => i.id === key)
                      ingField.onChange(key ?? '')
                      if (ing) {
                        setValue(`variants.${variantIndex}.ingredients.${ingIndex}.ingredientName`, ing.name)
                        setValue(`variants.${variantIndex}.ingredients.${ingIndex}.usageUnit`, ing.usageUnit)
                      }
                    }}
                    isInvalid={!!errors.variants?.[variantIndex]?.ingredients?.[ingIndex]?.ingredientId}
                    errorMessage={errors.variants?.[variantIndex]?.ingredients?.[ingIndex]?.ingredientId?.message}
                    className="flex-1"
                    {...(portalContainer && { popoverProps: { portalContainer } })}
                  >
                    {availableIngredients.map((ing) => (
                      <AutocompleteItem key={ing.id} textValue={ing.name}>
                        <div className="flex justify-between items-center w-full">
                          <span className="text-sm">{ing.name}</span>
                          <span className="text-xs text-default-400">{ing.usageUnit}</span>
                        </div>
                      </AutocompleteItem>
                    ))}
                  </Autocomplete>
                )}
              />

              <Controller
                name={`variants.${variantIndex}.ingredients.${ingIndex}.quantityNeeded`}
                control={control}
                render={({ field: qtyField }) => (
                  <Input
                    {...qtyField}
                    type="number"
                    label="Qty"
                    placeholder="0"
                    value={qtyField.value ? qtyField.value.toString() : ''}
                    onChange={(e) => qtyField.onChange(parseFloat(e.target.value) || 0)}
                    onKeyDown={handleQtyKeyDown}
                    isInvalid={!!errors.variants?.[variantIndex]?.ingredients?.[ingIndex]?.quantityNeeded}
                    errorMessage={errors.variants?.[variantIndex]?.ingredients?.[ingIndex]?.quantityNeeded?.message}
                    radius="lg"
                    size="sm"
                    className="w-24"
                    min={0}
                    step="any"
                    endContent={resolvedIngredient && (
                      <span className="text-default-400 text-xs whitespace-nowrap">{resolvedIngredient.usageUnit}</span>
                    )}
                  />
                )}
              />

              <Button
                type="button"
                isIconOnly
                size="sm"
                variant="light"
                color="danger"
                onPress={() => remove(ingIndex)}
                className="mt-2"
              >
                <TrashIcon size={14} />
              </Button>
            </div>
          )
        })}
      </div>
    </>
  )
}
