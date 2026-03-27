"use client"

import type { DeliveryZone } from "@/lib/shared/types/order.types"
import type { useOrderCreation } from "@/lib/client/hooks/orders"

import { useMemo, useEffect, useRef, useCallback } from "react"
import { Button } from "@heroui/button"
import { Input, Textarea } from "@heroui/input"
import { Kbd } from "@heroui/kbd"
import { Chip } from "@heroui/chip"
import { Tab, Tabs } from "@heroui/tabs"
import { Spinner } from "@heroui/spinner"
import { ArrowRightIcon, MapPinIcon, MapPinAreaIcon, CheckCircleIcon } from "@phosphor-icons/react"
import { useHotkeys } from "react-hotkeys-hook"

import { ResponsibleStaffField } from "../../ResponsibleStaffField"

import { useTables } from "@/lib/client/queries/table.query"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useFormStepKeyboard, useGridNavigation, useResponsiveColumns, useDynamicHotkeys } from "@/lib/client/hooks/hotkeys"
import { toast } from "@/lib/client/toast"

interface CustomerDetailsStepProps {
  orderCreation: ReturnType<typeof useOrderCreation>
}

export function CustomerDetailsStep({ orderCreation }: CustomerDetailsStepProps) {
  const { hasPermission } = usePermissions()
  const canAssignResponsibleStaff = hasPermission('orders.manage')
  const isDineIn = orderCreation.orderType === 'DINE_IN'
  const isDelivery = orderCreation.orderType === 'DELIVERY'

  const handleContinue = () => {
    orderCreation.nextStep()
  }

  // Refs for field focus shortcuts
  const nameInputRef = useRef<HTMLInputElement>(null)
  const phoneInputRef = useRef<HTMLInputElement>(null)
  const addressInputRef = useRef<HTMLTextAreaElement>(null)
  const continueButtonRef = useRef<HTMLButtonElement>(null)

  const { fieldKeyDown, containerProps } = useFormStepKeyboard({
    onContinue: handleContinue,
    continueButtonRef,
  })

  const deliveryChargeRef = useRef<HTMLInputElement>(null)

  // Field-focus shortcuts (Shift+key to avoid conflicts with dynamic staff hotkeys)
  useHotkeys('shift+n', () => nameInputRef.current?.focus(), { enableOnFormTags: false, preventDefault: true })
  useHotkeys('shift+p', () => phoneInputRef.current?.focus(), { enableOnFormTags: false, preventDefault: true })
  useHotkeys('shift+a', () => addressInputRef.current?.focus(), { enableOnFormTags: false, preventDefault: true, enabled: isDelivery })

  // Delivery zone shortcuts
  useHotkeys('shift+i', () => orderCreation.setDeliveryZone('IN_CITY'), { enableOnFormTags: false, preventDefault: true, enabled: isDelivery })
  useHotkeys('shift+o', () => orderCreation.setDeliveryZone('OUT_OF_CITY'), { enableOnFormTags: false, preventDefault: true, enabled: isDelivery })

  // Delivery charge focus
  useHotkeys('shift+c', () => {
    deliveryChargeRef.current?.focus()
    deliveryChargeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, { enableOnFormTags: false, preventDefault: true, enabled: isDelivery })

  // Table selection for DINE_IN
  const { data: tables, isLoading: tablesLoading, isFetching: tablesFetching } = useTables()
  const hasAutoSelected = useRef(false)

  const availableTables = useMemo(() =>
    tables?.filter(t => t.status === 'AVAILABLE') ?? []
  , [tables])

  const selectTable = useCallback((table: { id: string; number: string }) => {
    orderCreation.setTable(table.id, `Table ${table.number}`)
  }, [orderCreation])

  // Table grid navigation (DINE_IN only)
  const tableColumns = useResponsiveColumns([
    { minWidth: 768, columns: 5 },
    { minWidth: 0, columns: 3 },
  ])

  const { focusedIndex } = useGridNavigation({
    totalItems: availableTables.length,
    columns: tableColumns,
    enabled: isDineIn && !tablesLoading && availableTables.length > 0,
    onSelect: (index) => {
      const table = availableTables[index]
      if (table) selectTable(table)
    },
  })

  // Table dynamic hotkeys (single-letter cycling)
  useDynamicHotkeys({
    items: availableTables,
    onSelect: (id) => {
      const table = availableTables.find(t => t.id === id)
      if (table) selectTable(table)
    },
    enabled: isDineIn && !tablesLoading,
  })

  // Auto-select first available table
  useEffect(() => {
    if (!isDineIn) return
    if (availableTables.length > 0 && !orderCreation.tableId && !hasAutoSelected.current) {
      hasAutoSelected.current = true
      selectTable(availableTables[0])
    }
  }, [isDineIn, availableTables, orderCreation.tableId, selectTable])

  // Clear selection if table becomes unavailable
  useEffect(() => {
    if (!isDineIn || !orderCreation.tableId || !tables) return
    const selectedTable = tables.find(t => t.id === orderCreation.tableId)
    if (selectedTable && selectedTable.status !== 'AVAILABLE') {
      orderCreation.setTable('', '')
      toast.warning('Table unavailable', `Table ${selectedTable.number} is no longer available, please select another`)
    }
  }, [isDineIn, tables, orderCreation])

  // Scroll selected chip into view
  const tableContainerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isDineIn || !orderCreation.tableId) return
    const container = tableContainerRef.current
    if (!container) return
    const selectedChip = container.querySelector('[data-selected="true"]')
    if (selectedChip) {
      selectedChip.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [isDineIn, orderCreation.tableId])

  return (
    <div className="flex flex-col h-full" {...containerProps}>
      {/* Scrollable Content */}
      <div className="flex-1 px-6 py-4 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-4">
          <div>
            <h3 className="mb-1 text-lg font-bold">Customer Details</h3>
            <p className="text-sm text-default-500">Add customer info, assign staff, and configure order details</p>
          </div>

          {/* Keyboard Shortcuts Hints */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-default-400">
            <span className="flex items-center gap-1"><Kbd>⇧N</Kbd> Name</span>
            <span className="flex items-center gap-1"><Kbd>⇧P</Kbd> Phone</span>
            {isDineIn && (
              <span className="flex items-center gap-1"><Kbd>←→↑↓</Kbd> Tables</span>
            )}
            {isDelivery && (
              <>
                <span className="flex items-center gap-1"><Kbd>⇧A</Kbd> Address</span>
                <span className="flex items-center gap-1"><Kbd>⇧I</Kbd> In-City</span>
                <span className="flex items-center gap-1"><Kbd>⇧O</Kbd> Out-City</span>
                <span className="flex items-center gap-1"><Kbd>⇧C</Kbd> Charge</span>
              </>
            )}
            <span className="flex items-center gap-1"><Kbd>⇧Tab</Kbd> Back</span>
          </div>

          {/* Customer Name */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Customer Name <span className="font-normal text-default-400">(Optional)</span>
            </p>
            <Input
              ref={nameInputRef}
              placeholder="Enter customer name"
              value={orderCreation.customerName}
              onValueChange={orderCreation.setCustomerName}
              onKeyDown={fieldKeyDown}
              radius="lg"
            />
          </div>

          {/* Customer Phone */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">
              Customer Number{" "}
              {isDelivery ? (
                <span className="text-danger">*</span>
              ) : (
                <span className="font-normal text-default-400">(Optional)</span>
              )}
            </p>
            <Input
              ref={phoneInputRef}
              type="number"
              placeholder="Enter customer phone number"
              value={orderCreation.customerPhone}
              onValueChange={orderCreation.setCustomerPhone}
              onKeyDown={fieldKeyDown}
              radius="lg"
            />
          </div>

          {/* Responsible Staff */}
          {canAssignResponsibleStaff && (
            <ResponsibleStaffField
              value={orderCreation.responsibleUserId ? {
                id: orderCreation.responsibleUserId,
                name: orderCreation.responsibleUserName,
                avatar: orderCreation.responsibleUserAvatar,
                staffCode: orderCreation.responsibleUserStaffCode,
                hotkey: null,
              } : null}
              onChange={orderCreation.setResponsibleStaff}
              isEditable
              helperText="Optional. Pick the waiter, cashier, or delivery staff who should own this order operationally."
            />
          )}

          {/* Table Selection Chips — DINE_IN only */}
          {isDineIn && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-foreground">
                  Table <span className="text-danger">*</span>
                </p>
                {tablesFetching && !tablesLoading && (
                  <Spinner size="sm" variant="wave" />
                )}
              </div>

              {tablesLoading ? (
                <div className="flex items-center gap-2 py-2">
                  <Spinner size="sm" variant="wave" />
                  <span className="text-xs text-default-400">Loading tables...</span>
                </div>
              ) : !tables || tables.length === 0 ? (
                <div className="p-3 border rounded-lg bg-warning-50 border-warning-200">
                  <p className="text-xs text-center text-warning">No tables available. Please add tables in settings.</p>
                </div>
              ) : (
                <div
                  ref={tableContainerRef}
                  className="flex flex-wrap gap-2 p-1 overflow-y-auto max-h-40"
                >
                  {tables.map((table) => {
                    const isAvailable = table.status === 'AVAILABLE'
                    const isSelected = orderCreation.tableId === table.id
                    const availableIndex = availableTables.findIndex(t => t.id === table.id)
                    const isFocused = isAvailable && availableIndex === focusedIndex

                    return (
                      <Chip
                        key={table.id}
                        variant={isSelected ? "solid" : "flat"}
                        color={isSelected ? "primary" : "default"}
                        size="md"
                        className={[
                          isAvailable ? "cursor-pointer" : "opacity-40 cursor-not-allowed",
                          isFocused ? "ring-2 ring-primary/30" : "",
                        ].join(" ")}
                        data-selected={isSelected ? "true" : undefined}
                        endContent={table.hotkey ? <Kbd className="ml-1">{table.hotkey.toUpperCase()}</Kbd> : undefined}
                        onClick={() => {
                          if (isAvailable) selectTable(table)
                        }}
                      >
                        {table.number}
                        {table.name ? ` (${table.name})` : ''}
                      </Chip>
                    )
                  })}
                </div>
              )}
              <p className="text-xs text-default-500">
                Select an available table for this dine-in order
              </p>
            </div>
          )}

          {/* Delivery Fields — DELIVERY only */}
          {isDelivery && (
            <>
              {/* Delivery Zone Toggle */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Delivery Zone <span className="text-danger">*</span>
                </p>
                <Tabs
                  selectedKey={orderCreation.deliveryZone}
                  onSelectionChange={(key) => orderCreation.setDeliveryZone(key as DeliveryZone)}
                  variant="bordered"
                  radius="lg"
                  size="md"
                  fullWidth
                  classNames={{
                    tabList: "bg-default-100/50",
                    cursor: orderCreation.deliveryZone === "IN_CITY" ? "bg-success-50" : "bg-warning-50",
                  }}
                >
                  <Tab
                    key="IN_CITY"
                    title={
                      <div className="flex items-center gap-1.5">
                        <MapPinIcon size={16} weight="duotone" className={orderCreation.deliveryZone === "IN_CITY" ? "text-success" : ""} />
                        <span className={orderCreation.deliveryZone === "IN_CITY" ? "text-success-700 font-semibold" : ""}>In-City</span>
                      </div>
                    }
                  />
                  <Tab
                    key="OUT_OF_CITY"
                    title={
                      <div className="flex items-center gap-1.5">
                        <MapPinAreaIcon size={16} weight="duotone" className={orderCreation.deliveryZone === "OUT_OF_CITY" ? "text-warning-600" : ""} />
                        <span className={orderCreation.deliveryZone === "OUT_OF_CITY" ? "text-warning-700 font-semibold" : ""}>Out-of-City</span>
                      </div>
                    }
                  />
                </Tabs>

                {orderCreation.deliveryZone === "IN_CITY" && (
                  <Chip
                    startContent={<CheckCircleIcon size={14} weight="fill" />}
                    variant="flat"
                    color="success"
                    size="sm"
                    classNames={{ content: "font-medium" }}
                  >
                    Free Delivery
                  </Chip>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Delivery Address <span className="font-normal text-default-400">(Optional)</span>
                </p>
                <Textarea
                  ref={addressInputRef}
                  placeholder="Enter delivery address"
                  value={orderCreation.customerAddress}
                  onValueChange={orderCreation.setCustomerAddress}
                  onKeyDown={fieldKeyDown}
                  radius="lg"
                  minRows={3}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  Delivery Charge{" "}
                  {orderCreation.deliveryZone === "IN_CITY" ? (
                    <span className="font-normal text-success">(Free — In-City)</span>
                  ) : (
                    <span className="font-normal text-default-400">(Optional — required at payment)</span>
                  )}
                </p>
                <Input
                  ref={deliveryChargeRef}
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder={orderCreation.deliveryZone === "IN_CITY" ? "Free delivery" : "Enter delivery charge"}
                  value={orderCreation.deliveryCharge}
                  onValueChange={orderCreation.setDeliveryCharge}
                  onKeyDown={fieldKeyDown}
                  radius="lg"
                  startContent={<span className="text-default-400">Rs</span>}
                  isDisabled={orderCreation.deliveryZone === "IN_CITY"}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Fixed Footer Actions */}
      <div className="flex-shrink-0 px-6 py-3 border-t border-default-200 bg-content1">
        <div className="flex justify-end max-w-2xl mx-auto">
          <Button
            ref={continueButtonRef}
            color="primary"
            size="md"
            radius="lg"
            endContent={<ArrowRightIcon size={18} weight="bold" />}
            onPress={handleContinue}
            className="font-semibold"
          >
            Continue <Kbd>↵</Kbd>
          </Button>
        </div>
      </div>
    </div>
  )
}
