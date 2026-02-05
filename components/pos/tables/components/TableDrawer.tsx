"use client"

import type { Table, CreateTableRequest, UpdateTableRequest } from "@/lib/shared/types"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Divider } from "@heroui/divider"
import { Users } from "@phosphor-icons/react"

import { TableForm } from "./TableForm"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { TABLE_PERMISSIONS } from "@/lib/shared/utils/permissions"
import { TABLE_STATUS_LABELS, TABLE_STATUS_COLORS } from "@/lib/shared/constants/table.constants"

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

            <DrawerBody className="py-6">
              {mode === 'view' && table && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-default-500">Table Number</p>
                      <p className="text-2xl font-bold">{table.number}</p>
                    </div>
                    <Chip
                      color={TABLE_STATUS_COLORS[table.status]}
                      variant="flat"
                      radius="lg"
                      size="lg"
                    >
                      {TABLE_STATUS_LABELS[table.status]}
                    </Chip>
                  </div>

                  <Divider />

                  {table.name && (
                    <div>
                      <p className="text-sm text-default-500">Table Name</p>
                      <p className="text-lg font-semibold">{table.name}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Users size={20} className="text-default-400" />
                    <div>
                      <p className="text-sm text-default-500">Capacity</p>
                      <p className="text-lg font-semibold">{table.capacity} seats</p>
                    </div>
                  </div>

                  <Divider />

                  <div className="flex gap-2">
                    <PermissionGate permission={TABLE_PERMISSIONS.UPDATE}>
                      <Button
                        color="primary"
                        variant="flat"
                        onPress={() => onEdit?.(table)}
                        radius="lg"
                        className="flex-1 font-semibold"
                      >
                        Edit Table
                      </Button>
                    </PermissionGate>

                    <PermissionGate permission={TABLE_PERMISSIONS.DELETE}>
                      <Button
                        color="danger"
                        variant="flat"
                        onPress={() => handleDelete(onClose)}
                        isLoading={isLoading}
                        radius="lg"
                        className="flex-1 font-semibold"
                      >
                        Delete Table
                      </Button>
                    </PermissionGate>
                  </div>
                </div>
              )}

              {(mode === 'edit' || mode === 'create') && (
                <TableForm
                  initialData={mode === 'edit' ? table || undefined : undefined}
                  onSubmit={(data) => handleSubmit(data, onClose)}
                  isLoading={isLoading}
                />
              )}
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
