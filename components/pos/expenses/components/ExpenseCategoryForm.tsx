"use client"

import type { ExpenseCategory, CreateExpenseCategoryRequest } from "@/lib/shared/types"

import { useState } from "react"
import { Input } from "@heroui/input"
import { Button } from "@heroui/button"

interface ExpenseCategoryFormProps {
  initialData?: ExpenseCategory
  onSubmit: (data: CreateExpenseCategoryRequest) => void
  isLoading?: boolean
}

export function ExpenseCategoryForm({ initialData, onSubmit, isLoading }: ExpenseCategoryFormProps) {
  const [name, setName] = useState(initialData?.name ?? "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onSubmit({ name: name.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Category Name"
        placeholder="e.g. Utilities, Rent, Supplies"
        value={name}
        onValueChange={setName}
        isRequired
        radius="lg"
        variant="flat"
      />

      <div className="flex justify-end">
        <Button
          type="submit"
          color="primary"
          radius="lg"
          isLoading={isLoading}
          isDisabled={!name.trim()}
        >
          {initialData ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  )
}
