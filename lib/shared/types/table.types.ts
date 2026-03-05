export type TableStatus = "AVAILABLE" | "OCCUPIED" | "RESERVED" | "CLEANING" | "OUT_OF_ORDER"

export interface Table {
  id: string
  number: string
  name: string | null
  hotkey: string | null
  capacity: number
  status: TableStatus
  currentOrderId: string | null
}

export interface TableWithOrder extends Table {
  currentOrder: {
    id: string
    orderNumber: string
    customerName: string | null
    itemCount: number
    total: number
    status: string
    createdAt: string
  } | null
}

export interface UpdateTableStatusRequest {
  status: TableStatus
}

export interface CreateTableRequest {
  number: string
  name?: string
  hotkey?: string
  capacity: number
}

export interface UpdateTableRequest {
  number?: string
  name?: string | null
  hotkey?: string | null
  capacity?: number
  status?: TableStatus
}
