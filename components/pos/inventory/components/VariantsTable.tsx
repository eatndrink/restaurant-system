"use client"

import type { Variant } from "@/lib/shared/types"

import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { Select, SelectItem } from "@heroui/select"
import { EyeIcon } from "@phosphor-icons/react"

import { DataTable, type Column } from "@/components/ui/data-table"

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

const columns: Column<Variant>[] = [
  { uid: 'name', name: 'Name', sortable: true },
  { uid: 'sortOrder', name: 'Sort Order', sortable: true, sortType: 'number' },
  { uid: 'status', name: 'Status' },
  { uid: 'actions', name: 'Actions', align: 'end' },
]

const ACTIVE_OPTIONS: { key: ActiveFilter; label: string }[] = [
  { key: 'ALL', label: 'All Status' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'INACTIVE', label: 'Inactive' },
]

interface VariantsTableProps {
  variants: Variant[]
  isLoading?: boolean
  selectedActive: ActiveFilter
  onActiveChange: (active: ActiveFilter) => void
  onView?: (variant: Variant) => void
}

export function VariantsTable({
  variants,
  isLoading,
  selectedActive,
  onActiveChange,
  onView,
}: VariantsTableProps) {
  const renderCell = (item: Variant, columnKey: string) => {
    switch (columnKey) {
      case 'name':
        return <span className="font-medium">{item.name}</span>
      case 'sortOrder':
        return <span className="text-sm">{item.sortOrder}</span>
      case 'status':
        return (
          <Chip
            color={item.isActive ? 'success' : 'default'}
            variant="flat"
            size="sm"
          >
            {item.isActive ? 'Active' : 'Inactive'}
          </Chip>
        )
      case 'actions':
        return (
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={() => onView?.(item)}
          >
            <EyeIcon size={16} />
          </Button>
        )
      default:
        return null
    }
  }

  const topContent = (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-wrap gap-3">
        <Select
          label="Status"
          placeholder="All Status"
          selectedKeys={new Set([selectedActive])}
          onSelectionChange={(keys) => {
            const selected = Array.from(keys as Set<string>)[0] as ActiveFilter
            onActiveChange(selected || 'ALL')
          }}
          radius="lg"
          size="sm"
          className="w-40"
        >
          {ACTIVE_OPTIONS.map((option) => (
            <SelectItem key={option.key}>{option.label}</SelectItem>
          ))}
        </Select>
      </div>
    </div>
  )

  return (
    <DataTable
      columns={columns}
      data={variants}
      renderCell={renderCell}
      isLoading={isLoading}
      emptyContent="No variants found. Add your first variant to get started."
      enableSearch={false}
      topContent={topContent}
    />
  )
}
