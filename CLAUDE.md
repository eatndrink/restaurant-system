# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Essential Commands

### Development
```bash
bun run dev           # Start development server with Turbopack
bun run build         # Build production version
bun run start         # Start production server
bun run lint          # Lint and fix code with ESLint
```

### Database Management
```bash
bun run db:generate   # Generate Prisma client
bun run db:push      # Push schema changes to dev DB
bun run db:migrate   # Generate and run migrations
bun run db:seed      # Seed database with test data
bun run db:studio    # Open Prisma Studio
```

## Architecture Overview

### Project Structure
RFC POS is a multi-tenant Point of Sale system using Next.js 15 with strict separation of concerns:

- `lib/client/` - Client-side only code (TanStack Query hooks, Zustand stores, services)
- `lib/server/` - Server-side only code (controllers, Prisma client, server utilities)
- `lib/shared/` - Shared code (TypeScript types, Zod validation schemas, constants)

### Data Flow Pattern
**Express-like Server Architecture:**
```
API Route → Validation → Controller → Service → Prisma
```

**Client Side:**
```
React Components → TanStack Query → Client Services → API Routes
```

### Key Technologies
- **Framework:** Next.js 15 (app directory) with Turbopack
- **UI:** HeroUI v2 components with Tailwind CSS
- **Database:** Prisma ORM with PostgreSQL
- **Authentication:** PIN-based JWT with dual token system (access/refresh)
- **State Management:** TanStack Query (server state) + Zustand (client state)
- **Validation:** Zod schemas shared between client/server

### Route Groups Structure
- `(admin)/` - Admin interface with separate layout for user/role management
- `(auth)/` - Authentication pages (PIN login)
- `(protected)/` - Main POS interface with tab navigation
- `api/` - API routes following controller pattern

### Multi-Tenant Architecture
- Users belong to tenants (outlets) or are global admins (tenantId: null)
- All API queries filter by tenantId except for super admins
- Frontend stores currentTenant in Zustand for context switching
- **Workflow Customization**: Each tenant can configure order status transitions via workflow templates
  - Templates: SIMPLE (quick service), STANDARD (full restaurant), DELIVERY_FOCUSED, CUSTOM
  - Stored in `TenantSettings.workflowTemplate` enum
  - WorkflowService validates transitions dynamically per tenant
  - Allows product to be reusable across different vendor needs

## Development Conventions

### File Naming
Follow `resource.usecase.ts` pattern:
- `user.query.ts`, `user.service.ts`, `user.controller.ts`, `user.schema.ts`
- `auth.store.ts`, `tenant.service.ts`, `role.controller.ts`

### API Development Pattern
Express-like architecture with clear separation using **functional paradigm**:
```typescript
// Route: app/api/users/route.ts - Handle HTTP, validate, delegate
export const POST = withPermission('users.create', async (req: NextRequest, context) => {
  const json = await req.json()
  const validation = validateRequest(createUserSchema, json)

  if (!validation.success) {
    return NextResponse.json(createApiError('Invalid data', validation.errors), { status: 400 })
  }

  return userController.create(validation.data, context)
})

// Controller: lib/server/controllers/user.controller.ts - Business logic
export const userController = {
  create: async (validatedData: CreateUserInput, context: AuthContext) => {
    const user = await userService.create(validatedData)
    return NextResponse.json(createApiResponse(user, 'User created'))
  }
}

// Service: lib/server/services/user.service.ts - Database operations
export const userService = {
  create: async (data: CreateUserInput) => {
    return prisma.user.create({ data })
  }
}
```

1. **Routes** handle HTTP and validation, delegate to controllers
2. **Controllers** contain business logic and orchestration
3. **Services** handle direct database operations via Prisma
4. Always validate with Zod schemas before passing to controllers
5. **Use functional paradigm** - object exports, NOT classes (except Prisma client)

### Client State Management
- **TanStack Query** for all server state with optimistic updates
- **Zustand** with persistence for auth state and tenant selection
- Query keys follow pattern: `['entity', 'action', ...filters]`

### Zustand Store Pattern
Always follow this structure: State + Actions + initialState
```typescript
const useEntityStore = create<EntityState & EntityActions>((set) => ({
  ...initialState,

  setData: (data) => set({ data }),
  fetchData: async () => {
    set({ loading: true })
    try {
      const response = await entityService.getAll()
      set({ data: response, error: null })
    } finally {
      set({ loading: false })
    }
  }
}))
```

### Permission System
Three-layer approach implemented:
- `usePermissions()` hook for complex permission logic
- `<PermissionGate>` components for declarative UI protection
- `<RouteProtection>` for page-level access control

## Important Notes

### Authentication
- PIN-based system with 6-digit codes stored as hashed values
- JWT tokens with automatic refresh mechanism
- Middleware for route protection (currently disabled for development)

### YAGNI Principle
The codebase follows "You Aren't Gonna Need It" - build only what's currently needed, avoid over-engineering or future-proofing until explicitly required.

### Code Style
- Minimal comments policy - code should be self-explanatory
- HeroUI components with consistent `radius="lg"` and `shadow="sm"`
- Phosphor Icons for consistency
- Tailwind with HeroUI design tokens
- **Spinner components**: Always use `variant="wave"` for better visual consistency
  ```typescript
  <Spinner size="lg" label="Loading..." variant="wave" />
  ```

### Logging
Always use the centralized logger utility instead of direct console calls:
```typescript
import { logger } from '@/lib/shared/utils/logger'

// Use logger methods
logger.info('User created:', user)
logger.warn('Cache miss for key:', key)
logger.error('Failed to fetch data:', error)
logger.debug('Debug info:', data)

// Performance timing (dev only)
logger.time('database-query')
// ... operation
logger.timeEnd('database-query')

// Grouped logs (dev only)
logger.group('Order Creation')
logger.info('Step 1: Validate input')
logger.info('Step 2: Create order')
logger.groupEnd()
```

**Benefits:**
- Automatic environment-based filtering (dev vs production)
- Errors always logged, other levels only in development
- Consistent logging format across the codebase
- Easy to grep/search in logs

## Navigation Constants
Use centralized route constants for consistency:
```typescript
// lib/shared/constants/routes.ts
export const ROUTES = {
  AUTH: { LOGIN: '/login' },
  ADMIN: { USERS: '/admin/users', ROLES: '/admin/roles' },
  POS: { DASHBOARD: '/dashboard', ORDERS: '/orders' }
}
```

## Constants & Lookup Tables
**Prefer lookup tables over switch statements** for status/type mappings:

### Structure:
```
lib/shared/constants/
  ├── routes.ts           # Navigation routes
  ├── order.constants.ts  # Order status/type labels, colors, progress
  └── table.constants.ts  # Table status labels, colors
```

### Pattern:
1. Define types in `lib/shared/types/`
2. Define constants in `lib/shared/constants/`
3. Use lookup tables instead of switch statements
4. Keep icons in component (if component-specific)

### Example:
```typescript
// lib/shared/constants/order.constants.ts
import type { OrderStatus } from "../types/order.types"

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "In Progress",
  READY: "Ready",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled"
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, "warning" | "primary" | "success" | "danger"> = {
  PENDING: "warning",
  CONFIRMED: "primary",
  // ...
}

// Usage in component - lookup instead of switch
const getStatusLabel = (status: string) =>
  ORDER_STATUS_LABELS[status as OrderStatus] ?? status

const getStatusColor = (status: string) =>
  ORDER_STATUS_COLORS[status as OrderStatus] ?? 'default'
```

**Benefits:**
- Single source of truth for labels/colors
- Easier to maintain and extend
- Type-safe with TypeScript
- Reduces code duplication across components
- More readable than switch statements

## Type Management Strategy
**Single Source of Truth**: All shared types live in `/lib/shared/types/`

### Core Principles:
1. **ONE type used by BOTH frontend AND backend** - no duplication
2. Types in `/lib/shared/types/` are imported by both client and server code
3. Prisma-generated types used internally within service layer only
4. Services map Prisma results to shared types before returning to controllers

```typescript
// lib/shared/types/user.ts - SINGLE source of truth
export interface User {
  id: string
  name: string
  email: string
  // ... fields
}

export interface CreateUserRequest {
  name: string
  email: string
  // ... input fields
}

// Backend service uses shared types
import { User, CreateUserRequest } from '@/lib/shared/types/user'

export const userService = {
  create: async (data: CreateUserRequest): Promise<User> => {
    return prisma.user.create({ data }) // Maps to User type
  }
}

// Frontend component uses same types
import { User } from '@/lib/shared/types/user'

export function UserCard({ user }: { user: User }) {
  // Same type!
}
```

### Service Layer Transformations
When Prisma results don't match shared types exactly, **add transform functions in the service layer**:

```typescript
// lib/server/services/order.service.ts

import type { Order, OrderItem, OrderStatus } from '@/lib/shared/types'

// Transform functions - Map Prisma results to frontend types
function calculateOrderProgress(status: string): number {
  const progressMap: Record<string, number> = {
    PENDING: 10, CONFIRMED: 25, PREPARING: 50,
    READY: 75, SERVED: 90, COMPLETED: 100, CANCELLED: 0
  }
  return progressMap[status] ?? 0
}

function toOrderItem(prismaItem: any): OrderItem {
  return {
    id: prismaItem.id,
    name: prismaItem.product?.name ?? 'Unknown Product',
    quantity: prismaItem.quantity,
    price: prismaItem.unitPrice,
    notes: prismaItem.notes ?? undefined
  }
}

function toOrder(prismaOrder: any): Order {
  return {
    id: prismaOrder.id,
    orderNumber: prismaOrder.orderNumber,
    type: prismaOrder.type,
    status: prismaOrder.status as OrderStatus,
    items: prismaOrder.items?.map(toOrderItem) ?? [],
    discount: prismaOrder.discount ?? 0,
    progress: calculateOrderProgress(prismaOrder.status),
    createdAt: prismaOrder.createdAt.toISOString(),
    // ... map all fields
  }
}

// Use in service methods
export const orderService = {
  getOrders: async (params, tenantId) => {
    const orders = await prisma.order.findMany({ ... })
    return { orders: orders.map(toOrder) }  // Transform before returning
  },

  getOrderById: async (id, tenantId): Promise<Order | null> => {
    const order = await prisma.order.findFirst({ ... })
    return order ? toOrder(order) : null
  }
}
```

**When to use transformations:**
- Adding computed fields (e.g., `progress` from status)
- Providing defaults for optional fields (e.g., `discount ?? 0`)
- Converting Date objects to ISO strings
- Flattening nested relations (e.g., `product.name` → `name`)
- Ensuring frontend receives ready-to-use data

## Validation Strategy
Zod schemas in `lib/server/validations/` for server-side validation:
```typescript
// Schema validates incoming data
export const createUserSchema = z.object({...})
export type CreateUserInput = z.infer<typeof createUserSchema>
```

Note: Validation schemas live in `/lib/server/` (server-only), but types live in `/lib/shared/types/` (shared)

## Security & Best Practices

### UUID Safety for Internal Systems
- **UUIDs are safe for internal POS systems** - non-sequential, non-guessable
- Always send IDs to frontend (needed for React `key` props, API calls, resource references)
- Auth middleware + UUIDs = sufficient security for internal tools
- **No serialization/obfuscation needed** (only required for public third-party APIs)

### Order Status Workflow
- **PENDING status is critical** - allows order editing before kitchen confirmation
  - `PENDING` = Order being created, fully editable (like shopping cart)
  - `CONFIRMED` = Order finalized and sent to kitchen, locked for editing
  - This prevents kitchen from receiving constant updates while waiter builds order
- Status transitions validated via WorkflowService per tenant configuration

## Common Anti-Patterns to Avoid
- ❌ Don't use class-based services/controllers - use functional paradigm with object exports
- ❌ Don't duplicate types between frontend/backend - use shared types in `/lib/shared/types/`
- ❌ Don't put validation in controllers - validate in route handlers then pass clean data
- ❌ Don't mix route group layouts - keep admin/POS interfaces separate
- ❌ Don't forget tenant filtering in multi-tenant queries
- ❌ Don't bypass Zod validation in API routes
- ❌ Don't create unnecessary abstractions or utilities until actually needed (YAGNI)
- ❌ Don't add excessive comments - write self-explanatory code instead
- ❌ Don't hide/serialize UUIDs for internal systems - they're already secure
- ❌ Don't use switch statements for status/type mappings - use lookup tables in constants

## AI Interaction Workflow
**Always follow this 4-step process:**

1. **Research**: Analyze codebase related to the issue thoroughly
2. **Understand**: Summarize the problem and ask for confirmation
3. **Propose**: Present detailed implementation approach for review
4. **Implement**: Only proceed after approach approval

**Never implement changes without first understanding the problem and getting approval.**

## Testing and Quality
Always run linting after making changes:
```bash
bun run lint
```

This project prioritizes clean, maintainable code following established patterns rather than complex abstractions.