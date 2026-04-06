"use client"

import type { ReportCategory } from "@/lib/shared/types"

import { useState, useRef } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"
import { Switch } from "@heroui/switch"
import { Divider } from "@heroui/divider"
import { PlusIcon, TrashIcon, PencilSimpleIcon, CheckIcon, XIcon, TagIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"

import {
  useReportCategories,
  useCreateReportCategory,
  useUpdateReportCategory,
  useDeleteReportCategory,
} from "@/lib/client/queries/report-category.query"

interface ReportCategoryDrawerProps {
  isOpen: boolean
  onOpenChange: () => void
}

export function ReportCategoryDrawer({ isOpen, onOpenChange }: ReportCategoryDrawerProps) {
  const { data: categories, isLoading } = useReportCategories()
  const createMutation = useCreateReportCategory()
  const updateMutation = useUpdateReportCategory()
  const deleteMutation = useDeleteReportCategory()

  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const handleCreate = async () => {
    if (!newName.trim()) return
    try {
      await createMutation.mutateAsync({ name: newName.trim() })
      setNewName("")
    } catch {
      // handled by mutation
    }
  }

  const handleUpdate = async (category: ReportCategory) => {
    if (!editName.trim()) return
    try {
      await updateMutation.mutateAsync({ id: category.id, data: { name: editName.trim() } })
      setEditingId(null)
    } catch {
      // handled by mutation
    }
  }

  const handleToggleActive = async (category: ReportCategory) => {
    try {
      await updateMutation.mutateAsync({ id: category.id, data: { isActive: !category.isActive } })
    } catch {
      // handled by mutation
    }
  }

  const handleDelete = async (category: ReportCategory) => {
    if (confirm(`Delete "${category.name}"? Ingredients using this category will become uncategorized.`)) {
      try {
        await deleteMutation.mutateAsync(category.id)
      } catch {
        // handled by mutation
      }
    }
  }

  const startEditing = (category: ReportCategory) => {
    setEditingId(category.id)
    setEditName(category.name)
  }

  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange} size="sm">
      <DrawerContent>
        {() => (
          <>
            <DrawerHeader className="flex items-center gap-2">
              <TagIcon size={20} weight="duotone" />
              Report Categories
            </DrawerHeader>
            <Divider />
            <DrawerBody className="gap-3">
              {/* Add new category */}
              <div className="flex gap-2">
                <Input
                  ref={inputRef}
                  size="sm"
                  radius="lg"
                  placeholder="New category name..."
                  value={newName}
                  onValueChange={setNewName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreate()
                  }}
                />
                <Button
                  isIconOnly
                  size="sm"
                  radius="lg"
                  color="primary"
                  isDisabled={!newName.trim()}
                  isLoading={createMutation.isPending}
                  onPress={handleCreate}
                >
                  <PlusIcon size={16} weight="bold" />
                </Button>
              </div>

              <Divider />

              {/* Category list */}
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Spinner size="sm" variant="wave" />
                </div>
              ) : categories && categories.length > 0 ? (
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center gap-2 rounded-lg border border-default-200 px-3 py-2"
                    >
                      {editingId === category.id ? (
                        <>
                          <Input
                            size="sm"
                            radius="lg"
                            value={editName}
                            onValueChange={setEditName}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleUpdate(category)
                              if (e.key === 'Escape') setEditingId(null)
                            }}
                            className="flex-1"
                          />
                          <Button
                            isIconOnly
                            size="sm"
                            variant="flat"
                            color="success"
                            onPress={() => handleUpdate(category)}
                            isLoading={updateMutation.isPending}
                          >
                            <CheckIcon size={14} weight="bold" />
                          </Button>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="flat"
                            onPress={() => setEditingId(null)}
                          >
                            <XIcon size={14} weight="bold" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className={`flex-1 text-sm ${!category.isActive ? 'text-default-400 line-through' : ''}`}>
                            {category.name}
                          </span>
                          <Switch
                            size="sm"
                            isSelected={category.isActive}
                            onValueChange={() => handleToggleActive(category)}
                          />
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            onPress={() => startEditing(category)}
                          >
                            <PencilSimpleIcon size={14} />
                          </Button>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            color="danger"
                            onPress={() => handleDelete(category)}
                          >
                            <TrashIcon size={14} />
                          </Button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-default-300">
                  <TagIcon size={32} weight="duotone" />
                  <p className="text-sm mt-2">No report categories yet</p>
                  <p className="text-xs text-default-400">Create categories to group ingredients in reports</p>
                </div>
              )}
            </DrawerBody>
            <DrawerFooter>
              <p className="text-xs text-default-400">
                Assign categories to ingredients to group them in daily report printouts.
              </p>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
