"use client"

import type { Product, ProductVariant } from "@/lib/shared/types/product.types"

import { useState } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Button } from "@heroui/button"
import { Kbd } from "@heroui/kbd"
import { RadioGroup, Radio } from "@heroui/radio"
import { useHotkeys } from "react-hotkeys-hook"
import Image from "next/image"

import { useRadioNavigation } from "@/lib/client/hooks/hotkeys"

interface VariantSelectionModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  product: Product | null
  onSelectVariant: (product: Product, variant: ProductVariant) => void
  portalContainer?: HTMLElement | null
}

export function VariantSelectionModal({ isOpen, onOpenChange, product, onSelectVariant, portalContainer }: VariantSelectionModalProps) {
  if (!isOpen || !product) return null

  return (
    <VariantSelectionModalContent
      product={product}
      onOpenChange={onOpenChange}
      onSelectVariant={onSelectVariant}
      portalContainer={portalContainer}
    />
  )
}

function VariantSelectionModalContent({
  product,
  onOpenChange,
  onSelectVariant,
  portalContainer,
}: {
  product: Product
  onOpenChange: (isOpen: boolean) => void
  onSelectVariant: (product: Product, variant: ProductVariant) => void
  portalContainer?: HTMLElement | null
}) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null)

  const availableVariants = product.variants.filter((v) => v.isAvailable)
  const variantIds = availableVariants.map(v => v.id)

  useRadioNavigation({
    options: variantIds,
    currentValue: selectedVariantId ?? undefined,
    onValueChange: setSelectedVariantId,
  })

  useHotkeys('enter', () => {
    if (selectedVariantId) handleAdd()
  }, { enabled: !!selectedVariantId }, [selectedVariantId])

  const handleAdd = () => {
    const variant = availableVariants.find((v) => v.id === selectedVariantId)
    if (!variant) return

    onSelectVariant(product, variant)
    onOpenChange(false)
  }

  return (
    <Modal
      isOpen
      onOpenChange={onOpenChange}
      size="md"
      radius="lg"
      placement="center"
      classNames={{
        header: "pb-2",
        body: "py-2",
        footer: "pt-2",
      }}
      {...(portalContainer && { portalContainer })}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <span className="text-lg font-bold">{product.name}</span>
              {product.description && (
                <span className="text-sm font-normal text-default-500">
                  {product.description}
                </span>
              )}
            </ModalHeader>

            <ModalBody>
              {product.image && (
                <div className="relative w-full h-32 rounded-lg overflow-hidden bg-default-100 mb-3">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <RadioGroup
                label={
                  <div className="flex items-center justify-between w-full">
                    <span>Select a variant</span>
                    <div className="flex items-center gap-1 text-xs text-default-400">
                      <Kbd>↑</Kbd><Kbd>↓</Kbd> to navigate
                    </div>
                  </div>
                }
                value={selectedVariantId ?? undefined}
                onValueChange={setSelectedVariantId}
                classNames={{ wrapper: "gap-2" }}
              >
                {availableVariants.map((variant) => (
                  <Radio
                    key={variant.id}
                    value={variant.id}
                    classNames={{
                      base: "max-w-full m-0 p-3 border-2 border-default-200 rounded-lg data-[selected=true]:border-primary cursor-pointer inline-flex",
                      label: "w-full",
                    }}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-medium text-sm">{variant.variantName}</span>
                      <span className="font-bold text-primary text-sm">
                        ${variant.price.toFixed(2)}
                      </span>
                    </div>
                  </Radio>
                ))}
              </RadioGroup>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="flat"
                radius="lg"
                onPress={onClose}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                radius="lg"
                isDisabled={!selectedVariantId}
                onPress={handleAdd}
              >
                Add to Order <Kbd className="ml-1">↵</Kbd>
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
