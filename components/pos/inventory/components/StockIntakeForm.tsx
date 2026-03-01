"use client"

import type { Ingredient, BatchRestockRequest } from "@/lib/shared/types"
import type { KeyboardEvent } from "react"

import { useRef } from "react"
import { useForm, Controller, useFieldArray, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@heroui/input"
import { Autocomplete, AutocompleteItem } from "@heroui/autocomplete"
import { Button } from "@heroui/button"
import { PlusIcon, TrashIcon } from "@phosphor-icons/react"

import {
  stockIntakeFormSchema,
  type StockIntakeFormData,
} from "@/lib/client/validations/stock-intake-form.schema"

interface StockIntakeFormProps {
  availableIngredients: Ingredient[]
  onSubmit: (data: BatchRestockRequest) => Promise<void>
  isLoading?: boolean
  portalContainer?: HTMLElement | null
}

const EMPTY_ROW = { ingredientId: "", ingredientName: "", intakeUnit: "", quantityInIntakeUnit: 0, notes: "" }

export function StockIntakeForm({
  availableIngredients,
  onSubmit,
  isLoading,
  portalContainer,
}: StockIntakeFormProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<StockIntakeFormData>({
    resolver: zodResolver(stockIntakeFormSchema),
    mode: "onSubmit",
    defaultValues: {
      items: [{ ...EMPTY_ROW }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  })

  const watchedItems = useWatch({ control, name: "items" })

  const selectedIngredientIds = new Set(
    watchedItems?.map((item) => item?.ingredientId).filter(Boolean) ?? []
  )

  const appendAndFocus = () => {
    append({ ...EMPTY_ROW })
    setTimeout(() => {
      const inputs = containerRef.current?.querySelectorAll<HTMLInputElement>('input[role="combobox"]')
      inputs?.[inputs.length - 1]?.focus()
    }, 50)
  }

  const handleQtyKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      appendAndFocus()
    }
  }

  const onSubmitForm = async (data: StockIntakeFormData) => {
    const validItems = data.items
      .filter((item) => item.ingredientId && item.quantityInIntakeUnit > 0)
      .map(({ ingredientId, quantityInIntakeUnit, notes }) => ({
        ingredientId,
        quantityInIntakeUnit,
        notes: notes || undefined,
      }))

    if (validItems.length === 0) return

    await onSubmit({ items: validItems })
    reset({ items: [{ ...EMPTY_ROW }] })
  }

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <div ref={containerRef} className="space-y-3">
        {fields.map((field, index) => {
          const currentIngId = watchedItems?.[index]?.ingredientId
          const resolvedIngredient = availableIngredients.find((i) => i.id === currentIngId)
          const filteredIngredients = availableIngredients.filter(
            (ing) => ing.id === currentIngId || !selectedIngredientIds.has(ing.id)
          )

          return (
            <div key={field.id} className="p-3 rounded-lg border border-default-200 space-y-2">
              <div className="flex items-start gap-2">
                <Controller
                  name={`items.${index}.ingredientId`}
                  control={control}
                  render={({ field: ingField }) => (
                    <Autocomplete
                      label="Ingredient"
                      placeholder="Search ingredient..."
                      size="sm"
                      radius="lg"
                      defaultSelectedKey={ingField.value || undefined}
                      onSelectionChange={(key) => {
                        const ing = availableIngredients.find((i) => i.id === key)
                        ingField.onChange(key ?? "")
                        if (ing) {
                          setValue(`items.${index}.ingredientName`, ing.name)
                          setValue(`items.${index}.intakeUnit`, ing.intakeUnit)
                        }
                      }}
                      isInvalid={!!errors.items?.[index]?.ingredientId}
                      errorMessage={errors.items?.[index]?.ingredientId?.message}
                      className="flex-1"
                      {...(portalContainer && { popoverProps: { portalContainer } })}
                    >
                      {filteredIngredients.map((ing) => (
                        <AutocompleteItem key={ing.id} textValue={ing.name}>
                          <div className="flex justify-between items-center w-full">
                            <span className="text-sm">{ing.name}</span>
                            <span className="text-xs text-default-400">{ing.intakeUnit}</span>
                          </div>
                        </AutocompleteItem>
                      ))}
                    </Autocomplete>
                  )}
                />

                {fields.length > 1 && (
                  <Button
                    type="button"
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="danger"
                    onPress={() => remove(index)}
                    className="mt-2"
                  >
                    <TrashIcon size={14} />
                  </Button>
                )}
              </div>

              <div className="flex gap-2">
                <Controller
                  name={`items.${index}.quantityInIntakeUnit`}
                  control={control}
                  render={({ field: qtyField }) => (
                    <Input
                      {...qtyField}
                      type="number"
                      label="Quantity"
                      placeholder="0"
                      value={qtyField.value ? qtyField.value.toString() : ""}
                      onChange={(e) => qtyField.onChange(parseFloat(e.target.value) || 0)}
                      onKeyDown={handleQtyKeyDown}
                      isInvalid={!!errors.items?.[index]?.quantityInIntakeUnit}
                      errorMessage={errors.items?.[index]?.quantityInIntakeUnit?.message}
                      radius="lg"
                      size="sm"
                      className="w-32"
                      min={0}
                      step="any"
                      endContent={resolvedIngredient && (
                        <span className="text-default-400 text-xs whitespace-nowrap">{resolvedIngredient.intakeUnit}</span>
                      )}
                    />
                  )}
                />

                <Controller
                  name={`items.${index}.notes`}
                  control={control}
                  render={({ field: notesField }) => (
                    <Input
                      {...notesField}
                      value={notesField.value || ""}
                      label="Notes"
                      placeholder="Optional"
                      radius="lg"
                      size="sm"
                      className="flex-1"
                    />
                  )}
                />
              </div>
            </div>
          )
        })}
      </div>

      <Button
        type="button"
        size="sm"
        variant="flat"
        color="primary"
        radius="lg"
        startContent={<PlusIcon size={14} />}
        onPress={appendAndFocus}
        className="w-full"
      >
        Add Row
      </Button>

      <Button
        type="submit"
        color="primary"
        isLoading={isLoading}
        radius="lg"
        className="w-full font-semibold"
      >
        Submit Stock Intake
      </Button>
    </form>
  )
}
