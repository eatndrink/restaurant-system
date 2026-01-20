"use client"

import type { Product } from '@/lib/shared/types/product.types'

import { useState, useMemo } from 'react'

import { OrderType } from '@/lib/shared/types/order.types'

export interface CartItem {
  product: Product
  quantity: number
  notes?: string
}

export interface OrderCreationState {
  // Step tracking
  currentStep: number
  completedSteps: Set<number>

  // Order data
  orderType: OrderType
  customerName: string
  tableId: string
  items: Map<string, CartItem>

  // Payment (optional step)
  includePayment: boolean
}

export function useOrderCreation(tenantSettings?: { taxRate: number; serviceCharge: number }) {
  const [state, setState] = useState<OrderCreationState>({
    currentStep: 1,
    completedSteps: new Set(),
    orderType: 'DINE_IN',
    customerName: '',
    tableId: '',
    items: new Map(),
    includePayment: false,
  })

  // Determine total steps based on order type
  const totalSteps = useMemo(() => {
    const baseSteps = state.orderType === 'DINE_IN' ? 5 : 4 // Info, Table (if dine-in), Menu, Summary, Payment (optional)
    return state.includePayment ? baseSteps + 1 : baseSteps
  }, [state.orderType, state.includePayment])

  // Calculate pricing
  const subtotal = useMemo(() => {
    let sum = 0
    state.items.forEach((item) => {
      sum += item.product.price * item.quantity
    })
    return sum
  }, [state.items])

  const taxAmount = useMemo(() => {
    return subtotal * (tenantSettings?.taxRate || 0)
  }, [subtotal, tenantSettings?.taxRate])

  const serviceCharge = useMemo(() => {
    return subtotal * (tenantSettings?.serviceCharge || 0)
  }, [subtotal, tenantSettings?.serviceCharge])

  const total = useMemo(() => {
    return subtotal + taxAmount + serviceCharge
  }, [subtotal, taxAmount, serviceCharge])

  // Validation
  const canProceedFromStep = (step: number): boolean => {
    switch (step) {
      case 1: // Order Info
        return state.orderType !== null
      case 2: // Table Selection (only for dine-in)
        return state.orderType !== 'DINE_IN' || state.tableId !== ''
      case 3: // Menu Selection
        return state.items.size > 0
      case 4: // Summary
        return true
      default:
        return true
    }
  }

  // Actions
  const setOrderType = (type: OrderType) => {
    setState((prev) => ({ ...prev, orderType: type }))
  }

  const setCustomerName = (name: string) => {
    setState((prev) => ({ ...prev, customerName: name }))
  }

  const setTableId = (id: string) => {
    setState((prev) => ({ ...prev, tableId: id }))
  }

  const addItem = (product: Product, quantity: number = 1) => {
    setState((prev) => {
      const newItems = new Map(prev.items)
      const existing = newItems.get(product.id)

      if (existing) {
        newItems.set(product.id, {
          ...existing,
          quantity: existing.quantity + quantity,
        })
      } else {
        newItems.set(product.id, { product, quantity })
      }

      return { ...prev, items: newItems }
    })
  }

  const updateItemQuantity = (productId: string, quantity: number) => {
    setState((prev) => {
      const newItems = new Map(prev.items)
      const item = newItems.get(productId)

      if (item) {
        if (quantity <= 0) {
          newItems.delete(productId)
        } else {
          newItems.set(productId, { ...item, quantity })
        }
      }

      return { ...prev, items: newItems }
    })
  }

  const removeItem = (productId: string) => {
    setState((prev) => {
      const newItems = new Map(prev.items)
      newItems.delete(productId)
      return { ...prev, items: newItems }
    })
  }

  const clearCart = () => {
    setState((prev) => ({ ...prev, items: new Map() }))
  }

  const nextStep = () => {
    setState((prev) => {
      if (canProceedFromStep(prev.currentStep)) {
        const newCompleted = new Set(prev.completedSteps)
        newCompleted.add(prev.currentStep)

        return {
          ...prev,
          currentStep: prev.currentStep + 1,
          completedSteps: newCompleted,
        }
      }
      return prev
    })
  }

  const previousStep = () => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(1, prev.currentStep - 1),
    }))
  }

  const goToStep = (step: number) => {
    setState((prev) => ({ ...prev, currentStep: step }))
  }

  const setIncludePayment = (include: boolean) => {
    setState((prev) => ({ ...prev, includePayment: include }))
  }

  const reset = () => {
    setState({
      currentStep: 1,
      completedSteps: new Set(),
      orderType: 'DINE_IN',
      customerName: '',
      tableId: '',
      items: new Map(),
      includePayment: false,
    })
  }

  return {
    // State
    ...state,
    totalSteps,

    // Computed
    subtotal,
    taxAmount,
    serviceCharge,
    total,
    itemCount: state.items.size,
    totalQuantity: Array.from(state.items.values()).reduce((sum, item) => sum + item.quantity, 0),

    // Validation
    canProceedFromStep,
    canProceed: canProceedFromStep(state.currentStep),

    // Actions
    setOrderType,
    setCustomerName,
    setTableId,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    nextStep,
    previousStep,
    goToStep,
    setIncludePayment,
    reset,
  }
}
