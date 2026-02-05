"use client"

import { Input } from "@heroui/input"
import { Button } from "@heroui/button"
import { Table, MagnifyingGlass, Plus } from "@phosphor-icons/react"

interface TablesPageHeaderProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  onAddTable: () => void
}

export function TablesPageHeader({ searchQuery, onSearchChange, onAddTable }: TablesPageHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3 -ml-6 pl-6 py-2 pr-4 border border-l-transparent rounded-large bg-content1 rounded-l-none border-default-200">
        <Table size={32} weight="duotone" className="text-foreground" />
        <h1 className="text-2xl font-bold">Tables</h1>
      </div>
      <div className="flex items-center gap-4 flex-1 justify-end">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <Input
            placeholder="Search Table Number or Name"
            value={searchQuery}
            onValueChange={onSearchChange}
            startContent={<MagnifyingGlass size={20} className="text-default-400" />}
            radius="lg"
            classNames={{
              input: "text-sm",
              inputWrapper: "bg-default-100"
            }}
          />
        </div>

        <Button
          color="primary"
          startContent={<Plus size={20} weight="bold" />}
          radius="lg"
          className="font-semibold"
          onPress={onAddTable}
        >
          Add Table
        </Button>
      </div>
    </div>
  )
}
