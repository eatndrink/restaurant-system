import type { Order, OrderType, OrderStatus, PaymentStatus } from '@/lib/shared/types'

import { useState, useMemo } from 'react'

type DatePreset = 'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'custom'

const getDatePreset = (preset: Exclude<DatePreset, 'custom'>) => {
  const now = new Date()
  const start = new Date()
  const end = new Date()

  switch (preset) {
    case 'today':
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      break
    case 'yesterday':
      start.setDate(now.getDate() - 1)
      start.setHours(0, 0, 0, 0)
      end.setDate(now.getDate() - 1)
      end.setHours(23, 59, 59, 999)
      break
    case 'last7days':
      start.setDate(now.getDate() - 7)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      break
    case 'thisMonth':
      start.setDate(1)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      break
  }

  return { start: start.toISOString(), end: end.toISOString() }
}

export function useHistoryPage({ orders }: { orders: { orders: Order[] } | undefined }) {
  const [selectedType, setSelectedType] = useState<OrderType | "ALL">("ALL")
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "ALL">("ALL")
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | "ALL">("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  const [datePreset, setDatePreset] = useState<DatePreset>('last7days')
  const [customDateRange, setCustomDateRange] = useState<{ start: string; end: string } | null>(null)

  const activeDateRange = useMemo(() => {
    if (datePreset === 'custom' && customDateRange) {
      return customDateRange
    }
    return getDatePreset(datePreset as Exclude<DatePreset, 'custom'>)
  }, [datePreset, customDateRange])

  const filteredItems = useMemo(() => {
    if (!orders?.orders) return []

    return orders.orders.filter(order => {
      if (selectedType !== "ALL" && order.type !== selectedType) return false

      if (selectedStatus !== "ALL" && order.status !== selectedStatus) return false

      if (selectedPaymentStatus !== "ALL" && order.paymentStatus !== selectedPaymentStatus) return false

      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchNumber = order.orderNumber.toLowerCase().includes(query)
        const matchCustomer = order.customerName?.toLowerCase().includes(query)
        return matchNumber || matchCustomer
      }

      return true
    })
  }, [orders, selectedType, selectedStatus, selectedPaymentStatus, searchQuery])

  return {
    selectedType,
    selectedStatus,
    selectedPaymentStatus,
    searchQuery,
    setSelectedType,
    setSelectedStatus,
    setSelectedPaymentStatus,
    setSearchQuery,

    datePreset,
    setDatePreset,
    customDateRange,
    setCustomDateRange,
    activeDateRange,

    filteredItems,
  }
}
