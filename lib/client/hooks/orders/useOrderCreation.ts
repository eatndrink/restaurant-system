"use client"

import type { Product, ProductVariant } from '@/lib/shared/types/product.types'
import type { OrderItem, ResponsibleStaffSummary } from '@/lib/shared/types/order.types'

import { useEffect, useMemo, useState } from 'react'

import { OrderType, type DeliveryZone } from '@/lib/shared/types/order.types'
import { toast } from '@/lib/client/toast'
import { logger } from '@/lib/shared/utils/logger'
import { calculateOrderPricing } from '@/lib/shared/utils/order-pricing'

export interface CartItem {
  product: Product
  selectedVariant: ProductVariant
  quantity: number
  notes?: string
}

export interface OrderCreationState {
  // Step tracking
  currentStep: number
  completedSteps: Set<number>

  // Order data
  orderType: OrderType
  deliveryZone: DeliveryZone
  customerName: string
  customerPhone: string
  customerAddress: string
  deliveryCharge: string
  tableId: string
  tableNumber: string
  responsibleUserId: string
  responsibleUserName: string
  responsibleUserAvatar: string | null
  responsibleUserStaffCode: string | null
  items: Map<string, CartItem>

  // Payment (optional step)
  includePayment: boolean
  isPrepay: boolean
}

function buildResponsibleStaffState(defaultResponsibleStaff?: ResponsibleStaffSummary | null) {
  return {
    responsibleUserId: defaultResponsibleStaff?.id ?? '',
    responsibleUserName: defaultResponsibleStaff?.name ?? '',
    responsibleUserAvatar: defaultResponsibleStaff?.avatar ?? null,
    responsibleUserStaffCode: defaultResponsibleStaff?.staffCode ?? null,
  }
}

function buildInitialState(defaultResponsibleStaff?: ResponsibleStaffSummary | null, tablesEnabled = true): OrderCreationState {
  return {
    currentStep: 1,
    completedSteps: new Set(),
    orderType: tablesEnabled ? 'DINE_IN' : 'TAKEAWAY',
    deliveryZone: 'IN_CITY',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    deliveryCharge: '',
    tableId: '',
    tableNumber: '',
    ...buildResponsibleStaffState(defaultResponsibleStaff),
    items: new Map(),
    includePayment: false,
    isPrepay: false,
  }
}

export function useOrderCreation(
  tenantSettings?: { taxRate: number; serviceCharge: number; enableTableManagement?: boolean; defaultResponsibleStaff?: ResponsibleStaffSummary | null }
) {
  const defaultResponsibleStaff = tenantSettings?.defaultResponsibleStaff ?? null
  const tablesEnabled = tenantSettings?.enableTableManagement !== false

  const [state, setState] = useState<OrderCreationState>(() => buildInitialState(defaultResponsibleStaff, tablesEnabled))

  useEffect(() => {
    if (!defaultResponsibleStaff) {
      return
    }

    setState((prev) => {
      if (prev.responsibleUserId) {
        return prev
      }

      return {
        ...prev,
        ...buildResponsibleStaffState(defaultResponsibleStaff)
      }
    })
  }, [
    defaultResponsibleStaff?.avatar,
    defaultResponsibleStaff?.id,
    defaultResponsibleStaff?.name,
    defaultResponsibleStaff?.staffCode
  ])

  // Always 4 base steps + optional payment
  const totalSteps = useMemo(() => {
    return state.includePayment ? 5 : 4
  }, [state.includePayment])

  // Calculate pricing using variant price
  const subtotal = useMemo(() => {
    let sum = 0
    state.items.forEach((item) => {
      sum += item.selectedVariant.price * item.quantity
    })
    return sum
  }, [state.items])

  const taxAmount = useMemo(() => {
    return subtotal * (tenantSettings?.taxRate || 0)
  }, [subtotal, tenantSettings?.taxRate])

  const serviceCharge = useMemo(() => {
    return subtotal * (tenantSettings?.serviceCharge || 0)
  }, [subtotal, tenantSettings?.serviceCharge])

  const deliveryChargeAmount = useMemo(() => {
    return parseFloat(state.deliveryCharge) || 0
  }, [state.deliveryCharge])

  const total = useMemo(() => {
    return calculateOrderPricing({
      subtotal,
      taxAmount,
      serviceCharge,
      deliveryCharge: deliveryChargeAmount
    }).total
  }, [subtotal, taxAmount, serviceCharge, deliveryChargeAmount])

  // Linear step mapping — no branching by order type
  const getCurrentLogicalStep = (stepNumber: number): string => {
    if (stepNumber === 1) return 'ORDER_TYPE'
    if (stepNumber === 2) return 'MENU_SELECTION'
    if (stepNumber === 3) return 'CUSTOMER_DETAILS'
    if (stepNumber === 4) return 'SUMMARY'
    if (stepNumber === 5) return 'PAYMENT'
    return 'UNKNOWN'
  }

  // Validation with error messages
  const validateCurrentStep = (): { isValid: boolean; message?: string } => {
    const logicalStep = getCurrentLogicalStep(state.currentStep)

    switch (logicalStep) {
      case 'ORDER_TYPE':
        if (!state.orderType) {
          return { isValid: false, message: 'Please select an order type' }
        }
        return { isValid: true }

      case 'MENU_SELECTION':
        if (state.items.size === 0) {
          return { isValid: false, message: 'Please add at least one item to your order' }
        }
        return { isValid: true }

      case 'CUSTOMER_DETAILS':
        // Always valid — deferred validation at SUMMARY step
        return { isValid: true }

      case 'SUMMARY': {
        if (state.orderType === 'DINE_IN' && !state.tableId) {
          return { isValid: false, message: 'Please select a table for dine-in orders' }
        }
        if (state.orderType === 'DELIVERY' && !state.customerPhone.trim()) {
          return { isValid: false, message: 'Please enter a customer phone number for delivery orders' }
        }
        return { isValid: true }
      }

      case 'PAYMENT':
        return { isValid: true }

      default:
        return { isValid: true }
    }
  }

  // Legacy function for compatibility
  const canProceedFromStep = (): boolean => {
    return validateCurrentStep().isValid
  }

  // Compute missing fields for summary step validation banner
  const getMissingFields = (): { field: string; label: string }[] => {
    const missing: { field: string; label: string }[] = []
    if (state.orderType === 'DINE_IN' && !state.tableId) {
      missing.push({ field: 'tableId', label: 'Table' })
    }
    if (state.orderType === 'DELIVERY' && !state.customerPhone.trim()) {
      missing.push({ field: 'customerPhone', label: 'Customer Phone' })
    }
    return missing
  }

  // Actions
  const setOrderType = (type: OrderType) => {
    setState((prev) => ({
      ...prev,
      orderType: type,
      deliveryZone: 'IN_CITY',
      deliveryCharge: '',
    }))
  }

  const setDeliveryZone = (zone: DeliveryZone) => {
    setState((prev) => ({
      ...prev,
      deliveryZone: zone,
      deliveryCharge: zone === 'IN_CITY' ? '' : prev.deliveryCharge,
    }))
  }

  const setCustomerName = (name: string) => {
    setState((prev) => ({ ...prev, customerName: name }))
  }

  const setCustomerPhone = (phone: string) => {
    setState((prev) => ({ ...prev, customerPhone: phone }))
  }

  const setCustomerAddress = (address: string) => {
    setState((prev) => ({ ...prev, customerAddress: address }))
  }

  const setDeliveryCharge = (deliveryCharge: string) => {
    setState((prev) => ({ ...prev, deliveryCharge }))
  }

  const setTable = (id: string, number?: string) => {
    setState((prev) => ({ ...prev, tableId: id, tableNumber: number || '' }))
  }

  const setResponsibleStaff = (staff: ResponsibleStaffSummary | null) => {
    setState((prev) => ({
      ...prev,
      ...buildResponsibleStaffState(staff)
    }))
  }

  const addItem = (product: Product, variant: ProductVariant, quantity: number = 1) => {
    setState((prev) => {
      const newItems = new Map(prev.items)
      const key = variant.id
      const existing = newItems.get(key)

      if (existing) {
        newItems.set(key, {
          ...existing,
          quantity: existing.quantity + quantity,
        })
      } else {
        newItems.set(key, { product, selectedVariant: variant, quantity })
      }

      return { ...prev, items: newItems }
    })
  }

  const updateItemQuantity = (variantId: string, quantity: number) => {
    setState((prev) => {
      const newItems = new Map(prev.items)
      const item = newItems.get(variantId)

      if (item) {
        if (quantity <= 0) {
          newItems.delete(variantId)
        } else {
          newItems.set(variantId, { ...item, quantity })
        }
      }

      return { ...prev, items: newItems }
    })
  }

  const removeItem = (variantId: string) => {
    setState((prev) => {
      const newItems = new Map(prev.items)
      newItems.delete(variantId)
      return { ...prev, items: newItems }
    })
  }

  const clearCart = () => {
    setState((prev) => ({ ...prev, items: new Map() }))
  }

  const nextStep = () => {
    const validation = validateCurrentStep()

    if (!validation.isValid) {
      toast.error('Validation Error', validation.message)
      return
    }

    setState((prev) => {
      const newCompleted = new Set(prev.completedSteps)
      newCompleted.add(prev.currentStep)
      const newStep = prev.currentStep + 1

      return {
        ...prev,
        currentStep: newStep,
        completedSteps: newCompleted,
      }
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

  const setIsPrepay = (prepay: boolean) => {
    setState((prev) => ({ ...prev, isPrepay: prepay }))
  }

  const reset = () => {
    logger.info('useOrderCreation: reset() called')
    setState(buildInitialState(defaultResponsibleStaff, tablesEnabled))
  }

  const initializeFromOrderItems = (orderItems: OrderItem[]) => {
    logger.info('useOrderCreation: initializeFromOrderItems() called with', orderItems.length, 'items')
    const newItems = new Map<string, CartItem>()

    orderItems.forEach((item) => {
      const variant: ProductVariant = {
        id: item.productVariantId,
        variantId: item.productVariantId,
        variantName: item.variantName,
        price: item.price,
        costPrice: null,
        sku: item.sku ?? null,
        isAvailable: true,
      }

      const product: Product = {
        id: '',
        categoryId: '',
        categoryName: '',
        name: item.productName,
        slug: '',
        description: null,
        image: null,
        isActive: true,
        isAvailable: true,
        excludeFromKOT: item.excludeFromKOT ?? false,
        prepTime: 15,
        variants: [variant],
        updatedAt: '',
      }

      newItems.set(item.productVariantId, {
        product,
        selectedVariant: variant,
        quantity: item.quantity,
        notes: item.notes
      })
    })

    setState((prev) => ({ ...prev, items: newItems }))
  }

  return {
    // State
    ...state,
    totalSteps,

    // Computed
    subtotal,
    taxAmount,
    serviceCharge,
    deliveryChargeAmount,
    total,
    itemCount: state.items.size,
    totalQuantity: Array.from(state.items.values()).reduce((sum, item) => sum + item.quantity, 0),

    // Validation
    getCurrentLogicalStep,
    validateCurrentStep,
    canProceedFromStep,
    canProceed: canProceedFromStep(),
    getMissingFields,

    // Actions
    setOrderType,
    setDeliveryZone,
    setCustomerName,
    setCustomerPhone,
    setCustomerAddress,
    setDeliveryCharge,
    setTable,
    setResponsibleStaff,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    nextStep,
    previousStep,
    goToStep,
    setIncludePayment,
    setIsPrepay,
    reset,
    initializeFromOrderItems,
  }
}
