"use client"

import { useState } from "react"
import { Card, CardBody } from "@heroui/card"
import { Input } from "@heroui/input"
import { Button } from "@heroui/button"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { useVariants } from "@/lib/client/queries/variant.query"
import {
  useVariantsView,
  useVariantDrawer,
} from "@/lib/client/hooks/inventory"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import {
  VariantsTable,
  VariantDrawer,
} from "@/components/pos/inventory"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { VARIANT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function VariantsPage() {
  return (
    <PermissionGate
      permission={VARIANT_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Variants unavailable"
          description="You need product read access to view product variants."
        />
      }
    >
      <VariantsPageContent />
    </PermissionGate>
  )
}

function VariantsPageContent() {
  const { hasPermission } = usePermissions()
  const [searchQuery, setSearchQuery] = useState("")

  const { data: variantsData, isLoading, error } = useVariants()

  const {
    selectedActive,
    filteredVariants,
    setSelectedActive,
  } = useVariantsView({ variants: variantsData?.variants, searchQuery })

  const {
    mode,
    selectedVariant,
    isOpen,
    onOpenChange,
    resetState,
    openView,
    openEdit,
    openCreate,
    handleCreate,
    handleUpdate,
    handleDelete,
    isCreating,
    isUpdating,
    isDeleting,
  } = useVariantDrawer()

  const canCreate = hasPermission(VARIANT_PERMISSIONS.CREATE)
  const variantLoading = isCreating || isUpdating || isDeleting

  if (error) {
    return (
      <Card>
        <CardBody className="py-8 text-center text-danger">
          Failed to load variants. Please try again later.
        </CardBody>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search variants..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              startContent={<MagnifyingGlassIcon size={20} className="text-default-400" />}
              radius="lg"
              classNames={{
                input: "text-sm",
                inputWrapper: "bg-default-100"
              }}
            />
          </div>
          {canCreate && (
            <Button
              color="primary"
              radius="lg"
              className="font-semibold"
              onPress={openCreate}
            >
              Add Variant
            </Button>
          )}
        </div>

        <VariantsTable
          variants={filteredVariants}
          isLoading={isLoading}
          selectedActive={selectedActive}
          onActiveChange={setSelectedActive}
          onView={openView}
        />
      </div>

      <VariantDrawer
        mode={mode}
        variant={selectedVariant}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        resetState={resetState}
        onEdit={openEdit}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        isLoading={variantLoading}
      />
    </>
  )
}
