"use client"

import type { Ingredient, BatchAdjustRequest } from "@/lib/shared/types"

import { useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"

import { WasteRecordForm } from "./WasteRecordForm"

interface WasteRecordDrawerProps {
  isOpen: boolean
  onOpenChange: () => void
  availableIngredients: Ingredient[]
  onSubmit: (data: BatchAdjustRequest) => Promise<void>
  isLoading?: boolean
}

export function WasteRecordDrawer({
  isOpen,
  onOpenChange,
  availableIngredients,
  onSubmit,
  isLoading,
}: WasteRecordDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (data: BatchAdjustRequest, onClose: () => void) => {
    try {
      await onSubmit(data)
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="md"
      placement="right"
    >
      <DrawerContent>
        {(onClose) => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
              <h2 className="text-xl font-bold">Record Waste</h2>
              <p className="text-sm text-default-500">Log ingredient waste and spoilage</p>
            </DrawerHeader>

            <DrawerBody className="py-4">
              <div ref={bodyRef} className="max-w-xl mx-auto w-full">
                <WasteRecordForm
                  availableIngredients={availableIngredients}
                  onSubmit={(data) => handleSubmit(data, onClose)}
                  isLoading={isLoading}
                  portalContainer={bodyRef.current}
                />
              </div>
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
