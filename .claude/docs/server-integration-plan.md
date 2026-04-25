# Server Integration Plan - Phase 1 Completion

This document outlines the remaining work to fully integrate the Order Management UI with backend APIs.

---

## Current State

### ✅ Already Implemented (Backend)
- `GET /api/orders` - List orders with filters
- `POST /api/orders` - Create order
- `POST /api/orders/with-payment` - Create order with payment
- `GET /api/orders/[id]` - Get single order
- `PATCH /api/orders/[id]` - Update order (status, items, payment)
- `DELETE /api/orders/[id]` - Cancel order
- Workflow service with status transition validation
- React Query hooks for all operations

### ❌ Missing Integrations (Frontend)
- OrderDetailsDrawer needs to call actual mutation hooks
- Tenant settings (taxRate, serviceCharge, workflowTemplate) hardcoded
- Status transition labels are generic, need action-oriented mapping
- Optimistic updates with undo functionality

---

## Implementation Tasks

### 1. Fetch and Use Tenant Settings

#### Problem
Currently hardcoded:
```typescript
const orderCreation = useOrderCreation({
  taxRate: 0.12, // TODO: Get from tenant settings
  serviceCharge: 0.1
})
const workflowTemplate = "STANDARD" // TODO: Fetch from tenant settings
```

#### Solution A: Add to Auth Context (Recommended)
Store tenant settings in Zustand auth store when user logs in.

**Files to modify:**
- `lib/client/stores/auth.store.ts` - Add tenantSettings to state
- `lib/client/services/auth.service.ts` - Include settings in getCurrentUser response
- `app/api/auth/me/route.ts` - Include tenantSettings in user response

**Implementation:**
```typescript
// lib/client/stores/auth.store.ts
interface AuthState {
  user: AuthUser | null
  tenantSettings: TenantSettings | null // ADD THIS
  // ... existing fields
}

// When user logs in, fetch tenant settings
setAuth: (user: AuthUser, tenantSettings: TenantSettings) => {
  set({
    user,
    tenantSettings, // Store settings
    isAuthenticated: true,
    currentTenant: user.tenant
  })
}
```

**Benefits:**
- Settings available immediately without extra API calls
- Single source of truth
- Updates automatically when user switches tenant (future multi-tenant support)

#### Solution B: Create useTenantSettings Hook
Separate query hook for fetching settings.

**Files to create:**
- `lib/client/queries/tenant.query.ts` - Add `useTenantSettings()` hook

**Implementation:**
```typescript
export function useTenantSettings(tenantId: string) {
  return useQuery({
    queryKey: ["tenant-settings", tenantId],
    queryFn: () => tenantService.getSettings(tenantId),
    staleTime: 5 * 60 * 1000 // Cache for 5 minutes
  })
}
```

**Decision:** Use Solution A (Auth Context) for better performance.

---

### 2. Integrate Order Items Update

#### Current Code (OrderDetailsDrawer)
```typescript
const handleConfirmAddItems = () => {
  logger.info("Adding items to order:", Array.from(orderCreation.items.values()))
  setIsAddingItems(false)
  orderCreation.reset()
}
```

#### Integration
```typescript
import { useUpdateOrderItems } from "@/lib/client/queries/order.query"

const updateItemsMutation = useUpdateOrderItems()

const handleConfirmAddItems = async () => {
  if (!order) return

  const newItems = Array.from(orderCreation.items.values()).map(item => ({
    productId: item.product.id,
    quantity: item.quantity,
    notes: item.notes
  }))

  // Merge with existing items
  const existingItems = order.items.map(item => ({
    productId: item.id, // Assuming product ID is stored
    quantity: item.quantity,
    notes: item.notes
  }))

  const allItems = [...existingItems, ...newItems]

  try {
    await updateItemsMutation.mutateAsync({
      id: order.id,
      data: { items: allItems }
    })
    setIsAddingItems(false)
    orderCreation.reset()
  } catch (error) {
    // Error already handled by mutation toast
  }
}
```

#### Handle Quantity Update
```typescript
const handleUpdateQuantity = async (itemId: string, quantity: number) => {
  if (!order || quantity < 1) return

  const updatedItems = order.items.map(item =>
    item.id === itemId
      ? { ...item, quantity }
      : item
  ).map(item => ({
    productId: item.id,
    quantity: item.quantity,
    notes: item.notes
  }))

  try {
    await updateItemsMutation.mutateAsync({
      id: order.id,
      data: { items: updatedItems }
    })
  } catch (error) {
    // Error handled by mutation
  }
}
```

#### Handle Item Removal
```typescript
const handleRemoveItem = async (itemId: string) => {
  if (!order) return

  const updatedItems = order.items
    .filter(item => item.id !== itemId)
    .map(item => ({
      productId: item.id,
      quantity: item.quantity,
      notes: item.notes
    }))

  try {
    await updateItemsMutation.mutateAsync({
      id: order.id,
      data: { items: updatedItems }
    })
  } catch (error) {
    // Error handled by mutation
  }
}
```

---

### 3. Integrate Status Changes with Action-Oriented Labels

#### Status Label Mapping
Create constants for action-oriented labels:

**File:** `lib/shared/constants/order.constants.ts`

```typescript
export const ORDER_STATUS_ACTIONS: Record<OrderStatus, string> = {
  PENDING: "Confirm Order",
  CONFIRMED: "Send to Kitchen",
  PREPARING: "Mark as Ready",
  READY: "Serve to Customer",
  SERVED: "Complete Order",
  COMPLETED: "Order Completed",
  CANCELLED: "Order Cancelled"
}

// For display in buttons/dropdowns
export const ORDER_STATUS_NEXT_ACTIONS: Record<OrderStatus, Record<OrderStatus, string>> = {
  PENDING: {
    CONFIRMED: "Confirm Order",
    CANCELLED: "Cancel Order"
  },
  CONFIRMED: {
    PREPARING: "Send to Kitchen",
    CANCELLED: "Cancel Order"
  },
  PREPARING: {
    READY: "Mark as Ready",
    CANCELLED: "Cancel Order"
  },
  READY: {
    SERVED: "Serve to Customer",
    CANCELLED: "Cancel Order"
  },
  SERVED: {
    COMPLETED: "Complete Order"
  },
  COMPLETED: {},
  CANCELLED: {}
}
```

#### Get Valid Transitions from Backend

**Option 1:** Fetch from API (More Dynamic)
```typescript
// Create new API endpoint
GET /api/workflow/transitions?tenantId=xxx&currentStatus=PENDING
// Returns: { validStatuses: ["CONFIRMED", "CANCELLED"] }

// Hook in OrderDetailsDrawer
const { data: transitions } = useQuery({
  queryKey: ["workflow-transitions", order?.status, currentTenant?.id],
  queryFn: () => workflowService.getValidTransitions(
    currentTenant!.id,
    order!.status
  ),
  enabled: !!order && !!currentTenant
})
```

**Option 2:** Include in Order Response (Faster)
Modify backend `order.service.ts` to include validNextStatuses:

```typescript
// lib/server/services/order.service.ts
async function toOrder(prismaOrder: any, tenantId: string): Promise<Order> {
  // Get valid transitions for this order
  const validNextStatuses = await workflowService.getValidTransitions(
    tenantId,
    prismaOrder.status as OrderStatus
  )

  return {
    id: prismaOrder.id,
    // ... existing fields
    validNextStatuses // ADD THIS
  }
}
```

**Decision:** Use Option 2 (Include in response) - Faster, single API call.

#### Implement Status Change with Optimistic Update

```typescript
import { useUpdateOrderStatus } from "@/lib/client/queries/order.query"

const updateStatusMutation = useUpdateOrderStatus()

const handleStatusChange = async (newStatus: string, closeDrawer: () => void) => {
  if (!order) return

  try {
    await updateStatusMutation.mutateAsync({
      id: order.id,
      data: { status: newStatus as OrderStatus }
    })

    // Show success toast with undo (implemented in mutation onSuccess)
    // Toast will include "Undo" button that reverts the status change

    // If advancing to COMPLETED, close drawer and maybe open payment
    if (newStatus === "COMPLETED" && order.paymentStatus !== "PAID") {
      closeDrawer()
      if (onOpenPayment) {
        onOpenPayment(order.id)
      }
    }
  } catch (error) {
    // Error handled by mutation (shows error toast)
  }
}
```

#### Add Undo Functionality to useUpdateOrderStatus

**File:** `lib/client/queries/order.query.ts`

```typescript
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderStatusRequest }) =>
      orderService.updateStatus(id, data),

    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ORDER_QUERY_KEYS.detail(id) })

      // Snapshot previous value
      const previousOrder = queryClient.getQueryData<Order>(ORDER_QUERY_KEYS.detail(id))

      // Optimistically update
      if (previousOrder) {
        queryClient.setQueryData<Order>(ORDER_QUERY_KEYS.detail(id), {
          ...previousOrder,
          status: data.status,
        })
      }

      return { previousOrder }
    },

    onSuccess: (updatedOrder, variables, context) => {
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })

      // Update detail cache
      queryClient.setQueryData(ORDER_QUERY_KEYS.detail(updatedOrder.id), updatedOrder)

      // Show success toast with undo
      const previousStatus = context?.previousOrder?.status
      toast.success(
        `Order status updated to ${ORDER_STATUS_LABELS[updatedOrder.status]}`,
        {
          action: {
            label: "Undo",
            onClick: async () => {
              if (previousStatus) {
                // Revert status
                await orderService.updateStatus(updatedOrder.id, { status: previousStatus })
                queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.lists() })
                queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.detail(updatedOrder.id) })
                toast.success("Status change undone")
              }
            }
          },
          duration: 5000 // 5 seconds to undo
        }
      )
    },

    onError: (error: any, variables, context) => {
      // Rollback on error
      if (context?.previousOrder) {
        queryClient.setQueryData(
          ORDER_QUERY_KEYS.detail(variables.id),
          context.previousOrder
        )
      }
      toast.error(error.message || 'Failed to update order status')
    },
  })
}
```

**Note:** This requires toast library to support action buttons. If not supported, use simple success toast without undo.

---

### 4. Update OrderDetailsDrawer UI

#### Display Action-Oriented Status Button

```typescript
// In OrderDetailsDrawer.tsx
import { ORDER_STATUS_NEXT_ACTIONS } from "@/lib/shared/constants/order.constants"

// Get action label for next status
const getNextStatusAction = (currentStatus: OrderStatus, nextStatus: OrderStatus) => {
  return ORDER_STATUS_NEXT_ACTIONS[currentStatus]?.[nextStatus] || nextStatus
}

// In render
{validNextStatuses.length === 1 ? (
  <Button
    color="primary"
    radius="lg"
    endContent={<ArrowRight size={18} weight="bold" />}
    onPress={() => handleStatusChange(validNextStatuses[0], onClose)}
    isLoading={updateStatusMutation.isPending}
  >
    {getNextStatusAction(order.status, validNextStatuses[0])}
  </Button>
) : validNextStatuses.length > 1 ? (
  <Select
    placeholder="Select action"
    size="sm"
    radius="lg"
    className="w-64"
    onChange={(e) => handleStatusChange(e.target.value, onClose)}
  >
    {validNextStatuses.map((status) => (
      <SelectItem key={status} value={status}>
        {getNextStatusAction(order.status, status as OrderStatus)}
      </SelectItem>
    ))}
  </Select>
) : null}
```

---

### 5. Handle Special Case: Paid Orders Should Show COMPLETED

#### Business Rule
When user clicks "Pay Bills" and payment is successful, order should automatically advance to COMPLETED status.

#### Current Flow
1. User clicks "Pay Bills" → Opens PaymentModal
2. User confirms payment → `processPayment` API called
3. Backend marks order as PAID and status = COMPLETED
4. Frontend closes modal

#### Verification
Check if backend already handles this:

**File:** `lib/server/services/order.service.ts` (line 476-484)
```typescript
const updatedOrder = await prisma.order.update({
  where: { id: orderId },
  data: {
    status: 'COMPLETED', // ✅ Already sets to COMPLETED
    paymentStatus: 'PAID',
    paymentMethod: data.paymentMethod,
    paidAmount: data.paidAmount,
    completedAt: new Date()
  },
  // ...
})
```

**Result:** ✅ Backend already handles this correctly. No changes needed.

---

### 6. Type Updates

#### Add validNextStatuses to Order Type

**File:** `lib/shared/types/order.types.ts`

```typescript
export interface Order {
  id: string
  orderNumber: string
  // ... existing fields
  progress: number
  validNextStatuses?: OrderStatus[] // ADD THIS (optional for backward compatibility)
}
```

#### Update Backend Transform Function

**File:** `lib/server/services/order.service.ts`

```typescript
async function toOrder(prismaOrder: any, tenantId: string): Promise<Order> {
  // Get valid transitions
  const validNextStatuses = await workflowService.getValidTransitions(
    tenantId,
    prismaOrder.status as OrderStatus
  )

  return {
    // ... existing fields
    progress: calculateOrderProgress(prismaOrder.status),
    validNextStatuses // ADD THIS
  }
}
```

---

## Implementation Checklist

### Phase 1: Tenant Settings
- [ ] Add `tenantSettings` to auth store state
- [ ] Modify auth service to fetch settings on login
- [ ] Update `app/api/auth/me/route.ts` to include settings
- [ ] Use settings in OrderDetailsDrawer for tax/service charge
- [ ] Use workflowTemplate in OrderStatusStepper

### Phase 2: Type Updates
- [ ] Add `validNextStatuses` to Order type
- [ ] Update backend `toOrder()` to include validNextStatuses
- [ ] Add ORDER_STATUS_NEXT_ACTIONS to constants
- [ ] Test type safety across all components

### Phase 3: Order Items Integration
- [ ] Implement `handleConfirmAddItems()` with mutation
- [ ] Implement `handleUpdateQuantity()` with mutation
- [ ] Implement `handleRemoveItem()` with mutation
- [ ] Add loading states to item management buttons
- [ ] Test adding/removing items with realtime updates

### Phase 4: Status Changes Integration
- [ ] Implement `handleStatusChange()` with optimistic update
- [ ] Update UI to show action-oriented labels
- [ ] Add undo functionality to toast (if supported)
- [ ] Handle COMPLETED → payment flow
- [ ] Test status transitions with workflow validation

### Phase 5: Polish & Testing
- [ ] Add loading spinners to all mutation buttons
- [ ] Handle error states gracefully
- [ ] Test with multiple users (realtime sync)
- [ ] Test workflow transitions for all templates
- [ ] Mobile responsiveness check
- [ ] Accessibility review

---

## Testing Scenarios

### Scenario 1: Complete Order Flow
1. Create order with PENDING status
2. Open OrderDetailsDrawer
3. Add more items → Verify items updated
4. Click "Confirm Order" → Verify status changes to CONFIRMED
5. Click "Send to Kitchen" → Verify status changes to PREPARING
6. Continue through workflow → Verify all transitions work
7. Click "Pay Bills" → Process payment
8. Verify order status is COMPLETED and PAID

### Scenario 2: Multi-User Realtime
1. Open orders page in two browser tabs
2. In Tab 1: Create new order
3. In Tab 2: Verify new order appears automatically
4. In Tab 1: Change order status
5. In Tab 2: Verify status updates in real-time
6. In Tab 1: Add items to order
7. In Tab 2: Verify items appear automatically

### Scenario 3: Error Handling
1. Create order
2. Disconnect network
3. Try to update order → Verify error message shown
4. Reconnect network
5. Try again → Verify success

### Scenario 4: Workflow Validation
1. Create order with PENDING status
2. Try to set status to READY (skipping CONFIRMED) → Should fail
3. Verify error message explains invalid transition
4. Change status following valid workflow → Should succeed

---

## Estimated Time
- Phase 1 (Tenant Settings): 1-2 hours
- Phase 2 (Type Updates): 1 hour
- Phase 3 (Items Integration): 2-3 hours
- Phase 4 (Status Integration): 2-3 hours
- Phase 5 (Testing & Polish): 2-3 hours

**Total: 8-12 hours** (1-1.5 days of focused work)

---

## Ready to Implement?
Let me know when you're ready to start, and I'll implement each phase systematically!
