# Phase 1: Order Management - Detailed Implementation Plan

## 📋 Overview
Build the complete order management system following the Figma design with a tab-based layout and order card grid interface.

---

## ✅ Schema Analysis

### What Schema Supports:
- ✅ **Order Status Flow (Simple)**: `PENDING → CONFIRMED → COMPLETED`
- ✅ **Order Status Flow (Extended)**: `PENDING → CONFIRMED → PREPARING → READY → SERVED → COMPLETED`
  - Schema has: `PENDING, CONFIRMED, PREPARING, READY, SERVED, COMPLETED, CANCELLED`
  - **We can easily extend from 3 to 5+ statuses later**

- ✅ **Order Types**:
  - `DINE_IN` (with table assignment)
  - `TAKEAWAY` (no table)
  - `DELIVERY` (available but not using in Phase 1)
  - **Quick Counter Service**: We'll use `TAKEAWAY` type without customer name

- ✅ **Payment Methods**:
  - `CASH` (with change calculation)
  - `CARD` (status only, no integration)
  - Schema also has `BANK_TRANSFER, DIGITAL_WALLET` for future

- ✅ **Order Modifications**:
  - Can edit while status = `PENDING`
  - Can cancel before `CONFIRMED`
  - Cancelled orders stored with `CANCELLED` status

- ✅ **Multi-tenant & Permissions**: Full support via existing infrastructure

### Key Schema Fields:
```typescript
Order {
  orderNumber: String       // Auto-generated: ORD-001, ORD-002
  type: OrderType          // DINE_IN, TAKEAWAY, DELIVERY
  status: OrderStatus      // PENDING → CONFIRMED → COMPLETED (Phase 1)
  customerName: String?    // Optional
  tableId: String?         // Only for DINE_IN
  createdById: String      // Auto-assigned to logged-in user

  // Pricing (auto-calculated from tenant settings)
  subtotal: Float
  taxAmount: Float
  serviceCharge: Float
  total: Float

  // Payment
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod?
  paidAmount: Float?       // For change calculation
}
```

---

## 🎨 UI Structure (From Figma)

### Layout Architecture:
1. **Remove**: Current "RFC POS" header with separate navigation
2. **Add**: Single unified header with:
   - Tab navigation (solid variant): Dashboard, Orders, Tables, Menu, Reports, Settings
   - Right side: Avatar with logout dropdown

### Orders Tab UI Components:
```
┌─────────────────────────────────────────────────────────────────┐
│ [Order Icon] Order        [Search Field]    [+ Create New Order] │
├─────────────────────────────────────────────────────────────────┤
│ [All 20] [Pending 5] [Confirmed 8] [Completed 7]    Sort: Latest│
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                       │
│  │Order Card│  │Order Card│  │Order Card│  ...                  │
│  └──────────┘  └──────────┘  └──────────┘                       │
└─────────────────────────────────────────────────────────────────┘
```

### Order Card Anatomy:
```
┌────────────────────────────────────────────┐
│ Order# DI104 / Dine In    Mon, 17 Feb 12:24│
├────────────────────────────────────────────┤
│  [B3]  Customer Name                       │
│        Eve                                 │
├────────────────────────────────────────────┤
│  [🥧 10%]  In Progress • ─→  10 Items →   │
├────────────────────────────────────────────┤
│  Items              Qty    Price           │
│  ☐ Belgian Waffles    2    $ 32.00         │
│  ☐ Classic Lemonade   3    $ 36.00         │
│  ☐ Creamy Garlic...   4    $ 60.00         │
│  ☐ Spicy Tuna...      1    $ 28.00         │
│                                             │
│  Total                     $ 156.00        │
├────────────────────────────────────────────┤
│  [See Details]           [Pay Bills]       │
└────────────────────────────────────────────┘
```

**Card Features:**
- Avatar with initials (first 2 chars of customer name)
- Circular progress indicator (10%, 40%, 100% based on status)
- Status badge with color coding
- Scrollable items list with checkboxes (for selection/verification)
- Action buttons: "See Details" (outlined), "Pay Bills" (filled)

---

## 🚀 Sub-Phase Breakdown

### **Sub-Phase 1A: Layout & Navigation (Priority)**
> Create the unified tab-based header layout

**Files to Create/Modify:**
- `app/(protected)/layout.tsx` - Main POS layout with tab navigation
- `components/pos/POSHeader.tsx` - Header with tabs and user avatar
- `components/pos/UserMenu.tsx` - Logout dropdown menu
- Update route structure

**Features:**
- ✅ Tab navigation: Dashboard, Orders, Tables, Menu, Reports, Settings
- ✅ Active tab highlighting
- ✅ User avatar with name and role
- ✅ Logout dropdown with redirect
- ✅ Responsive design (mobile/tablet)

**Design Notes:**
- Use HeroUI Tabs component with `variant="solid"`
- Match exact spacing and styling from Figma
- Icons: Use Phosphor icons to match existing pattern

---

### **Sub-Phase 1B: Order Card UI Component (Mock Data)**
> Build the order card component with static mock data

**Files to Create:**
- `app/(protected)/orders/page.tsx` - Orders list page
- `components/orders/OrderCard.tsx` - Individual order card
- `components/orders/OrderProgress.tsx` - Circular progress indicator
- `components/orders/OrderItemsList.tsx` - Items list with checkboxes
- `lib/shared/types/order.types.ts` - TypeScript types
- `lib/shared/constants/order.constants.ts` - Status colors, labels

**Mock Data Structure:**
```typescript
const mockOrders = [
  {
    id: '1',
    orderNumber: 'DI104',
    type: 'DINE_IN',
    status: 'PENDING',
    customerName: 'Eve',
    tableNumber: 'T5',
    items: [
      { name: 'Belgian Waffles', quantity: 2, price: 32.00 },
      { name: 'Classic Lemonade', quantity: 3, price: 36.00 },
      // ... more items
    ],
    total: 156.00,
    createdAt: '2025-02-17T12:24:00',
    progress: 10 // Percentage based on status
  }
]
```

**Features:**
- ✅ Order card grid layout (responsive)
- ✅ Avatar generation from customer name
- ✅ Circular progress indicator (10% → 50% → 100%)
- ✅ Status badge with color coding
- ✅ Items list with scrolling (max 4 items visible)
- ✅ "See Details" and "Pay Bills" buttons (mock actions)

**Design Matching:**
- Card radius, shadows, spacing match Figma exactly
- Progress colors: Orange (Pending), Yellow (Confirmed), Green (Completed)
- Typography: Match font sizes and weights

---

### **Sub-Phase 1C: Order Filters & Search**
> Add filtering and search functionality

**Files to Create/Modify:**
- `components/orders/OrderFilters.tsx` - Status filter chips
- `components/orders/OrderSearch.tsx` - Search input
- `components/orders/OrderSort.tsx` - Sort dropdown
- `hooks/useOrderFilters.ts` - Filter logic (client-side for now)

**Features:**
- ✅ Filter chips: All (20), Pending (5), Confirmed (8), Completed (7)
- ✅ Badge counts update dynamically
- ✅ Search by Order ID or Customer Name
- ✅ Sort: Latest Order, Oldest Order, Order Type
- ✅ Active filter highlighting

---

### **Sub-Phase 1D: Order Creation API & Backend**
> Build the order creation flow (API → Controller → Service)

**Files to Create:**
- `app/api/orders/route.ts` - GET (list) & POST (create)
- `lib/server/controllers/order.controller.ts` - Business logic
- `lib/server/services/order.service.ts` - Database operations
- `lib/shared/validations/order.schema.ts` - Zod validation
- `lib/server/utils/order-number.util.ts` - Auto-generate order numbers

**API Endpoints:**
```typescript
POST /api/orders
Body: {
  type: 'DINE_IN' | 'TAKEAWAY',
  customerName?: string,
  tableId?: string,
  items: [
    { productId: string, quantity: number, notes?: string }
  ]
}
Response: { order: Order, message: string }

GET /api/orders
Query: ?status=PENDING&type=DINE_IN&search=DI104
Response: { orders: Order[], total: number }
```

**Features:**
- ✅ Auto-generate order numbers (ORD-001, ORD-002)
- ✅ Calculate subtotal, tax, service charge from tenant settings
- ✅ Auto-assign to logged-in user (createdById)
- ✅ Validate product availability
- ✅ Tenant scoping (filter by current tenant)
- ✅ Update table status to OCCUPIED for dine-in

**Validation Rules:**
- At least 1 item required
- Customer name optional (except for dine-in with table)
- Table required only if type = DINE_IN
- Quantity must be > 0

---

### **Sub-Phase 1E: Order Creation Modal/Page**
> Build the order creation UI

**Files to Create:**
- `components/orders/CreateOrderModal.tsx` - Main creation modal
- `components/orders/MenuSelector.tsx` - Product browsing
- `components/orders/OrderCart.tsx` - Cart with running total
- `components/orders/OrderTypeSelector.tsx` - DINE_IN / TAKEAWAY
- `lib/client/queries/product.query.ts` - Fetch products
- `lib/client/queries/order.query.ts` - Create order mutation
- `lib/client/services/order.service.ts` - Order API calls

**Features:**
- ✅ Select order type (Dine-In / Takeaway / Quick Counter)
- ✅ Browse menu by categories
- ✅ Add items to cart with quantity
- ✅ Display running total with tax breakdown
- ✅ Optional: Select table (for dine-in)
- ✅ Optional: Customer name input
- ✅ Create order button with optimistic updates

**Flow:**
1. Click "Create New Order" button
2. Modal opens → Select order type
3. Browse menu → Add items to cart
4. (If dine-in) → Select table
5. (Optional) → Enter customer name
6. Review total → Confirm creation
7. Optimistic UI update → Show success toast

---

### **Sub-Phase 1F: Order Details & Modification**
> View and edit existing orders

**Files to Create:**
- `components/orders/OrderDetailsModal.tsx` - Full order details
- `components/orders/EditOrderForm.tsx` - Edit items while PENDING
- `app/api/orders/[id]/route.ts` - GET, PATCH, DELETE
- `app/api/orders/[id]/items/route.ts` - Add/remove items

**Features:**
- ✅ View full order details (all items, pricing breakdown)
- ✅ Edit order (add/remove items) while status = PENDING
- ✅ Change order status (PENDING → CONFIRMED)
- ✅ Cancel order (only before CONFIRMED)
- ✅ Cancelled orders marked in DB with CANCELLED status
- ✅ Permission checks (orders.update, orders.delete)

---

### **Sub-Phase 1G: Payment Processing**
> Handle payments and complete orders

**Files to Create:**
- `components/orders/PaymentModal.tsx` - Payment interface
- `components/orders/PaymentMethodSelector.tsx` - Cash/Card
- `components/orders/ChangeCalculator.tsx` - Cash change calculation
- `app/api/orders/[id]/payment/route.ts` - Process payment

**Features:**
- ✅ Select payment method (Cash / Card)
- ✅ For CASH: Optional "Amount Received" field → Show change
- ✅ For CARD: Just mark as paid (no integration)
- ✅ Update order status to COMPLETED
- ✅ Update payment status to PAID
- ✅ Release table (set to AVAILABLE)
- ✅ Trigger receipt generation

**Payment Flow:**
1. Click "Pay Bills" on order card
2. Modal shows: Order total, payment method selector
3. If Cash → Show "Amount Received" input
4. Calculate change: `received - total`
5. Confirm payment → Update order status
6. Show success → Option to print receipt

---

### **Sub-Phase 1H: Receipt Generation & Printing**
> Generate and print receipts

**Files to Create:**
- `components/orders/ReceiptPreview.tsx` - Receipt preview modal
- `lib/server/services/receipt.service.ts` - Generate receipt data
- `lib/shared/utils/receipt-formatter.ts` - Format receipt text
- `components/orders/PrintButton.tsx` - Print handler

**Features:**
- ✅ Generate receipt with tenant branding
- ✅ Include: Outlet name, address, order number, items, totals
- ✅ Use tenant settings for header/footer
- ✅ Thermal printer format (80mm width)
- ✅ Browser print dialog
- ✅ Reprint functionality (from history - Sub-Phase 1I)

**Receipt Format:**
```
=====================================
         RFC RESTAURANT
      123 Mall Road, Lahore
         Tel: 042-1234567
=====================================
Order#: DI104
Date: Mon, 17 Feb 2025 12:24 PM
Table: T5
Waiter: Ahmed

-------------------------------------
Item                 Qty      Price
-------------------------------------
Belgian Waffles       2      32.00
Classic Lemonade      3      36.00
Creamy Garlic Chi...  4      60.00
Spicy Tuna Tarta...   1      28.00
-------------------------------------
Subtotal:                   156.00
Tax (5%):                     7.80
Service Charge (10%):        15.60
-------------------------------------
TOTAL:                      179.40
-------------------------------------
Payment: Cash
Received:                   200.00
Change:                      20.60
=====================================
    Thank you for dining with us!
=====================================
```

---

### **Sub-Phase 1I: Order History & Reprint**
> View past orders and reprint receipts

**Files to Create:**
- `components/orders/OrderHistory.tsx` - Recent orders list
- `components/orders/OrderHistoryCard.tsx` - Compact card view
- Add date range filter to existing filters

**Features:**
- ✅ View completed orders
- ✅ Filter by date range (Today, Yesterday, Last 7 days, Custom)
- ✅ Search historical orders
- ✅ Reprint receipt for any completed order
- ✅ View order details (read-only)

---

### **Sub-Phase 1J: Real-time Updates & Polish**
> Testing, error handling, and UX improvements

**Features:**
- ✅ Loading states for all async operations
- ✅ Error handling with user-friendly messages
- ✅ Optimistic updates for better UX
- ✅ Empty states (no orders, no items)
- ✅ Confirmation dialogs (cancel order, etc.)
- ✅ Mobile responsiveness
- ✅ Keyboard shortcuts (optional)
- ✅ Performance optimization

---

## 📊 Implementation Order (My Recommendation)

**Option A: Design-First Approach (Your Suggestion)**
1. Sub-Phase 1A: Layout & Navigation ⭐
2. Sub-Phase 1B: Order Card UI (Mock Data) ⭐
3. Sub-Phase 1C: Filters & Search
4. Sub-Phase 1D: Backend API
5. Sub-Phase 1E: Order Creation
6. Rest follows...

**Option B: Full-Stack Iterative (My Suggestion)**
1. Sub-Phase 1A: Layout & Navigation ⭐
2. Sub-Phase 1D: Backend API (Orders CRUD) ⭐
3. Sub-Phase 1E: Order Creation Modal
4. Sub-Phase 1B: Order Card UI (Real Data)
5. Sub-Phase 1C: Filters & Search
6. Rest follows...

**Why Option B?**
- Build with real data from the start
- Easier to catch data shape mismatches early
- No throwaway mock data code
- More satisfying progress (working features vs static UI)

**Why Option A?**
- See visual progress faster
- Validate design decisions early
- Can demo UI to stakeholders
- Match your preference ("cards UI first")

---

## 🎯 Clarification Questions

### 1. **Implementation Order**
Which approach do you prefer: **Option A (Design-First)** or **Option B (Full-Stack)**?

### 2. **Table Selection**
For Phase 1, since table management comes in Phase 2:
- Should we show a simple dropdown of table numbers for dine-in orders?
- Or skip table assignment entirely and just track order type?
- **My suggestion**: Simple dropdown with existing tables, enhance in Phase 2

### 3. **Quick Counter Service**
You mentioned "counter/quick" for crowded situations:
- Should this be a separate button "Quick Order" that auto-fills type=TAKEAWAY, no customer name?
- Or just make customer name optional for all takeaway orders?

### 4. **Order Number Format**
Schema has `orderNumber` as string. Format preference?
- `DI104` (DI=Dine-In, TA=Takeaway, then number)?
- `ORD-001`, `ORD-002` (simple sequential)?
- Include date: `20250217-001`?

### 5. **Circular Progress Calculation**
How should progress % map to status?
- **3 Statuses**: PENDING=10%, CONFIRMED=50%, COMPLETED=100%
- **5 Statuses**: PENDING=20%, CONFIRMED=40%, PREPARING=60%, SERVED=80%, COMPLETED=100%

### 6. **Customer Name Requirement**
- Required for Dine-In orders?
- Optional for Takeaway?
- Skip entirely for Quick Counter?

### 7. **Starting Point**
Ready to start with **Sub-Phase 1A (Layout & Navigation)**?
- I'll remove the "RFC POS" header
- Build the tab-based navigation matching Figma
- Add avatar with logout dropdown

---

## 📅 Estimated Timeline

| Sub-Phase | Description | Time | Status |
|-----------|-------------|------|--------|
| 1A | Layout & Navigation | 2-3 hours | ⏳ Pending |
| 1B | Order Card UI (Mock) | 3-4 hours | ⏳ Pending |
| 1C | Filters & Search | 2 hours | ⏳ Pending |
| 1D | Backend API | 4-5 hours | ⏳ Pending |
| 1E | Order Creation | 4-5 hours | ⏳ Pending |
| 1F | Order Details/Edit | 3-4 hours | ⏳ Pending |
| 1G | Payment Processing | 3-4 hours | ⏳ Pending |
| 1H | Receipt Generation | 3-4 hours | ⏳ Pending |
| 1I | Order History | 2-3 hours | ⏳ Pending |
| 1J | Polish & Testing | 3-4 hours | ⏳ Pending |

**Total: ~30-40 hours** spread across multiple days/sessions

---

## 🚦 Ready to Start?

Answer the clarification questions above, then we'll begin with **Sub-Phase 1A: Layout & Navigation**! 🚀
