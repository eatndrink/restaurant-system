"use client"

import type { Table, TableStatus, CreateTableRequest, UpdateTableRequest } from "@/lib/shared/types"

import { useState } from 'react'
import { Input } from "@heroui/input"
import { Select, SelectItem } from "@heroui/select"
import { Button } from "@heroui/button"

interface TableFormProps {
  initialData?: Table
  onSubmit: (data: CreateTableRequest | UpdateTableRequest) => Promise<void>
  isLoading?: boolean
}

const STATUS_OPTIONS: { key: TableStatus; label: string }[] = [
  { key: 'AVAILABLE', label: 'Available' },
  { key: 'OCCUPIED', label: 'Occupied' },
  { key: 'RESERVED', label: 'Reserved' },
  { key: 'CLEANING', label: 'Cleaning' },
  { key: 'OUT_OF_ORDER', label: 'Out of Order' },
]

export function TableForm({ initialData, onSubmit, isLoading }: TableFormProps) {
  const [formData, setFormData] = useState<CreateTableRequest | UpdateTableRequest>(
    initialData || {
      number: '',
      name: '',
      capacity: 2,
    }
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const newErrors: Record<string, string> = {}
    if (!formData.number) newErrors.number = 'Table number is required'
    if (formData.capacity && formData.capacity < 1) newErrors.capacity = 'Capacity must be at least 1'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit(formData)
    } catch {
      setErrors({ submit: 'Failed to save table' })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Table Number"
        placeholder="e.g., T1, A5"
        value={formData.number || ''}
        onValueChange={(value) => setFormData({ ...formData, number: value })}
        errorMessage={errors.number}
        isInvalid={!!errors.number}
        isRequired
        radius="lg"
      />

      <Input
        label="Table Name (Optional)"
        placeholder="e.g., Window Table"
        value={formData.name || ''}
        onValueChange={(value) => setFormData({ ...formData, name: value || null })}
        radius="lg"
      />

      <Input
        type="number"
        label="Capacity"
        placeholder="Number of seats"
        value={formData.capacity?.toString() || ''}
        onValueChange={(value) => setFormData({ ...formData, capacity: parseInt(value) || 0 })}
        errorMessage={errors.capacity}
        isInvalid={!!errors.capacity}
        isRequired
        radius="lg"
        min={1}
      />

      {initialData && 'status' in formData && (
        <Select
          label="Status"
          placeholder="Select status"
          selectedKeys={formData.status ? [formData.status] : []}
          onSelectionChange={(keys) => {
            const status = Array.from(keys)[0] as TableStatus
            setFormData({ ...formData, status })
          }}
          radius="lg"
        >
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.key}>{option.label}</SelectItem>
          ))}
        </Select>
      )}

      {errors.submit && (
        <p className="text-sm text-danger">{errors.submit}</p>
      )}

      <Button
        type="submit"
        color="primary"
        isLoading={isLoading}
        radius="lg"
        className="w-full font-semibold"
      >
        {initialData ? 'Update Table' : 'Create Table'}
      </Button>
    </form>
  )
}
