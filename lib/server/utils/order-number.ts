import { getDateStrInTimezone } from './timezone'

export function formatDisplayOrderNumber(createdAt: Date, sessionSequence: number, timezone: string): string {
  const dateStr = getDateStrInTimezone(createdAt, timezone).replace(/-/g, '')
  return `ORD-${dateStr}-${sessionSequence.toString().padStart(3, '0')}`
}

export function formatInternalOrderNumber(sessionId: string, sessionSequence: number): string {
  return `ORD-REF-${sessionId}-${sessionSequence.toString().padStart(6, '0')}`
}

export function getVisibleOrderNumber(
  order?: {
    displayOrderNumber?: string | null
    orderNumber?: string | null
  } | null
): string | null {
  if (!order) {
    return null
  }

  return order.displayOrderNumber ?? order.orderNumber ?? null
}
