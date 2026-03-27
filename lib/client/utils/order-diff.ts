import type { OrderItem } from '@/lib/shared/types'
import type { CartItem } from '@/lib/client/hooks/orders/useOrderCreation'

export interface DiffItem {
  sku: string | null
  productName: string
  quantity: number
  notes: string | null
}

export interface OrderItemsDiff {
  additions: DiffItem[]
  cancellations: DiffItem[]
  hasChanges: boolean
}

export function computeOrderItemsDiff(
  oldItems: OrderItem[],
  newCartItems: Map<string, CartItem>
): OrderItemsDiff {
  const additions: DiffItem[] = []
  const cancellations: DiffItem[] = []

  const oldByVariantId = new Map<string, OrderItem>()
  for (const item of oldItems) {
    if (item.excludeFromKOT) continue
    oldByVariantId.set(item.productVariantId, item)
  }

  newCartItems.forEach((cartItem) => {
    if (cartItem.product.excludeFromKOT) return

    const variantId = cartItem.selectedVariant.id
    const oldItem = oldByVariantId.get(variantId)

    if (!oldItem) {
      additions.push({
        sku: cartItem.selectedVariant.sku,
        productName: cartItem.product.name,
        quantity: cartItem.quantity,
        notes: cartItem.notes ?? null,
      })
    } else {
      const qtyDelta = cartItem.quantity - oldItem.quantity
      const notesChanged = (cartItem.notes ?? null) !== (oldItem.notes ?? null)

      if (qtyDelta > 0) {
        additions.push({
          sku: cartItem.selectedVariant.sku,
          productName: cartItem.product.name,
          quantity: qtyDelta,
          notes: cartItem.notes ?? null,
        })
      } else if (qtyDelta < 0) {
        cancellations.push({
          sku: oldItem.sku ?? null,
          productName: oldItem.productName,
          quantity: Math.abs(qtyDelta),
          notes: null,
        })
      } else if (notesChanged) {
        additions.push({
          sku: cartItem.selectedVariant.sku,
          productName: cartItem.product.name,
          quantity: cartItem.quantity,
          notes: cartItem.notes ?? null,
        })
      }

      oldByVariantId.delete(variantId)
    }
  })

  oldByVariantId.forEach((oldItem) => {
    cancellations.push({
      sku: oldItem.sku ?? null,
      productName: oldItem.productName,
      quantity: oldItem.quantity,
      notes: null,
    })
  })

  return {
    additions,
    cancellations,
    hasChanges: additions.length > 0 || cancellations.length > 0,
  }
}
