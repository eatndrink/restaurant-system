"use client"

import type { Table, TableStatus } from "@/lib/shared/types/table.types"

import { useState, useMemo } from "react"
import { useDisclosure } from "@heroui/use-disclosure"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody } from "@heroui/card"
import { Button } from "@heroui/button"
import { Plus } from "@phosphor-icons/react"

import { useTables } from "@/lib/client/queries/table.query"
import { TableCard } from "@/components/tables/TableCard"
import { TableFilters } from "@/components/tables/TableFilters"
import { TableDetailsDrawer } from "@/components/tables/TableDetailsDrawer"

export default function TablesPage() {
  const [selectedStatus, setSelectedStatus] = useState<TableStatus | "ALL">("ALL")
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const { data: tables, isLoading, error } = useTables()

  const filteredTables = useMemo(() => {
    if (!tables) return []
    if (selectedStatus === "ALL") return tables
    return tables.filter(table => table.status === selectedStatus)
  }, [tables, selectedStatus])

  const handleTableClick = (table: Table) => {
    setSelectedTable(table)
    onOpen()
  }

  const handleDrawerOpenChange = (open: boolean) => {
    onOpenChange()
    if (!open) {
      setTimeout(() => setSelectedTable(null), 300) // Clear after animation
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <Spinner size="lg" label="Loading tables..." />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="m-6">
        <CardBody className="py-8 text-center text-danger">
          Failed to load tables. Please try again later.
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="p-6 h-[calc(100vh-64px)] overflow-y-auto">
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-default-900">Tables</h1>
            <p className="text-default-500">Manage restaurant tables and status</p>
          </div>
          <Button color="primary" startContent={<Plus weight="bold" />}>
            Add Table
          </Button>
        </div>

        <TableFilters
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          tables={tables || []}
        />

        {filteredTables.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredTables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                onClick={handleTableClick}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-default-400">
            <p className="text-lg font-medium">No tables found</p>
            <p className="text-sm">Adjust your filters or add a new table</p>
          </div>
        )}
      </div>

      <TableDetailsDrawer
        isOpen={isOpen}
        onOpenChange={handleDrawerOpenChange}
        table={selectedTable}
      />
    </div>
  )
}
