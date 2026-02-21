# Red Flags: Inventory, Orders & Concurrency

Audit of the order-to-stock pipeline, product management, and concurrency safety across the system.

---

## 1. Order Flow Never Deducts Stock (CRITICAL)

**Where:** `lib/server/services/order.service.ts` — all of `createOrder`, `createOrderWithPayment`, `updateOrderStatus`, `processPayment`

**Problem:** The entire order lifecycle — creation, confirmation, preparation, completion, payment — never touches ingredient stock. The word "ingredient" doesn't appear once in the order service.

The infrastructure is ready:
- `ProductVariant` -> `ProductIngredient` (recipe with `quantityNeeded`) exists
- `InventoryLog` has a `USAGE` type and an `orderId` field
- `Ingredient.currentStock` is tracked

But no code connects them. Orders can be placed with zero stock. `currentStock` only moves via manual restock/adjust.

**Fix:** When an order is confirmed (or created for instant-pay orders), the system should:
1. Resolve each order item's variant -> `ProductIngredient[]` (recipe)
2. For each ingredient: atomic decrement `currentStock` by `quantityNeeded * orderItem.quantity`
3. Create `InventoryLog` entries with `type: 'USAGE'` and `orderId`
4. Roll back the entire order if any ingredient goes negative

Use the same `{ increment: -amount }` pattern now used in `restock`/`adjustStock`.

---

## 2. No Stock Availability Check Before Orders (HIGH)

**Where:** `lib/server/services/order.service.ts:220-272` — `createOrder`

**Problem:** `fetchOrderPrerequisites` validates that product variants exist and calculates totals, but never checks if sufficient ingredient stock is available. A waiter can place an order for a menu item whose ingredients ran out hours ago.

**Fix:** Before order creation, query `ProductIngredient` for all variants in the order, sum the required quantities per ingredient, and compare against `currentStock`. Reject (or warn) if insufficient.

---

## 3. Order Cancellation Doesn't Restore Stock (HIGH)

**Where:** `lib/server/services/order.service.ts:477-508` — `cancelOrder`

**Problem:** Once stock deduction is implemented (flag #1), cancelling an order must reverse the deduction. Currently `cancelOrder` only flips the status and frees the table — no stock restoration, no `InventoryLog` reversal.

**Fix:** On cancellation (if order was past the deduction point), atomically increment back all ingredient quantities and create reversal `InventoryLog` entries (type `ADJUSTMENT` with `orderId` and a note).

---

## 4. `processPayment` and `cancelOrder` Missing Transactions (HIGH)

**Where:**
- `order.service.ts:432-475` — `processPayment`
- `order.service.ts:477-508` — `cancelOrder`
- `order.service.ts:366-430` — `updateOrderItems`

**Problem:** These methods do multiple writes (order update + table status update) without `$transaction`. If the table update fails after the order update succeeds, the data is inconsistent — e.g. order marked COMPLETED but table stuck as OCCUPIED.

Compare with `createOrder` (line 229) which correctly uses `$transaction`.

**Fix:** Wrap each method's writes in `prisma.$transaction`.

---

## 5. Product `updatedAt` Optimistic Lock Has a Gap (MEDIUM)

**Where:** `lib/server/services/product.service.ts:152-162`

```typescript
if (data.updatedAt) {
  const existing = await tx.product.findFirst({ select: { updatedAt: true } })
  if (existing && new Date(data.updatedAt).getTime() !== existing.updatedAt.getTime()) {
    throw new Error('CONFLICT: ...')
  }
}
```

**Problem:** The check is `if (data.updatedAt)` — it's **optional**. If a client doesn't send `updatedAt`, the check is skipped entirely and any concurrent write goes through unchallenged. The schema confirms: `updatedAt` is `.optional()` in `updateProductSchema`.

This is fine if only the ProductDrawer (which sends it) can edit products. But any direct API call without `updatedAt` bypasses the protection silently.

**Fix:** Either make `updatedAt` required in the update schema, or use a numeric `version` field that's always incremented and always checked.

---

## 6. `updateOrderItems` Not Transaction-Safe (MEDIUM)

**Where:** `order.service.ts:402-427`

```typescript
await prisma.orderItem.deleteMany({ where: { orderId } })  // Step 1
const updatedOrder = await prisma.order.update({ ... })      // Step 2
```

**Problem:** Two separate Prisma calls without `$transaction`. If the server crashes between the delete and the update, the order exists with zero items. Also, no concurrency guard — two waiters editing the same PENDING order simultaneously could corrupt items.

**Fix:** Wrap in `$transaction`. Consider adding an `updatedAt` check on the order itself (like the product service does) to detect concurrent edits.

---

## 7. Ingredient Deletion Ignores Active Recipes (MEDIUM)

**Where:** `lib/server/services/ingredient.service.ts:103-107`

```typescript
delete: async (id, tenantId) => {
  await prisma.ingredient.deleteMany({ where: { id, tenantId } })
}
```

**Problem:** Deleting an ingredient cascade-deletes all `ProductIngredient` records referencing it (schema has `onDelete: Cascade`). Products silently lose recipe entries. No check if the ingredient is used in active product variants.

**Fix:** Before deletion, query `ProductIngredient` count for this ingredient. If > 0, reject or require force-delete. Alternatively, only allow soft-delete (`isActive = false`) for in-use ingredients.

---

## 8. Product Hard Delete Breaks Order History (MEDIUM)

**Where:** `lib/server/services/product.service.ts:224-228`

**Problem:** Hard-deleting a product cascade-deletes its variants. `OrderItem` records reference `productVariantId` — the schema doesn't have `onDelete: Cascade` on this relation, so PostgreSQL will reject the delete if any order items reference the variant (FK constraint error). This is actually a safety net, but the error is unhandled and surfaces as a 500.

**Fix:** Either handle the FK error gracefully ("Cannot delete product with existing orders"), or switch to soft-delete (`isActive = false` / `deletedAt`).

---

## 9. `createOrderWithPayment` Skips Table Update (LOW)

**Where:** `order.service.ts:274-328`

**Problem:** `createOrder` updates the table to OCCUPIED when `type === 'DINE_IN'` (line 261-266). But `createOrderWithPayment` — which creates a COMPLETED order in one step — doesn't touch the table at all. If a dine-in instant-pay order is created, the table status is never set. Minor since instant-pay is typically used for takeout/counter orders, but inconsistent.

---

## Summary

| # | Flag | Severity | File | Line(s) |
|---|------|----------|------|---------|
| 1 | Orders never deduct stock | **Critical** | order.service.ts | all |
| 2 | No stock check before order | **High** | order.service.ts | 220-272 |
| 3 | Cancellation doesn't restore stock | **High** | order.service.ts | 477-508 |
| 4 | Missing transactions in order ops | **High** | order.service.ts | 432, 477, 366 |
| 5 | Product updatedAt check is optional | **Medium** | product.service.ts | 152-162 |
| 6 | updateOrderItems not atomic | **Medium** | order.service.ts | 402-427 |
| 7 | Ingredient delete ignores recipes | **Medium** | ingredient.service.ts | 103-107 |
| 8 | Product hard delete vs order history | **Medium** | product.service.ts | 224-228 |
| 9 | Instant-pay skips table update | **Low** | order.service.ts | 274-328 |
