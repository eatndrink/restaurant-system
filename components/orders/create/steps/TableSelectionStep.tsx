"use client"

import type { useOrderCreation } from "../useOrderCreation"

import { Button } from "@heroui/button"
import { Select, SelectItem } from "@heroui/select"
import { ArrowRight, CheckCircle, Clock, XCircle } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"

import { useTables } from "@/lib/client/queries/table.query"

interface TableSelectionStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
}

export function TableSelectionStep({ orderCreation }: TableSelectionStepProps) {
  const { data: tables, isLoading, error } = useTables()

  const handleContinue = () => {
    if (orderCreation.canProceed) {
      orderCreation.nextStep()
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return <CheckCircle size={16} weight="fill" className="text-success" />
      case 'OCCUPIED':
        return <XCircle size={16} weight="fill" className="text-danger" />
      case 'RESERVED':
        return <Clock size={16} weight="fill" className="text-warning" />
      default:
        return null
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'Available'
      case 'OCCUPIED':
        return 'Occupied'
      case 'RESERVED':
        return 'Reserved'
      case 'CLEANING':
        return 'Cleaning'
      case 'OUT_OF_ORDER':
        return 'Out of Order'
      default:
        return status
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 px-6 py-8 space-y-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h3 className="text-2xl font-bold mb-2">Select Table</h3>
            <p className="text-default-500">Choose an available table for this dine-in order</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner size="lg" label="Loading tables..." />
            </div>
          ) : error ? (
            <div className="p-6 rounded-lg bg-danger-50 border border-danger-200">
              <p className="text-danger text-center">Failed to load tables. Please try again.</p>
            </div>
          ) : !tables || tables.length === 0 ? (
            <div className="p-6 rounded-lg bg-warning-50 border border-warning-200">
              <p className="text-warning text-center">No tables available. Please add tables in settings.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">
                Table <span className="text-danger">*</span>
              </p>
              <Select
                label="Select a table"
                placeholder="Choose a table"
                selectedKeys={orderCreation.tableId ? [orderCreation.tableId] : []}
                onSelectionChange={(keys) => {
                  const selectedId = Array.from(keys)[0] as string
                  orderCreation.setTableId(selectedId || '')
                }}
                radius="lg"
                size="lg"
                classNames={{
                  trigger: "bg-default-100",
                  value: "text-base",
                }}
              >
                {tables.map((table) => (
                  <SelectItem key={table.id}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{table.number}</span>
                        {table.name && (
                          <span className="text-sm text-default-500">{table.name}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-default-500">{table.capacity} seats</span>
                        {getStatusIcon(table.status)}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </Select>
              <p className="text-xs text-default-500">
                Only available tables are shown
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-default-200 bg-content1">
        <div className="flex justify-end max-w-2xl mx-auto">
          <Button
            color="primary"
            size="lg"
            radius="lg"
            endContent={<ArrowRight size={20} weight="bold" />}
            onPress={handleContinue}
            isDisabled={!orderCreation.canProceed || isLoading}
            className="font-semibold min-w-40"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
