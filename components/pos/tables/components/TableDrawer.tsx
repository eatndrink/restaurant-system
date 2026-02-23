"use client"

import type { Table, CreateTableRequest, UpdateTableRequest, OrderStatus } from "@/lib/shared/types"

import { useRef, useState } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { Spinner } from "@heroui/spinner"
import { UsersIcon, PencilSimpleIcon, TrashIcon, ReceiptIcon, CopyIcon, CheckIcon } from "@phosphor-icons/react"

import { TableForm } from "./TableForm"

import { useTable } from "@/lib/client/queries/table.query"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { TABLE_PERMISSIONS } from "@/lib/shared/utils/permissions"
import { TABLE_STATUS_LABELS, TABLE_STATUS_COLORS } from "@/lib/shared/constants/table.constants"
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/shared/constants/order.constants"

type DrawerMode = 'view' | 'edit' | 'create'

interface TableDrawerProps {
  mode: DrawerMode
  table: Table | null
  isOpen: boolean
  onOpenChange: () => void
  resetState: () => void
  onEdit?: (table: Table) => void
  onCreate?: (data: CreateTableRequest) => Promise<void>
  onUpdate?: (id: string, data: UpdateTableRequest) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
}

export function TableDrawer({
  mode,
  table,
  isOpen,
  onOpenChange,
  resetState,
  onEdit,
  onCreate,
  onUpdate,
  onDelete,
  isLoading
}: TableDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)

  const { data: tableDetail, isLoading: isLoadingDetail } = useTable(
    table?.currentOrderId ? table.id : ''
  )

  const currentOrder = tableDetail?.currentOrder ?? null

  const handleCopyOrderNumber = (orderNumber: string) => {
    navigator.clipboard.writeText(orderNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = async (data: CreateTableRequest | UpdateTableRequest, onClose: () => void) => {
    try {
      if (mode === 'create') {
        await onCreate?.(data as CreateTableRequest)
      } else if (mode === 'edit' && table) {
        await onUpdate?.(table.id, data as UpdateTableRequest)
      }
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async (onClose: () => void) => {
    if (!table) return
    if (confirm(`Are you sure you want to delete ${table.number}?`)) {
      try {
        await onDelete?.(table.id)
        onClose()
      } catch {
        // Error handled by mutation
      }
    }
  }

  const getTitle = () => {
    if (mode === 'view') return 'Table Details'
    if (mode === 'edit') return 'Edit Table'
    return 'Create Table'
  }

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="md"
      placement="bottom"
      onClose={resetState}
    >
      <DrawerContent>
        {(onClose) => (
          <>
            <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
              <h2 className="text-xl font-bold">{getTitle()}</h2>
              {mode === 'view' && table && (
                <p className="text-sm text-default-500">{table.number}</p>
              )}
            </DrawerHeader>

            <DrawerBody className="py-4">
              {mode === 'view' && table && (
                <div className="max-w-xl mx-auto w-full space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-default-500">Table Number</p>
                      <p className="text-lg font-bold">{table.number}</p>
                    </div>

                    {table.name && (
                      <div>
                        <p className="text-xs text-default-500">Table Name</p>
                        <p className="text-sm font-semibold">{table.name}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-xs text-default-500">Capacity</p>
                      <div className="flex items-center gap-1.5">
                        <UsersIcon size={16} className="text-default-400" />
                        <p className="text-sm font-semibold">{table.capacity} seats</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-default-500">Status</p>
                      <Chip
                        color={TABLE_STATUS_COLORS[table.status]}
                        variant="flat"
                        radius="lg"
                        size="sm"
                        className="mt-0.5"
                      >
                        {TABLE_STATUS_LABELS[table.status]}
                      </Chip>
                    </div>
                  </div>

                  {table.currentOrderId && (
                    <>
                      <Divider />
                      {isLoadingDetail ? (
                        <div className="flex justify-center py-2">
                          <Spinner size="sm" variant="wave" />
                        </div>
                      ) : currentOrder ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <ReceiptIcon size={16} className="text-default-400" />
                            <p className="text-xs font-semibold text-default-500 uppercase">Current Order</p>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-lg bg-default-100 p-3">
                            <div>
                              <p className="text-xs text-default-500">Order</p>
                              <div className="flex items-center gap-1">
                                <p className="text-xs font-bold">{currentOrder.orderNumber}</p>
                                <Button
                                  isIconOnly
                                  size="sm"
                                  variant="flat"
                                  radius="lg"
                                  className="min-w-5 size-6"
                                  onPress={() => handleCopyOrderNumber(currentOrder.orderNumber)}
                                >
                                  {copied ? <CheckIcon size={12} className="text-success" /> : <CopyIcon size={12} className="text-default-400" />}
                                </Button>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-default-500">Status</p>
                              <Chip
                                color={ORDER_STATUS_COLORS[currentOrder.status as OrderStatus]}
                                variant="flat"
                                radius="lg"
                                size="sm"
                                className="mt-0.5"
                              >
                                {ORDER_STATUS_LABELS[currentOrder.status as OrderStatus]}
                              </Chip>
                            </div>
                            <div>
                              <p className="text-xs text-default-500">Items</p>
                              <p className="text-sm font-semibold">{currentOrder.itemCount} items</p>
                            </div>
                            <div>
                              <p className="text-xs text-default-500">Total</p>
                              <p className="text-sm font-semibold">${currentOrder.total.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}

                  <Divider />

                  <div className="flex justify-end gap-2">
                    <PermissionGate permission={TABLE_PERMISSIONS.UPDATE}>
                      <Button
                        color="primary"
                        variant="flat"
                        size="sm"
                        onPress={() => onEdit?.(table)}
                        radius="lg"
                        startContent={<PencilSimpleIcon size={16} />}
                      >
                        Edit
                      </Button>
                    </PermissionGate>

                    <PermissionGate permission={TABLE_PERMISSIONS.DELETE}>
                      <Button
                        color="danger"
                        variant="flat"
                        size="sm"
                        onPress={() => handleDelete(onClose)}
                        isLoading={isLoading}
                        radius="lg"
                        startContent={<TrashIcon size={16} />}
                      >
                        Delete
                      </Button>
                    </PermissionGate>
                  </div>
                </div>
              )}

              {(mode === 'edit' || mode === 'create') && (
                <div className="max-w-xl mx-auto w-full" ref={bodyRef}>
                  <TableForm
                    initialData={mode === 'edit' ? table || undefined : undefined}
                    onSubmit={(data) => handleSubmit(data, onClose)}
                    isLoading={isLoading}
                    portalContainer={bodyRef.current}
                  />
                </div>
              )}
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
