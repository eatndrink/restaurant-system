"use client"

import type { useOrderCreation } from "@/lib/client/hooks/orders"
import type { TableStatus } from "@/lib/shared/types/table.types"

import { useMemo, useCallback, useEffect, useRef } from "react"
import { Button } from "@heroui/button"
import { Kbd } from "@heroui/kbd"
import { RadioGroup, Radio } from "@heroui/radio"
import { Chip } from "@heroui/chip"
import { ArrowRightIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"
import { useHotkeys } from "react-hotkeys-hook"

import { useTables } from "@/lib/client/queries/table.query"
import { toast } from "@/lib/client/toast"
import { TABLE_STATUS_LABELS, TABLE_STATUS_COLORS } from "@/lib/shared/constants/table.constants"
import { useGridNavigation, useDynamicHotkeys, useResponsiveColumns } from "@/lib/client/hooks/hotkeys"

interface TableSelectionStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
}

// Table status icons configuration
const TABLE_STATUS_ICONS: Record<TableStatus, React.ReactNode> = {
  AVAILABLE: <CheckCircleIcon size={14} weight="fill" />,
  OCCUPIED: <XCircleIcon size={14} weight="fill" />,
  RESERVED: <ClockIcon size={14} weight="fill" />,
  CLEANING: null,
  OUT_OF_ORDER: null
}

export function TableSelectionStep({ orderCreation }: TableSelectionStepProps) {
  const { data: tables, isLoading, isFetching, error } = useTables()
  const hasAutoSelected = useRef(false)

  const availableTables = useMemo(() =>
    tables?.filter(t => t.status === 'AVAILABLE') ?? []
  , [tables])

  const handleContinue = () => {
    orderCreation.nextStep()
  }

  const selectTable = useCallback((table: { id: string; number: string }) => {
    orderCreation.setTable(table.id, `Table ${table.number}`)
  }, [orderCreation])

  useEffect(() => {
    if (availableTables.length > 0 && !orderCreation.tableId && !hasAutoSelected.current) {
      hasAutoSelected.current = true
      selectTable(availableTables[0])
    }
  }, [availableTables, orderCreation.tableId, selectTable])

  useEffect(() => {
    if (!orderCreation.tableId || !tables) return
    const selectedTable = tables.find(t => t.id === orderCreation.tableId)
    if (selectedTable && selectedTable.status !== 'AVAILABLE') {
      orderCreation.setTable('', '')
      toast.warning('Table unavailable', `Table ${selectedTable.number} is no longer available, please select another`)
    }
  }, [tables, orderCreation])

  const tableColumns = useResponsiveColumns([
    { minWidth: 1024, columns: 3 },
    { minWidth: 768, columns: 2 },
    { minWidth: 0, columns: 1 },
  ])

  const { focusedIndex } = useGridNavigation({
    totalItems: availableTables.length,
    columns: tableColumns,
    enabled: !isLoading && availableTables.length > 0,
    onSelect: (index) => {
      const table = availableTables[index]
      if (table) {
        selectTable(table)
        orderCreation.nextStep()
      }
    },
  })

  useDynamicHotkeys({
    items: availableTables,
    onSelect: (id) => {
      const table = availableTables.find(t => t.id === id)
      if (table) selectTable(table)
    },
    enabled: !isLoading,
  })

  useHotkeys('enter', handleContinue, { enableOnFormTags: false, enabled: !!orderCreation.tableId })

  const getStatusColor = (status: string) =>
    TABLE_STATUS_COLORS[status as TableStatus] ?? 'default'

  const getStatusIcon = (status: string) =>
    TABLE_STATUS_ICONS[status as TableStatus] ?? null

  const getStatusLabel = (status: string) =>
    TABLE_STATUS_LABELS[status as TableStatus] ?? status

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold mb-1">Select Table</h3>
              {isFetching && !isLoading && (
                <Spinner size="sm" variant="wave" />
              )}
            </div>
            <p className="text-sm text-default-500">Choose an available table for this dine-in order</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner size="lg" label="Loading tables..." variant="wave" />
            </div>
          ) : error ? (
            <div className="p-4 rounded-lg bg-danger-50 border border-danger-200">
              <p className="text-danger text-sm text-center">Failed to load tables. Please try again.</p>
            </div>
          ) : !tables || tables.length === 0 ? (
            <div className="p-4 rounded-lg bg-warning-50 border border-warning-200">
              <p className="text-warning text-sm text-center">No tables available. Please add tables in settings.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-foreground">
                  Table <span className="text-danger">*</span>
                </p>
                <div className="flex items-center gap-1 text-xs text-default-400">
                  <Kbd>←</Kbd><Kbd>→</Kbd><Kbd>↑</Kbd><Kbd>↓</Kbd> to navigate
                </div>
              </div>
              <RadioGroup
                value={orderCreation.tableId}
                onValueChange={(id) => {
                  const selectedTable = tables.find(t => t.id === id)
                  const displayName = `Table ${selectedTable?.number}`
                  orderCreation.setTable(id, displayName)
                }}
                classNames={{
                  wrapper: "gap-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
                }}
              >
                {tables.map((table) => {
                  const isAvailable = table.status === 'AVAILABLE'
                  const availableIndex = availableTables.findIndex(t => t.id === table.id)
                  const isFocused = isAvailable && availableIndex === focusedIndex

                  return (
                    <Radio
                      key={table.id}
                      value={table.id}
                      isDisabled={!isAvailable}
                      classNames={{
                        base: `inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-lg gap-3 p-3 border-2 data-[selected=true]:border-primary ${!isAvailable ? 'opacity-60 border-default-200' : ''} ${isFocused ? 'border-primary ring-2 ring-primary/30' : 'border-default-200'}`,
                        label: "text-sm font-medium",
                      }}
                    >
                      <div className="flex flex-col gap-1.5 w-full">
                        <div className="flex items-start justify-between w-full">
                          <div className="flex items-start gap-1.5 flex-col justify-center">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-sm">{table.number}</span>
                              {table.hotkey && <Kbd>{table.hotkey.toUpperCase()}</Kbd>}
                            </div>
                            {table.name && (
                              <span className="text-xs text-default-500 w-20 line-clamp-1">({table.name})</span>
                            )}
                          </div>
                          <Chip
                            size="sm"
                            variant="flat"
                            color={getStatusColor(table.status) as any}
                            startContent={getStatusIcon(table.status)}
                            classNames={{
                              base: "h-5 px-1",
                              content: "text-xs px-0.5"
                            }}
                          >
                            {getStatusLabel(table.status)}
                          </Chip>
                        </div>
                        <span className="text-xs text-default-400">{table.capacity} seats</span>
                      </div>
                    </Radio>
                  )
                })}
              </RadioGroup>
              <p className="text-xs text-default-500">
                Select an available table to continue
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Footer Actions */}
      <div className="px-6 py-3 border-t border-default-200 bg-content1 flex-shrink-0">
        <div className="flex justify-end max-w-2xl mx-auto">
          <Button
            color="primary"
            size="md"
            radius="lg"
            endContent={<ArrowRightIcon size={18} weight="bold" />}
            onPress={handleContinue}
            isDisabled={isLoading || !orderCreation.tableId}
            className="font-semibold"
          >
            Continue <Kbd className="ml-1">↵</Kbd>
          </Button>
        </div>
      </div>
    </div>
  )
}
