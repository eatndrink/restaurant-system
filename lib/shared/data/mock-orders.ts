import type { Order } from "../types/order.types"

import { ORDER_STATUS_PROGRESS } from "../constants/order.constants"

export const MOCK_ORDERS: Order[] = [
  {
    id: "1",
    orderNumber: "DI104",
    type: "DINE_IN",
    status: "PREPARING",
    customerName: "Eve",
    tableNumber: "B3",
    items: [
      { id: "1", name: "Belgian Waffles", quantity: 2, price: 32.00 },
      { id: "2", name: "Classic Lemonade", quantity: 3, price: 36.00 },
      { id: "3", name: "Creamy Garlic Chicken", quantity: 4, price: 60.00 },
      { id: "4", name: "Spicy Tuna Tartare", quantity: 1, price: 28.00 }
    ],
    subtotal: 156.00,
    taxAmount: 7.80,
    serviceCharge: 15.60,
    discount: 0,
    total: 156.00,
    paymentStatus: "PENDING",
    createdAt: "2025-02-17T12:24:00",
    updatedAt: "2025-02-17T12:24:00",
    progress: ORDER_STATUS_PROGRESS.PREPARING
  },
  {
    id: "2",
    orderNumber: "TA001",
    type: "TAKEAWAY",
    status: "READY",
    customerName: "Michael",
    items: [
      { id: "1", name: "Margherita Pizza", quantity: 2, price: 48.00 },
      { id: "2", name: "Caesar Salad", quantity: 1, price: 24.00 }
    ],
    subtotal: 72.00,
    taxAmount: 3.60,
    serviceCharge: 7.20,
    discount: 0,
    total: 72.00,
    paymentStatus: "PENDING",
    createdAt: "2025-02-17T10:20:00",
    updatedAt: "2025-02-17T10:20:00",
    progress: ORDER_STATUS_PROGRESS.READY
  },
  {
    id: "3",
    orderNumber: "DI103",
    type: "DINE_IN",
    status: "CONFIRMED",
    customerName: "Sarah",
    tableNumber: "A5",
    items: [
      { id: "1", name: "Grilled Salmon", quantity: 1, price: 45.00 },
      { id: "2", name: "Asparagus", quantity: 1, price: 18.00 },
      { id: "3", name: "White Wine", quantity: 2, price: 60.00 }
    ],
    subtotal: 123.00,
    taxAmount: 6.15,
    serviceCharge: 12.30,
    discount: 0,
    total: 123.00,
    paymentStatus: "PENDING",
    createdAt: "2025-02-17T11:15:00",
    updatedAt: "2025-02-17T11:15:00",
    progress: ORDER_STATUS_PROGRESS.CONFIRMED
  },
  {
    id: "4",
    orderNumber: "DI105",
    type: "DINE_IN",
    status: "PREPARING",
    customerName: "John",
    tableNumber: "C2",
    items: [
      { id: "1", name: "Beef Burger", quantity: 1, price: 38.00 },
      { id: "2", name: "French Fries", quantity: 1, price: 12.00 }
    ],
    subtotal: 50.00,
    taxAmount: 2.50,
    serviceCharge: 5.00,
    discount: 0,
    total: 50.00,
    paymentStatus: "PENDING",
    createdAt: "2025-02-17T13:45:00",
    updatedAt: "2025-02-17T13:45:00",
    progress: ORDER_STATUS_PROGRESS.PREPARING
  },
  {
    id: "5",
    orderNumber: "TA002",
    type: "TAKEAWAY",
    status: "SERVED",
    customerName: "Alice",
    items: [
      { id: "1", name: "Pasta Carbonara", quantity: 2, price: 56.00 }
    ],
    subtotal: 56.00,
    taxAmount: 2.80,
    serviceCharge: 5.60,
    discount: 0,
    total: 56.00,
    paymentStatus: "PENDING",
    createdAt: "2025-02-17T09:30:00",
    updatedAt: "2025-02-17T09:30:00",
    progress: ORDER_STATUS_PROGRESS.SERVED
  }
]
