import type { CreateOrderItemInput, OrderStatus } from "@/lib/shared/types"

import { useState, useMemo } from "react"

import { useOrderCreation } from "./useOrderCreation"

import { useOrder, useUpdateOrderItems, useUpdateOrderStatus } from "@/lib/client/queries/order.query"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { getValidTransitions } from "@/lib/shared/utils/workflow.utils"
import { logger } from "@/lib/shared/utils/logger"

export function useOrderDetailsDrawer(orderId: string | null) {
  const [isAddingItems, setIsAddingItems] = useState(false)

  const { data: order, isLoading, error } = useOrder(orderId || "")
  const { tenantSettings } = useAuthStore()

  const updateItemsMutation = useUpdateOrderItems()
  const updateStatusMutation = useUpdateOrderStatus()

  const orderCreation = useOrderCreation({
    taxRate: tenantSettings?.taxRate ?? 0.12,
    serviceCharge: tenantSettings?.serviceCharge ?? 0.1
  })

  const workflowTemplate = tenantSettings?.workflowTemplate ?? "STANDARD"

  const validNextStatuses = useMemo(() => {
    if (!order) return []
    return getValidTransitions(order.status, workflowTemplate)
  }, [order, workflowTemplate])

  const handleAddItems = () => {
    if (order) {
      orderCreation.initializeFromOrderItems(order.items)
    }
    setIsAddingItems(true)
  }

  const handleCancelAddItems = () => {
    setIsAddingItems(false)
    orderCreation.reset()
  }

  const handleConfirmAddItems = async () => {
    if (!order) return

    const selectedItems = Array.from(orderCreation.items.values()).map((item): CreateOrderItemInput => ({
      productVariantId: item.selectedVariant.id,
      quantity: item.quantity,
      notes: item.notes
    }))

    try {
      await updateItemsMutation.mutateAsync({
        id: order.id,
        data: { items: selectedItems }
      })
      setIsAddingItems(false)
      orderCreation.reset()
    } catch (error) {
      logger.error("Failed to update items:", error)
    }
  }

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (!order || quantity < 1) return

    const updatedItems = order.items.map((item): CreateOrderItemInput =>
      item.id === itemId
        ? { productVariantId: item.productVariantId, quantity, notes: item.notes }
        : { productVariantId: item.productVariantId, quantity: item.quantity, notes: item.notes }
    )

    try {
      await updateItemsMutation.mutateAsync({
        id: order.id,
        data: { items: updatedItems }
      })
    } catch (error) {
      logger.error("Failed to update quantity:", error)
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    if (!order) return

    const updatedItems = order.items
      .filter((item) => item.id !== itemId)
      .map((item): CreateOrderItemInput => ({
        productVariantId: item.productVariantId,
        quantity: item.quantity,
        notes: item.notes
      }))

    try {
      await updateItemsMutation.mutateAsync({
        id: order.id,
        data: { items: updatedItems }
      })
    } catch (error) {
      logger.error("Failed to remove item:", error)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return

    try {
      await updateStatusMutation.mutateAsync({
        id: order.id,
        data: { status: newStatus as OrderStatus }
      })
    } catch (error) {
      logger.error("Failed to change status:", error)
    }
  }

  const handleReset = () => {
    setIsAddingItems(false)
    orderCreation.reset()
  }

  return {
    order,
    isLoading,
    error,
    isAddingItems,
    orderCreation,
    workflowTemplate,
    validNextStatuses,
    updateStatusMutation,
    updateItemsMutation,
    handleAddItems,
    handleCancelAddItems,
    handleConfirmAddItems,
    handleUpdateQuantity,
    handleRemoveItem,
    handleStatusChange,
    handleReset
  }
}
