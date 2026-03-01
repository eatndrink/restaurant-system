# 🧾 Receipt & KOT Printing

## Overview

Add bill receipt printing and KOT (Kitchen Order Ticket) generation to the POS system. The application owns all formatting — printers are output devices that receive pre-formatted content.

**Everything runs client-side.** No API calls on print — order data is already in the TanStack Query cache. Pure functions reshape it into receipt/KOT format, and a hidden iframe handles printing.

Two documents:
- **Bill Receipt** — customer-facing invoice, triggered by cashier on demand (from OrderBillDrawer or OrderDetailsDrawer)
- **KOT** — kitchen instruction ticket, manually triggered by staff when needed (available once order is CONFIRMED or later)

---

## Current State

**What exists:**
- `OrderBillDrawer.tsx` — renders bill preview in a drawer, has a "Print Invoice" button that calls `window.print()`
- `OrderDetailsDrawer.tsx` — order detail view with "Modify Order" and "Pay Bills" footer buttons
- `TenantSettings.receiptHeader` and `receiptFooter` — stored in DB but not used anywhere in rendering
- Full order data model with `items`, pricing breakdown, table info, customer info
- Workflow service that validates status transitions

**What's missing:**
- No dedicated receipt rendering components (current drawer is a UI preview, not a print-optimized layout)
- No KOT component or generation logic
- `receiptHeader`/`receiptFooter` not wired into any output
- No receipt data builder functions to assemble receipt payload from order + tenant settings
- No print-optimized CSS (thermal 80mm paper layout)
- No print buttons in OrderDetailsDrawer

---

## Data Flow

### Bill Receipt Flow

```
User clicks "Print Bill" (OrderBillDrawer or OrderDetailsDrawer)
        │
        ▼
buildBillReceiptData() — pure client-side function:
  - Takes order object (already in TanStack Query cache)
  - Takes tenant settings (already fetched)
  - Returns BillReceiptData (no API call)
        │
        ▼
BillReceipt component renders print-optimized HTML
  - 80mm thermal paper width (302px)
  - Uses receipt data, not raw order
        │
        ▼
Opens in hidden iframe → window.print()
  - Thermal printer set as default prints silently
  - Or browser print dialog for PDF/other printers
```

### KOT Flow

```
User clicks "Print KOT" in OrderDetailsDrawer
  (available when order status is CONFIRMED or later — any state)
        │
        ▼
buildKotData() — pure client-side function:
  - Takes order object (already in TanStack Query cache)
  - Returns KotData (no API call)
  - Marks isReprint if status is beyond CONFIRMED
        │
        ▼
KotTicket component renders print-optimized HTML
  - Same 80mm thermal layout
  - Larger font for kitchen readability
  - NO prices (kitchen doesn't need them)
        │
        ▼
Opens in hidden iframe → window.print()
```

---

## Receipt Data Structure

### Bill Receipt Data

Assembled by `receipt.builder.ts` (pure client-side functions) from Order + TenantSettings:

```typescript
type BillReceiptData = {
  // Header (from TenantSettings)
  tenantName: string
  receiptHeader: string | null   // custom text like address, phone
  currency: string               // "PKR"

  // Order Info
  orderNumber: string            // "ORD-042"
  orderType: OrderType           // DINE_IN | TAKEAWAY | DELIVERY
  tableNumber: string | null     // "T-05"
  customerName: string | null
  createdBy: string              // cashier/waiter name
  createdAt: Date
  completedAt: Date | null

  // Items
  items: {
    productName: string
    variantName: string | null
    quantity: number
    unitPrice: number
    total: number                // quantity × unitPrice
    notes: string | null
  }[]

  // Pricing
  subtotal: number
  taxRate: number                // 0.17
  taxAmount: number
  serviceChargeRate: number      // 0.10
  serviceCharge: number
  discount: number
  total: number

  // Payment
  paymentMethod: PaymentMethod | null
  paymentStatus: PaymentStatus
  paidAmount: number | null

  // Footer (from TenantSettings)
  receiptFooter: string | null   // custom text like "Thank you!"
}
```

### KOT Data

```typescript
type KotData = {
  orderNumber: string
  orderType: OrderType
  tableNumber: string | null
  createdBy: string              // waiter who placed the order
  createdAt: Date

  items: {
    productName: string
    variantName: string | null
    quantity: number
    notes: string | null         // "Extra cheese, no onion"
    categoryName: string         // for optional grouping
  }[]

  // KOT-specific
  isReprint: boolean             // mark reprints so kitchen knows
  kotNumber: number | null       // sequential KOT counter (optional, future)
}
```

---

## Files to Create/Modify

### New Files

```
lib/shared/types/receipt.types.ts
  └── BillReceiptData, KotData type definitions

lib/client/utils/receipt.builder.ts
  └── buildBillReceiptData(order, tenantSettings) → BillReceiptData
  └── buildKotData(order) → KotData
  (pure functions — run client-side, no API calls)

components/pos/receipts/BillReceipt.tsx
  └── Print-optimized bill receipt component
  └── Receives BillReceiptData as props
  └── Styled for 80mm thermal paper (302px width)

components/pos/receipts/KotTicket.tsx
  └── Print-optimized KOT component
  └── Receives KotData as props
  └── Larger fonts, no prices, notes highlighted

components/pos/receipts/PrintFrame.tsx
  └── Reusable hidden iframe print utility
  └── Renders child component into iframe → triggers print
  └── Handles cleanup after print

styles/print.css
  └── @media print styles for receipt formatting
  └── Hide everything except receipt content
  └── Page size: 80mm width, no margins
```

### Modified Files

```
components/pos/history/components/OrderBillDrawer.tsx
  └── Replace "Print Invoice" button logic
  └── Use receipt builder to assemble data → render BillReceipt → PrintFrame

components/pos/orders/components/OrderDetailsDrawer.tsx
  └── Add "Print Bill" button in footer
  └── Add "Print KOT" button in footer (gated: order status >= CONFIRMED via OrderStatusGate)
  └── Both use client-side builder + PrintFrame

lib/shared/types/index.ts (or barrel export)
  └── Export new receipt types

prisma/schema.prisma (optional, Phase 2)
  └── Add receipt customization fields to TenantSettings
```

---

## Receipt Component Layout

### Bill Receipt (80mm / 302px)

```
┌──────────────────────────────┐
│      TENANT NAME (bold)      │  ← tenant.name
│    receiptHeader line 1      │  ← tenantSettings.receiptHeader
│    receiptHeader line 2      │    (address, phone, etc.)
│──────────────────────────────│
│ Order: ORD-042               │
│ Date: 28 Feb 2026, 7:25 PM  │
│ Type: Dine-In  Table: T-05  │
│ Cashier: Ahmed               │
│ Customer: Walk-in            │
│──────────────────────────────│
│ Item              Qty    Amt │
│──────────────────────────────│
│ Chicken Burger      2  1,200 │
│   Large                      │
│ Pepsi 500ml         2    300 │
│ Loaded Fries        1    450 │
│   >> Extra spicy             │
│──────────────────────────────│
│ Subtotal:              1,950 │
│ Tax (17%):               332 │
│ Service (10%):           195 │
│──────────────────────────────│
│ TOTAL:           PKR 2,477   │
│──────────────────────────────│
│ Payment: Cash                │
│ Status: PAID                 │
│──────────────────────────────│
│    receiptFooter text        │  ← tenantSettings.receiptFooter
│    "Thank you! Visit again!" │
└──────────────────────────────┘
```

### KOT (Kitchen Order Ticket)

```
┌──────────────────────────────┐
│     *** KITCHEN ORDER ***    │
│──────────────────────────────│
│ Order: ORD-042               │
│ Table: T-05 | Dine-In        │
│ Time: 7:25 PM                │
│ Waiter: Ali                  │
│──────────────────────────────│
│ Qty  Item                    │
│──────────────────────────────│
│  2   Chicken Burger (Large)  │
│      >> Extra cheese         │
│      >> No onion             │
│  1   Loaded Fries            │
│      >> Extra spicy          │
│  2   Pepsi 500ml             │
│──────────────────────────────│
│        ** NEW ORDER **       │
│     (or ** REPRINT ** )      │
└──────────────────────────────┘
```

---

## Integration Points

### 1. Bill Receipt — Triggered from OrderBillDrawer & OrderDetailsDrawer

**OrderBillDrawer** currently has a "Print Invoice" button. Replace its `onClick`:

```
Before: window.print()  (prints entire page)
After:  buildBillReceiptData(order, tenantSettings)
        → render <BillReceipt data={receiptData} />
        → inject into <PrintFrame /> (hidden iframe)
        → iframe.contentWindow.print()
```

The drawer itself stays as-is for bill preview. The print action renders a separate, print-optimized component.

**OrderDetailsDrawer** gets a new "Print Bill" button in the footer alongside "Modify Order" and "Pay Bills". Same logic — builds receipt data from cached order, prints via PrintFrame.

**Tenant settings needed:** The OrderBillDrawer/OrderDetailsDrawer (or their parent) needs access to tenant settings. Use the existing tenant settings query hook.

### 2. KOT — Manual Trigger from OrderDetailsDrawer

KOT is **always manually triggered** — no auto-print on status change.

**"Print KOT" button** appears in the OrderDetailsDrawer footer, gated by `OrderStatusGate` with `allowedStatuses` excluding PENDING and CANCELLED:
- Available from **CONFIRMED** through **COMPLETED** (and SERVED)
- Staff can print/reprint KOT anytime they need it
- First print on a CONFIRMED order: `isReprint: false`
- Subsequent prints or prints on later statuses: `isReprint: true` (so kitchen knows)

This covers the case where:
- A customer misplaces the KOT → reprint after completion
- Kitchen loses the ticket → reprint during PREPARING
- Staff wants a copy at any point → always available

### 3. Permission Integration

```typescript
// No new permissions needed — receipt printing is part of order operations
// orders.read → can view/print bill receipts
// orders.update → can confirm orders and print KOT
```

Receipts are a read operation on orders, not a separate resource. Keep it simple.

### 4. KOT on Item Modifications (Phase 2)

If items are added to an existing CONFIRMED order (order amendment), a supplementary KOT should print showing only the **new/changed items**. This is a Phase 2 concern — for now, full KOT reprint with `isReprint: true` is acceptable.

---

## PrintFrame Utility

The core print mechanism — a reusable component that renders receipt content into a hidden iframe and triggers the browser print dialog:

```
<PrintFrame> component:
  1. Creates a hidden iframe (display: none, off-screen)
  2. Renders the receipt React component into the iframe document
  3. Injects print.css into the iframe
  4. Calls iframe.contentWindow.print()
  5. Cleans up iframe after print dialog closes

Usage:
  const { printContent } = usePrintFrame()
  printContent(<BillReceipt data={receiptData} />)
```

This approach avoids polluting the main page with `@media print` hacks and gives full control over what appears on paper.

---

## Tenant Customization (Phase 2)

Extend `TenantSettings` with receipt display preferences:

```prisma
// Add to TenantSettings model
receiptShowTaxBreakdown    Boolean  @default(true)
receiptShowServiceCharge   Boolean  @default(true)
receiptShowCustomerInfo    Boolean  @default(true)
receiptShowOrderType       Boolean  @default(true)
receiptShowCashierName     Boolean  @default(true)
kotShowNotes               Boolean  @default(true)
kotGroupByCategory         Boolean  @default(false)
```

These are content toggles, not layout customization. The layout stays fixed (proven 80mm thermal format). Tenants control what information appears.

**Not recommended:** A drag-and-drop receipt layout editor. The complexity is massive, and every restaurant uses essentially the same receipt format. Content toggles + header/footer text covers 95% of customization needs.

---

## Implementation Order

### Phase 1: Core Receipt Printing

1. **Receipt types** — `BillReceiptData`, `KotData` in `lib/shared/types/receipt.types.ts`
2. **Receipt builder** — `buildBillReceiptData()`, `buildKotData()` pure functions in `lib/client/utils/receipt.builder.ts`
3. **Print CSS** — `styles/print.css` for 80mm thermal layout
4. **PrintFrame utility** — hidden iframe print mechanism (`components/pos/receipts/PrintFrame.tsx`)
5. **BillReceipt component** — print-optimized bill layout
6. **KotTicket component** — print-optimized KOT layout
7. **Wire into OrderBillDrawer** — replace current print button with PrintFrame approach
8. **Wire into OrderDetailsDrawer** — add "Print Bill" and "Print KOT" buttons in footer
   - "Print KOT" gated by OrderStatusGate: allowed when status is CONFIRMED, PREPARING, READY, SERVED, or COMPLETED

### Phase 2: Customization & Polish

9. **Tenant receipt settings** — add toggle fields to TenantSettings schema
10. **Settings UI** — receipt customization in admin settings
11. **Supplementary KOT** — print only new items on order amendments
12. **Reprint functionality** — reprint bill or KOT from order history

### Phase 3: Advanced (Future, When Needed)

13. **ESC/POS output** — direct thermal printer commands via QZ Tray or similar
14. **Multiple printer routing** — KOT → kitchen printer, Bill → cashier printer
15. **Digital receipts** — email/WhatsApp receipt sending
16. **Receipt storage** — audit trail in database (if regulatory requirements arise)

---

## Notes

- **Entirely client-side for Phase 1** — no new API routes, no server-side services. The receipt builder functions are pure data transformations that run in the browser using already-cached order + tenant settings data. No network request on print.
- **No new database tables** — receipts are derived from orders, not stored separately. The order itself is the source of truth.
- **No new permissions** — printing is gated by `orders.read` (bill) and `orders.update` (KOT via confirm action).
- **KOT is always manual** — staff clicks "Print KOT" when they need it. No auto-print on status transitions. Available from CONFIRMED through COMPLETED.
- **Printer setup is the restaurant's responsibility** — they configure their thermal printer as the default/selected printer in the OS. Our app just calls `window.print()`.
- **YAGNI** — Phase 1 covers the actual need (print bills and KOTs). ESC/POS, cloud printing, and receipt storage are future concerns that we build only when a real requirement surfaces.
