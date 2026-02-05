"use client"

import type { Table, TableStatus } from "@/lib/shared/types/table.types"

import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Select, SelectItem } from "@heroui/select"
import { Divider } from "@heroui/divider"
import { Spinner } from "@heroui/spinner"
import { Users, Receipt, Clock, CurrencyCircleDollar } from "@phosphor-icons/react"
import { useEffect, useState } from "react"

import { TABLE_STATUS_LABELS, TABLE_STATUS_COLORS } from "@/lib/shared/constants/table.constants"
import { useTable, useUpdateTableStatus } from "@/lib/client/queries/table.query"


interface TableDetailsDrawerProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    table: Table | null
}

export function TableDetailsDrawer({ isOpen, onOpenChange, table }: TableDetailsDrawerProps) {
    const { data: fullTable, isLoading } = useTable(table?.id || "")
    const updateStatus = useUpdateTableStatus()

    // Local state for status selection to allow optimistic UI feel or confirmation
    const [selectedStatus, setSelectedStatus] = useState<string>("")

    useEffect(() => {
        if (fullTable) {
            setSelectedStatus(fullTable.status)
        }
    }, [fullTable])

    const handleStatusChange = (keys: any) => {
        const newStatus = Array.from(keys)[0] as TableStatus
        if (newStatus && fullTable) {
            setSelectedStatus(newStatus)
            updateStatus.mutate({ id: fullTable.id, status: newStatus })
        }
    }

    const renderOrderInfo = () => {
        if (!fullTable?.currentOrder) {
            return (
                <div className="py-8 text-center text-default-400 bg-default-50 rounded-lg border border-dashed border-default-200">
                    <Receipt size={32} className="mx-auto mb-2 opacity-50" />
                    <p>No active order</p>
                </div>
            )
        }

        const { currentOrder } = fullTable

        return (
            <div className="space-y-4">
                <h4 className="text-medium font-semibold">Active Order</h4>
                <div className="bg-default-50 p-4 rounded-lg border border-default-100 space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-small text-default-500">Order #</span>
                        <span className="font-medium">{currentOrder.orderNumber}</span>
                    </div>
                    <Divider />
                    <div className="flex justify-between items-center">
                        <span className="text-small text-default-500">Customer</span>
                        <span className="font-medium">{currentOrder.customerName || "Walk-in"}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-small text-default-500">Items</span>
                        <span className="font-medium">{currentOrder.itemCount} items</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-small text-default-500">Time</span>
                        <span className="font-medium">
                            <div className="flex items-center gap-1">
                                <Clock size={14} />
                                {new Date(currentOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </span>
                    </div>
                    <Divider />
                    <div className="flex justify-between items-center pt-1">
                        <span className="text-small font-semibold">Total</span>
                        <span className="text-large font-bold text-primary">
                            <div className="flex items-center gap-1">
                                <CurrencyCircleDollar size={20} />
                                {currentOrder.total.toFixed(2)}
                            </div>
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <Button variant="flat" color="primary" fullWidth>
                        View Order
                    </Button>
                    <Button variant="solid" color="secondary" fullWidth>
                        Add Items
                    </Button>
                </div>
            </div>
        )
    }

    if (!table) return null

    return (
        <Drawer isOpen={isOpen} onOpenChange={onOpenChange} size="md" placement="right">
            <DrawerContent>
                {(onClose) => (
                    <>
                        <DrawerHeader className="flex flex-col gap-1 border-b border-default-100">
                            <h2 className="text-xl font-bold">Table {table.number}</h2>
                            {table.name && <p className="text-small text-default-500">{table.name}</p>}
                        </DrawerHeader>

                        <DrawerBody className="pt-6 gap-6">
                            {isLoading ? (
                                <div className="flex justify-center py-10">
                                    <Spinner size="lg" variant="wave" />
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-default-50 p-3 rounded-lg">
                                            <p className="text-xs text-default-500 mb-1">Status</p>
                                            <Select
                                                selectedKeys={[selectedStatus]}
                                                onSelectionChange={handleStatusChange}
                                                variant="flat"
                                                size="sm"
                                                classNames={{
                                                    trigger: "bg-white shadow-sm",
                                                    value: `font-semibold text-${TABLE_STATUS_COLORS[selectedStatus as TableStatus]}`
                                                }}
                                                aria-label="Table Status"
                                            >
                                                {Object.entries(TABLE_STATUS_LABELS).map(([key, label]) => (
                                                    <SelectItem key={key} textValue={label}>
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-2 h-2 rounded-full bg-${TABLE_STATUS_COLORS[key as TableStatus]}-500`} />
                                                            {label}
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </Select>
                                        </div>

                                        <div className="bg-default-50 p-3 rounded-lg flex flex-col justify-center">
                                            <p className="text-xs text-default-500 mb-1">Capacity</p>
                                            <div className="flex items-center gap-2 font-semibold">
                                                <Users size={20} className="text-default-400" />
                                                {table.capacity} Seats
                                            </div>
                                        </div>
                                    </div>

                                    <Divider />

                                    {renderOrderInfo()}
                                </>
                            )}
                        </DrawerBody>

                        <DrawerFooter className="border-t border-default-100">
                            <Button color="danger" variant="light" onPress={onClose}>
                                Close
                            </Button>
                            <Button
                                color="primary"
                                onPress={onClose}
                                isDisabled={updateStatus.isPending}
                            >
                                Done
                            </Button>
                        </DrawerFooter>
                    </>
                )}
            </DrawerContent>
        </Drawer>
    )
}
