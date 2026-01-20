export type TableStatus = "AVAILABLE" | "OCCUPIED" | "RESERVED" | "CLEANING" | "OUT_OF_ORDER"

export interface Table {
  id: string
  number: string
  name: string | null
  capacity: number
  status: TableStatus
  currentOrderId: string | null
}
