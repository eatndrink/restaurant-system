import type {
  AssignableOrderStaff,
  Order,
  CreateOrderRequest,
  CreateOrderWithPaymentRequest,
  UpdateOrderStatusRequest,
  UpdateOrderItemsRequest,
  UpdateOrderMetadataRequest,
  UpdateOrderResponsibleUserRequest,
  ProcessPaymentRequest,
  OrderQuery
} from '@/lib/shared/types/order.types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const orderService = {
  /**
   * Get all orders with optional filters
   */
  getAll: async (filters?: OrderQuery): Promise<{ orders: Order[]; pagination: any }> => {
    const params = new URLSearchParams()

    if (filters) {
      if (filters.sessionId) params.append('sessionId', filters.sessionId)
      if (filters.date) params.append('date', filters.date)
      if (filters.scope) params.append('scope', filters.scope)
      if (filters.status) params.append('status', filters.status)
      if (filters.type) params.append('type', filters.type)
      if (filters.search) params.append('search', filters.search)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.page) params.append('page', filters.page.toString())
      if (filters.limit) params.append('limit', filters.limit.toString())
    }

    const url = `${API_ROUTES.ORDERS.BASE}${params.toString() ? `?${params.toString()}` : ''}`
    const response = await apiClient.get(url)
    return response.data
  },

  /**
   * Get order by ID
   */
  getById: async (id: string): Promise<Order> => {
    const response = await apiClient.get(API_ROUTES.ORDERS.BY_ID(id))
    return response.data
  },

  getAssignableStaff: async (): Promise<AssignableOrderStaff[]> => {
    const response = await apiClient.get(API_ROUTES.ORDERS.ASSIGNABLE_STAFF)
    return response.data
  },

  /**
   * Create new order
   */
  create: async (data: CreateOrderRequest): Promise<Order> => {
    const response = await apiClient.post(API_ROUTES.ORDERS.BASE, data)
    return response.data
  },

  createWithPayment: async (data: CreateOrderWithPaymentRequest): Promise<Order> => {
    const response = await apiClient.post(API_ROUTES.ORDERS.CREATE_WITH_PAYMENT, data)
    return response.data
  },

  /**
   * Update order status
   */
  updateStatus: async (id: string, data: UpdateOrderStatusRequest): Promise<Order> => {
    const response = await apiClient.patch(API_ROUTES.ORDERS.UPDATE_STATUS(id), data)
    return response.data
  },

  /**
   * Update order items (only before the outlet's lock status)
   */
  updateItems: async (id: string, data: UpdateOrderItemsRequest): Promise<Order> => {
    const response = await apiClient.patch(API_ROUTES.ORDERS.UPDATE_ITEMS(id), data)
    return response.data
  },

  /**
   * Update order metadata
   */
  updateMetadata: async (id: string, data: UpdateOrderMetadataRequest): Promise<Order> => {
    const response = await apiClient.patch(API_ROUTES.ORDERS.UPDATE_METADATA(id), data)
    return response.data
  },

  updateResponsibleUser: async (id: string, data: UpdateOrderResponsibleUserRequest): Promise<Order> => {
    const response = await apiClient.patch(API_ROUTES.ORDERS.UPDATE_RESPONSIBLE_USER(id), data)
    return response.data
  },

  /**
   * Process payment for order
   */
  processPayment: async (id: string, data: ProcessPaymentRequest): Promise<Order> => {
    const response = await apiClient.patch(API_ROUTES.ORDERS.PROCESS_PAYMENT(id), data)
    return response.data
  },

  /**
   * Cancel order
   */
  cancel: async (id: string): Promise<Order> => {
    const response = await apiClient.delete(API_ROUTES.ORDERS.CANCEL(id))
    return response.data
  }
}
