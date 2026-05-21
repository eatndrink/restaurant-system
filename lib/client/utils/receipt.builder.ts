import type {
  Order,
  TenantSettings,
  BillReceiptData,
  KotData,
  ModificationKotData,
  OrderChanges,
  ModificationKotItem,
  TokenReceiptData,
} from "@/lib/shared/types";
import type { OrderItemsDiff } from "./order-diff";

export function buildBillReceiptData(
  order: Order,
  tenantSettings: TenantSettings,
  tenantName: string,
): BillReceiptData {
  return {
    tenantName,
    receiptLogoUrl: tenantSettings.receiptLogoUrl ?? null,
    receiptHeader: tenantSettings.receiptHeader,
    currency: tenantSettings.currency,

    orderNumber: order.orderNumber,
    orderType: order.type,
    tableNumber: order.tableNumber ?? null,
    customerName: order.customerName ?? null,
    customerPhone: order.customerPhone ?? null,
    customerAddress: order.customerAddress ?? null,
    createdBy: order.createdByName ?? "Staff",
    createdAt: new Date(order.createdAt),
    completedAt: order.completedAt ? new Date(order.completedAt) : null,

    items: order.items.map((item) => ({
      productName: item.productName,
      variantName: item.variantName !== "Default" ? item.variantName : null,
      quantity: item.quantity,
      unitPrice: item.price,
      total: item.price * item.quantity,
      notes: item.notes ?? null,
    })),

    subtotal: order.subtotal,
    taxRate: tenantSettings.taxRate,
    taxAmount: order.taxAmount,
    serviceChargeRate: tenantSettings.serviceCharge,
    serviceCharge: order.serviceCharge,
    deliveryCharge: order.deliveryCharge,
    discount: order.discount,
    total: order.total,

    paymentMethod: order.paymentMethod ?? null,
    paymentStatus: order.paymentStatus,
    paidAmount: order.paidAmount ?? null,

    receiptFooter: tenantSettings.receiptFooter,
  };
}

export function buildKotData(order: Order, isReprint: boolean = true): KotData {
  return {
    orderNumber: order.orderNumber,
    orderType: order.type,
    tableNumber: order.tableNumber ?? null,
    createdAt: new Date(order.createdAt),

    items: order.items
      .filter((item) => !item.excludeFromKOT)
      .map((item) => ({
        sku: item.sku ?? null,
        quantity: item.quantity,
        notes: item.notes ?? null,
      })),

    isReprint,
  };
}

export function buildModificationKotData(
  order: Order,
  diff: OrderItemsDiff,
): ModificationKotData {
  return {
    orderNumber: order.orderNumber,
    orderType: order.type,
    tableNumber: order.tableNumber ?? null,
    modifiedAt: new Date(),
    additions: diff.additions.filter((i) => !i.excludeFromKOT),
    cancellations: diff.cancellations.filter((i) => !i.excludeFromKOT),
  };
}

export function buildModificationKotDataFromChanges(
  orderNumber: string,
  orderType: Order["type"],
  tableNumber: string | null,
  changes: OrderChanges,
  timestamp: string,
): ModificationKotData | null {
  if (!changes.items || changes.items.length === 0) return null;

  const additions: ModificationKotItem[] = [];
  const cancellations: ModificationKotItem[] = [];

  for (const item of changes.items) {
    if (item.excludeFromKOT) continue;

    const base: ModificationKotItem = {
      sku: item.sku ?? null,
      productName: item.name,
      quantity: item.quantity ?? 1,
      notes: item.notes ?? null,
    };

    switch (item.type) {
      case "added":
        additions.push(base);
        break;
      case "removed":
        cancellations.push(base);
        break;
      case "quantity_changed": {
        const delta = (item.to ?? 0) - (item.from ?? 0);
        if (delta > 0) {
          additions.push({ ...base, quantity: delta });
        } else if (delta < 0) {
          cancellations.push({ ...base, quantity: Math.abs(delta) });
        }
        break;
      }
    }
  }

  if (additions.length === 0 && cancellations.length === 0) return null;

  return {
    orderNumber,
    orderType,
    tableNumber,
    modifiedAt: new Date(timestamp),
    additions,
    cancellations,
  };
}

export function buildTokenReceiptData(
  order: Order,
  tenantName: string,
): TokenReceiptData {
  const tokenNumber = order.sessionSequence
    ? String(order.sessionSequence).padStart(3, "0")
    : order.orderNumber;

  return {
    tenantName,
    tokenNumber,
    orderType: order.type,
    estimatedWaitMinutes: order.estimatedPrepTime ?? null,
    items: order.items.map((item) => ({
      productName: item.productName,
      variantName: item.variantName !== "Default" ? item.variantName : null,
      quantity: item.quantity,
    })),
    createdAt: new Date(order.createdAt),
  };
}
