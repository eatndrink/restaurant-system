import type { OrderItem } from "@/lib/shared/types";
import type { CartItem } from "@/lib/client/hooks/orders/useOrderCreation";

export interface DiffItem {
  sku: string | null;
  productName: string;
  excludeFromKOT: boolean;
  quantity: number;
  notes: string | null;
}

export interface OrderItemsDiff {
  additions: DiffItem[];
  cancellations: DiffItem[];
  hasChanges: boolean;
  hasKotChanges: boolean;
}

export function computeOrderItemsDiff(
  oldItems: OrderItem[],
  newCartItems: Map<string, CartItem>,
): OrderItemsDiff {
  const additions: DiffItem[] = [];
  const cancellations: DiffItem[] = [];

  const oldByVariantId = new Map<string, OrderItem>();
  for (const item of oldItems) {
    oldByVariantId.set(item.productVariantId, item);
  }

  newCartItems.forEach((cartItem) => {
    const variantId = cartItem.selectedVariant.id;
    const oldItem = oldByVariantId.get(variantId);
    const excluded = cartItem.product.excludeFromKOT ?? false;

    if (!oldItem) {
      additions.push({
        sku: cartItem.selectedVariant.sku,
        productName: cartItem.product.name,
        excludeFromKOT: excluded,
        quantity: cartItem.quantity,
        notes: cartItem.notes ?? null,
      });
    } else {
      const qtyDelta = cartItem.quantity - oldItem.quantity;
      const notesChanged = (cartItem.notes ?? null) !== (oldItem.notes ?? null);

      if (qtyDelta > 0) {
        additions.push({
          sku: cartItem.selectedVariant.sku,
          productName: cartItem.product.name,
          excludeFromKOT: excluded,
          quantity: qtyDelta,
          notes: cartItem.notes ?? null,
        });
      } else if (qtyDelta < 0) {
        cancellations.push({
          sku: oldItem.sku ?? null,
          productName: oldItem.productName,
          excludeFromKOT: excluded,
          quantity: Math.abs(qtyDelta),
          notes: null,
        });
      } else if (notesChanged) {
        additions.push({
          sku: cartItem.selectedVariant.sku,
          productName: cartItem.product.name,
          excludeFromKOT: excluded,
          quantity: cartItem.quantity,
          notes: cartItem.notes ?? null,
        });
      }

      oldByVariantId.delete(variantId);
    }
  });

  oldByVariantId.forEach((oldItem) => {
    cancellations.push({
      sku: oldItem.sku ?? null,
      productName: oldItem.productName,
      excludeFromKOT: oldItem.excludeFromKOT ?? false,
      quantity: oldItem.quantity,
      notes: null,
    });
  });

  const hasChanges = additions.length > 0 || cancellations.length > 0;
  const hasKotChanges =
    additions.some((i) => !i.excludeFromKOT) ||
    cancellations.some((i) => !i.excludeFromKOT);

  return {
    additions,
    cancellations,
    hasChanges,
    hasKotChanges,
  };
}
