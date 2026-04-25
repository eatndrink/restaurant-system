# Future Features - Phase 1+ Enhancements

This document outlines features that are planned but not yet implemented in Phase 1 Order Management.

---

## 1. Receipt Generation & Printing

### Overview
Generate formatted receipts with tenant branding for completed orders, with print and reprint functionality.

### Requirements
- Use tenant settings for branding (receiptHeader, receiptFooter, currency)
- Format order items, totals, payment info, and change (if cash)
- Support browser print functionality
- Allow reprinting from order history

### Implementation Plan

#### Files to Create
- `lib/server/services/receipt.service.ts` - Generate receipt data with tenant branding
- `lib/shared/utils/receipt-formatter.ts` - Format receipt text/HTML
- `components/orders/ReceiptModal.tsx` - Preview & print receipt
- `components/orders/ReceiptButton.tsx` - Reusable button for printing

#### API Endpoints
```typescript
GET /api/orders/[id]/receipt
// Returns formatted receipt HTML/JSON with:
// - Tenant header (logo, name, address, phone)
// - Order details (number, date, table, customer)
// - Items with quantities and prices
// - Totals breakdown (subtotal, tax, service charge, total)
// - Payment details (method, amount paid, change)
// - Tenant footer (thank you message, contact info)
```

#### Receipt Format Example
```
========================================
        [TENANT LOGO/NAME]
        123 Main Street
        Phone: (123) 456-7890
========================================

Order #: ORD-001
Date: 2026-01-25 14:30
Table: B3
Served by: John Doe

----------------------------------------
ITEM                   QTY    PRICE
----------------------------------------
Lemon Butter Dory      x2     $101.00
Fried Rice             x1     $45.99
Banana Wrap            x2     $50.00
----------------------------------------
Subtotal:                     $196.99
Tax (12%):                    $23.64
Service Charge (10%):         $19.70
----------------------------------------
TOTAL:                        $240.33
========================================

Payment Method: CASH
Amount Paid: $250.00
Change: $9.67

========================================
   Thank you for dining with us!
   Visit us again at www.example.com
========================================
```

#### Integration Points
1. Add "Print Receipt" button in OrderDetailsDrawer footer (if order is COMPLETED and PAID)
2. Add "Print Receipt" action in PaymentModal success state
3. Add "Reprint Receipt" option in History page for completed orders
4. Use browser's `window.print()` API with styled print CSS

#### Business Logic
- Only allow receipt generation for COMPLETED orders
- Receipt shows actual payment received and change given
- Receipt includes waiter/staff who created the order
- Timestamp shows completion time, not creation time

---

## 2. History Page & Advanced Filtering

### Overview
Comprehensive order history with advanced search, filtering, and export capabilities.

### Requirements
- List all past orders with key information
- Advanced filtering (date range, order type, status, customer, table)
- Search by order number or customer name
- Export to CSV/PDF
- View order details (reuse OrderDetailsDrawer)
- Reprint receipts for completed orders

### Implementation Plan

#### Files to Create
- `app/(protected)/history/page.tsx` - History page layout
- `components/history/HistoryFilters.tsx` - Advanced filter controls
- `components/history/OrderListItem.tsx` - Compact order list item
- `components/history/DateRangePicker.tsx` - Date range selection
- `lib/client/services/export.service.ts` - Export orders to CSV/PDF

#### UI Design
Based on the design inspiration you showed:
- **Split-screen layout (desktop/tablet)**:
  - Left: Scrollable list of order cards
  - Right: Order details panel
  - Selected order highlighted in list
- **Mobile layout**:
  - List view with tap to open drawer (reuse OrderDetailsDrawer)

#### API Endpoints
```typescript
GET /api/orders/history
// Query params:
// - startDate, endDate (ISO strings)
// - status, type
// - search (order number or customer name)
// - page, limit (pagination)

GET /api/orders/export?format=csv|pdf&filters=...
// Returns downloadable file
```

#### Features
- **Date Range**: Today, Yesterday, Last 7 days, Last 30 days, Custom range
- **Quick Filters**: By status (tabs), by order type (chips)
- **Search**: Instant search by order number or customer name
- **Sort**: Latest first, Oldest first, Highest amount, Lowest amount
- **Pagination**: Infinite scroll or load more button
- **Actions**: View details, Reprint receipt, Refund (future)

#### Analytics Display
- Total orders count
- Total revenue for selected period
- Average order value
- Top selling items (if clicking "View Details")

---

## 3. RBAC (Role-Based Access Control) Enforcement

### Overview
Implement permission checks throughout the UI to show/hide features based on user roles and permissions.

### Current State
- RBAC infrastructure exists (permissions system, middleware, usePermissions hook)
- Permission gates available (`<PermissionGate>`, `<RouteProtection>`)
- NOT currently enforced in Order Management UI

### Implementation Plan

#### Permission Structure for Orders
```typescript
// Existing permissions (defined in seed data)
permissions = {
  "orders.read": "View orders",
  "orders.create": "Create new orders",
  "orders.update": "Modify existing orders",
  "orders.delete": "Cancel orders",
  "orders.payment": "Process payments"
}

// Role assignments (example)
WAITER = ["orders.read", "orders.create", "orders.update"]
CASHIER = ["orders.read", "orders.payment"]
MANAGER = ["orders.*"] // All order permissions
```

#### Files to Update

1. **OrderCard.tsx**
```typescript
const canEdit = hasPermission("orders.update")
const canPay = hasPermission("orders.payment")

// Show/hide buttons based on permissions
{canEdit && <Button onPress={openDetails}>See Details</Button>}
{canPay && showPayButton && <Button onPress={openPayment}>Pay Bills</Button>}
```

2. **OrderDetailsDrawer.tsx**
```typescript
const canModifyItems = hasPermission("orders.update")
const canChangeStatus = hasPermission("orders.update")
const canProcessPayment = hasPermission("orders.payment")

// Conditional rendering
isEditable={canModifyItems && order.status !== "COMPLETED"}
{canChangeStatus && validNextStatuses.length > 0 && <StatusControl />}
{canProcessPayment && <PayBillButton />}
```

3. **PaymentModal.tsx**
```typescript
// Already restricted by only showing "Pay Bills" button to authorized users
// Additional validation on backend ensures security
```

4. **Orders Page**
```typescript
const canCreateOrder = hasPermission("orders.create")

// Disable or hide "Create Order" button
<Button onPress={onOpen} isDisabled={!canCreateOrder}>
  Create Order
</Button>
```

#### Business Rules by Role

**Waiter**:
- ✅ Can view all orders
- ✅ Can create new orders
- ✅ Can modify PENDING orders (add/remove items)
- ✅ Can advance order status (PENDING → CONFIRMED)
- ❌ Cannot process payments
- ❌ Cannot cancel orders after CONFIRMED

**Cashier**:
- ✅ Can view all orders
- ✅ Can process payments
- ❌ Cannot create orders
- ❌ Cannot modify order items
- ❌ Cannot change order status

**Manager**:
- ✅ Full access to all order operations
- ✅ Can cancel orders at any status
- ✅ Can modify orders even after confirmed (with audit trail)
- ✅ Can process refunds (future feature)
- ✅ Can view history and analytics

#### Backend Validation
- All API routes already use `withPermission()` middleware
- Permission checks happen on both frontend (UX) and backend (security)
- Backend is source of truth - frontend only for better UX

#### Implementation Priority
- **Phase 2**: After core order management is fully functional
- **Rationale**: Easier to test full workflow first, then add restrictions
- **Testing**: Create users with different roles, verify access restrictions

---

## 4. Additional Future Features (Phase 2+)

### Order Modifications with Audit Trail
- Track all changes to orders (items added/removed, status changes)
- Show modification history in OrderDetailsDrawer
- Display who made each change and when

### Split Billing
- Allow splitting order amount across multiple payments
- Support scenarios like "Table 5 wants to split bill 3 ways"
- Track partial payments

### Discounts & Promotions
- Apply percentage or fixed discounts to orders
- Require manager approval for discounts above threshold
- Track discount reasons for reporting

### Customer Management
- Save customer information (name, phone, email)
- Customer order history
- Loyalty points integration

### Kitchen Display System (KDS)
- Separate view for kitchen staff
- Shows only orders with status CONFIRMED or PREPARING
- Large, touch-friendly interface
- Auto-advance status when items ready

### Reservation Integration
- Link orders to table reservations
- Pre-order for reservations
- Notify when reserved table's party arrives

### Inventory Integration
- Deduct ingredients when orders placed
- Alert when items low stock
- Automatic "mark unavailable" for out-of-stock items

### Multi-language Support
- Support multiple languages for receipts
- Language preference per tenant
- Translations for UI

### Advanced Reporting
- Sales by hour/day/week/month
- Peak hours analysis
- Staff performance metrics
- Popular items by time of day
- Customer analytics

---

## Notes

All future features are designed with the existing architecture in mind:
- Follow established patterns (API → Validation → Controller → Service)
- Use TanStack Query for server state
- Maintain type safety with shared types
- Keep mobile-responsive
- Ensure multi-tenant isolation
