import type { TableStatus } from "../types/table.types"

export const TABLE_STATUS_LABELS: Record<TableStatus, string> = {
  AVAILABLE: "Available",
  OCCUPIED: "Occupied",
  RESERVED: "Reserved",
  CLEANING: "Cleaning",
  OUT_OF_ORDER: "Out of Order"
}

export const TABLE_STATUS_COLORS: Record<TableStatus, "success" | "danger" | "warning" | "default"> = {
  AVAILABLE: "success",
  OCCUPIED: "danger",
  RESERVED: "warning",
  CLEANING: "default",
  OUT_OF_ORDER: "default"
}
