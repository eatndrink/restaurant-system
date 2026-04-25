# Phase 1D Completion Guide

## Status: 95% Complete - Backend Ready, Needs Database Setup & Testing

---

## ✅ What's Been Completed

### Backend Infrastructure
1. ✅ All services refactored to functional pattern
2. ✅ Workflow service with dynamic tenant configuration
3. ✅ Complete order CRUD API (create, read, update, delete)
4. ✅ Payment processing endpoint
5. ✅ Status transition validation via workflow
6. ✅ Barrel export files for clean imports
7. ✅ Shared types between frontend/backend
8. ✅ Zod validation schemas
9. ✅ Prisma schema updated with WorkflowTemplate
10. ✅ Linter passed

---

## ⚠️ Known Issues to Fix

### 1. **Unused `request` Parameters in Controller**
**Files:** `lib/server/controllers/order.controller.ts`

**Lines 67 & 179:** Remove unused `request` parameter
```typescript
// ❌ Current
async getOrderById(request: NextRequest, context: AuthContext, params: { id: string })

// ✅ Fix
async getOrderById(context: AuthContext, params: { id: string })
```

**Also update:** `app/api/orders/[id]/route.ts` to not pass `request`

### 2. **Not Using `parseQueryParams` Utility**
**Files:** All routes using query params

**Current:**
```typescript
const { searchParams } = new URL(request.url)
const queryParams = Object.fromEntries(searchParams.entries())
```

**Should be:**
```typescript
import { parseQueryParams } from '@/lib/server/utils/api.utils'
const queryParams = parseQueryParams(request)
```

### 3. **Service Export Consistency** (Optional - Minor)
**Current:** Services define functions separately then export object
```typescript
const getOrders = async () => { }
export const orderService = { getOrders }
```

**Optional:** Could match controller pattern (export object directly), but current approach is fine.

---

## 🚨 Critical: Database Setup Required

### Step 1: Verify Database Connection
```bash
# Check if database is accessible
bun run db:push
```

**If fails:** Check `.env` file for correct `DATABASE_URL`

### Step 2: Apply Schema Changes
```bash
# This adds WorkflowTemplate enum and updates TenantSettings
bun run db:push

# Verify changes
bun run db:studio
# Check: TenantSettings table should have workflowTemplate field
```

### Step 3: Seed Product Data (REQUIRED for Orders)
**Problem:** Orders need products, but we don't have product creation UI yet.

**Solution:** Add products to existing seed script or create minimal products:

**Option A: Update existing seed** (`prisma/seed.ts`)
```typescript
// Add to seed.ts after creating tenant
await prisma.product.createMany({
  data: [
    {
      tenantId: tenant.id,
      categoryId: category.id, // Assuming category exists
      name: 'Belgian Waffles',
      slug: 'belgian-waffles',
      price: 16.00,
      isActive: true,
      isAvailable: true
    },
    {
      tenantId: tenant.id,
      categoryId: category.id,
      name: 'Classic Lemonade',
      slug: 'classic-lemonade',
      price: 12.00,
      isActive: true,
      isAvailable: true
    },
    // Add 5-10 products for testing
  ]
})
```

**Option B: Manual via Prisma Studio**
```bash
bun run db:studio
# Navigate to Product table
# Add 5-10 test products manually
```

### Step 4: Verify Data with Script
Create validation script: `scripts/validate-order-data.ts`

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function validateOrderData() {
  console.log('🔍 Validating order prerequisites...\n')

  // Check tenants
  const tenants = await prisma.tenant.findMany()
  console.log(`✅ Tenants: ${tenants.length} found`)

  if (tenants.length === 0) {
    console.log('❌ No tenants found! Run: bun run db:seed')
    return
  }

  // Check products
  const products = await prisma.product.findMany({
    where: { isActive: true }
  })
  console.log(`${products.length > 0 ? '✅' : '❌'} Products: ${products.length} found`)

  if (products.length === 0) {
    console.log('⚠️  No products! Orders cannot be created.')
    console.log('   Add products via Prisma Studio or update seed script')
    return
  }

  // Check tables
  const tables = await prisma.table.findMany()
  console.log(`${tables.length > 0 ? '✅' : '⚠️ '} Tables: ${tables.length} found`)

  // Check workflow settings
  for (const tenant of tenants) {
    const settings = await prisma.tenantSettings.findUnique({
      where: { tenantId: tenant.id },
      select: { workflowTemplate: true }
    })
    console.log(`   ${tenant.name}: Workflow = ${settings?.workflowTemplate || 'NONE'}`)
  }

  console.log('\n✅ Order backend is ready for testing!')
}

validateOrderData()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

**Run it:**
```bash
bun scripts/validate-order-data.ts
```

---

## 🧪 Testing the Order API

### 1. Create Order
```bash
POST http://localhost:3000/api/orders
Headers:
  Authorization: Bearer <your-token>
  Content-Type: application/json

Body:
{
  "type": "DINE_IN",
  "customerName": "John Doe",
  "tableId": "<table-uuid>",
  "items": [
    {
      "productId": "<product-uuid>",
      "quantity": 2,
      "notes": "Extra crispy"
    }
  ]
}

Expected Response:
{
  "success": true,
  "data": {
    "id": "...",
    "orderNumber": "ORD-001",
    "status": "PENDING",
    "total": 35.20,
    "items": [...]
  },
  "message": "Order created successfully"
}
```

### 2. List Orders
```bash
GET http://localhost:3000/api/orders?status=PENDING&limit=10

Expected Response:
{
  "success": true,
  "data": {
    "orders": [...],
    "pagination": { "page": 1, "total": 5, "pages": 1 }
  }
}
```

### 3. Update Order Status
```bash
PATCH http://localhost:3000/api/orders/<order-id>
Body:
{
  "status": "CONFIRMED"
}

Expected: Status changes from PENDING → CONFIRMED
```

### 4. Process Payment
```bash
PATCH http://localhost:3000/api/orders/<order-id>
Body:
{
  "paymentMethod": "CASH",
  "paidAmount": 100.00
}

Expected: Order status → COMPLETED, table released
```

---

## 🎨 UI Integration - Next Steps

### Current UI Status
- ✅ OrderCard component with mock data
- ✅ Order filters UI
- ✅ POS Header with tabs
- ❌ Connected to real API

### Integration Tasks

#### Task 1: Replace Mock Data with Real API
**File:** `app/(protected)/orders/page.tsx`

```typescript
// ❌ Remove
import { MOCK_ORDERS } from '@/lib/shared/data/mock-orders'

// ✅ Add
import { useQuery } from '@tanstack/react-query'
import { orderService } from '@/lib/client/services/order.service'

export default function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders', selectedStatus, searchQuery],
    queryFn: () => orderService.getAll({
      status: selectedStatus === 'all' ? undefined : selectedStatus,
      search: searchQuery,
      limit: 20
    })
  })

  const orders = data?.orders || []
  // ... rest
}
```

#### Task 2: Create Order Modal (Sub-Phase 1E)
**Priority:** HIGH - Needed to create orders from UI

**Files to create:**
- `components/orders/CreateOrderModal.tsx`
- `components/orders/MenuSelector.tsx` - Browse products
- `components/orders/OrderCart.tsx` - Running total

#### Task 3: Payment Modal (Sub-Phase 1G)
**File:** `components/orders/PaymentModal.tsx`

```typescript
const handlePayment = async () => {
  await orderService.processPayment(orderId, {
    paymentMethod: selectedMethod,
    paidAmount: cashAmount
  })
}
```

#### Task 4: Workflow Settings UI
**File:** `app/(protected)/settings/page.tsx`

Add workflow selector:
```typescript
const workflows = ['SIMPLE', 'STANDARD', 'DELIVERY_FOCUSED']

<Select
  label="Order Workflow"
  value={workflowTemplate}
  onChange={(value) => updateTenantSettings({ workflowTemplate: value })}
>
  {workflows.map(w => (
    <SelectItem key={w} value={w}>
      {w === 'SIMPLE' ? 'Quick Service' : w === 'STANDARD' ? 'Full Restaurant' : 'Delivery Focused'}
    </SelectItem>
  ))}
</Select>
```

---

## 📝 Code Quality Improvements (Optional)

### 1. Fix Unused Parameters
```bash
# Edit lib/server/controllers/order.controller.ts
# Lines 67 & 179 - remove unused `request` parameter
```

### 2. Use Utility Functions
```bash
# Update all routes to use parseQueryParams from api.utils
```

### 3. Add JSDoc Comments
```typescript
/**
 * Create a new order with items and calculate totals
 * @param data - Order data with items array
 * @param userId - ID of user creating the order
 * @param tenantId - Tenant context
 * @returns Created order with items
 * @throws Error if products not found or invalid
 */
const createOrder = async (data, userId, tenantId) => { }
```

---

## 🚀 Ready for Phase 1E?

### Checklist Before Moving On:
- [ ] Database is connected and migrated (`bun run db:push` succeeds)
- [ ] Products exist in database (validated via script)
- [ ] API endpoints tested and working
- [ ] Fixed unused `request` parameters
- [ ] At least one tenant with valid settings exists

### If All Checked:
**You're ready for Sub-Phase 1E: Order Creation UI!**

---

## 📚 Documentation Updates Needed

### Update CLAUDE.md
Add troubleshooting section:
```markdown
## Order Management Troubleshooting

### "Some products not found" error
- Ensure products exist for the tenant via Prisma Studio
- Run validation script: `bun scripts/validate-order-data.ts`

### "Cannot transition from X to Y" error
- Check tenant's workflowTemplate setting
- Verify transition is allowed in workflow.service.ts

### Table not releasing after payment
- Check order.service.ts processPayment function
- Verify table.currentOrderId is set to null
```

---

## 🎯 Summary

**Backend:** ✅ 95% Complete
**Database:** ⚠️ Needs setup and seed data
**UI Integration:** ⏳ Next phase

**Critical Path:**
1. Fix database connection
2. Run `bun run db:push`
3. Add product seed data
4. Test API endpoints
5. Start UI integration (Phase 1E)

**Estimated Time to Full Completion:** 1-2 hours (mostly data setup)
