"use client"

import type { ExpenseCategory } from "@/lib/shared/types"

import React from "react"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { EyeIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"

interface RenderCategoryCellOptions {
  onView?: (category: ExpenseCategory) => void
  onEdit?: (category: ExpenseCategory) => void
  onDelete?: (category: ExpenseCategory) => void
  canEdit?: boolean
  canDelete?: boolean
}

export const renderExpenseCategoryCell = (
  category: ExpenseCategory,
  columnKey: string,
  options: RenderCategoryCellOptions = {},
): React.ReactNode => {
  switch (columnKey) {
    case "name":
      return <span className="font-medium">{category.name}</span>

    case "isDefault":
      return category.isDefault ? (
        <Chip size="sm" variant="flat" color="primary">Default</Chip>
      ) : (
        <Chip size="sm" variant="flat" color="default">Custom</Chip>
      )

    case "isActive":
      return (
        <Chip
          size="sm"
          variant="flat"
          color={category.isActive ? 'success' : 'default'}
        >
          {category.isActive ? 'Active' : 'Inactive'}
        </Chip>
      )

    case "actions":
      return (
        <div className="flex items-center gap-1 justify-end">
          <Button
            isIconOnly
            variant="light"
            size="sm"
            onPress={() => options.onView?.(category)}
          >
            <EyeIcon size={16} />
          </Button>
          {options.canEdit && (
            <Button
              isIconOnly
              variant="light"
              size="sm"
              onPress={() => options.onEdit?.(category)}
            >
              <PencilSimpleIcon size={16} />
            </Button>
          )}
          {options.canDelete && (
            <Button
              isIconOnly
              variant="light"
              size="sm"
              color="danger"
              onPress={() => options.onDelete?.(category)}
            >
              <TrashIcon size={16} />
            </Button>
          )}
        </div>
      )

    default:
      return "—"
  }
}
