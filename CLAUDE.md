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
bun run db:migrate:deploy # Apply existing migrations in production
bun run db:seed:dev  # Reset and seed local dev data
bun run db:bootstrap:prod # Non-destructive production bootstrap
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
export const POST = withPermission(
  "users.create",
  async (req: NextRequest, context) => {
    const json = await req.json();
    const validation = validateRequest(createUserSchema, json);

    if (!validation.success) {
      return NextResponse.json(
        createApiError("Invalid data", validation.errors),
        { status: 400 },
      );
    }

    return userController.create(validation.data, context);
  },
);

// Controller: lib/server/controllers/user.controller.ts - Business logic
export const userController = {
  create: async (validatedData: CreateUserInput, context: AuthContext) => {
    const user = await userService.create(validatedData);
    return NextResponse.json(createApiResponse(user, "User created"));
  },
};

// Service: lib/server/services/user.service.ts - Database operations
export const userService = {
  create: async (data: CreateUserInput) => {
    return prisma.user.create({ data });
  },
};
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
    set({ loading: true });
    try {
      const response = await entityService.getAll();
      set({ data: response, error: null });
    } finally {
      set({ loading: false });
    }
  },
}));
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
- **Phosphor Icons**: Always import with `Icon` postfix to avoid deprecation warnings

  ```typescript
  // ✅ Correct
  import { TableIcon, ReceiptIcon, PlusIcon } from "@phosphor-icons/react";

  // ❌ Wrong - causes deprecation warnings
  import { Table, Receipt, Plus } from "@phosphor-icons/react";
  ```

- **Select inside Drawer/Modal**: HeroUI Select/Autocomplete/Dropdown portals break inside focus-trapping overlays. Use the `bodyRef` + `portalContainer` pattern. See `components/CLAUDE.md` for detailed examples.

### Logging

Always use the centralized logger utility instead of direct console calls:

```typescript
import { logger } from "@/lib/shared/utils/logger";

// Use logger methods
logger.info("User created:", user);
logger.warn("Cache miss for key:", key);
logger.error("Failed to fetch data:", error);
logger.debug("Debug info:", data);

// Performance timing (dev only)
logger.time("database-query");
// ... operation
logger.timeEnd("database-query");

// Grouped logs (dev only)
logger.group("Order Creation");
logger.info("Step 1: Validate input");
logger.info("Step 2: Create order");
logger.groupEnd();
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
  AUTH: { LOGIN: "/login" },
  ADMIN: { USERS: "/admin/users", ROLES: "/admin/roles" },
  POS: { DASHBOARD: "/dashboard", ORDERS: "/orders" },
};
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
import type { OrderStatus } from "../types/order.types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "In Progress",
  READY: "Ready",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_COLORS: Record<
  OrderStatus,
  "warning" | "primary" | "success" | "danger"
> = {
  PENDING: "warning",
  CONFIRMED: "primary",
  // ...
};

// Usage in component - lookup instead of switch
const getStatusLabel = (status: string) =>
  ORDER_STATUS_LABELS[status as OrderStatus] ?? status;

const getStatusColor = (status: string) =>
  ORDER_STATUS_COLORS[status as OrderStatus] ?? "default";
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
  id: string;
  name: string;
  email: string;
  // ... fields
}

export interface CreateUserRequest {
  name: string;
  email: string;
  // ... input fields
}

// Backend service uses shared types
import { User, CreateUserRequest } from "@/lib/shared/types/user";

export const userService = {
  create: async (data: CreateUserRequest): Promise<User> => {
    return prisma.user.create({ data }); // Maps to User type
  },
};

// Frontend component uses same types
import { User } from "@/lib/shared/types/user";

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

## POS Feature Architecture Pattern (NEW - Tables Implementation)

### Overview

Clean, maintainable architecture for POS features (tables, orders, menu, history). Separates concerns with dedicated hooks, organized components, and permission utilities.

### Folder Structure

```
components/pos/{feature}/
├── components/           # All UI components
│   ├── {Feature}Card.tsx
│   ├── {Feature}Filters.tsx
│   ├── {Feature}Drawer.tsx    # Unified drawer with mode switching
│   └── {Feature}Form.tsx      # Shared form for create/edit
└── index.ts             # Barrel export

lib/client/hooks/{feature}/
├── use{Feature}Page.ts   # Page state: filters, search, sorting
├── use{Feature}Drawer.ts # Drawer orchestration: CRUD operations
└── index.ts             # Barrel export

lib/shared/utils/permissions/
├── {feature}.permissions.ts # Permission constants & helpers
└── index.ts                 # Barrel export
```

### Component Patterns

#### 1. Unified Drawer with Mode Switching

Single drawer component handles view/edit/create modes:

```typescript
// components/pos/tables/components/TableDrawer.tsx
type DrawerMode = 'view' | 'edit' | 'create'

interface TableDrawerProps {
  mode: DrawerMode
  table: Table | null
  isOpen: boolean
  onOpenChange: () => void
  onEdit?: (table: Table) => void
  onCreate?: (data: CreateInput) => Promise<void>
  onUpdate?: (id: string, data: UpdateInput) => Promise<void>
  onDelete?: (id: string) => Promise<void>
  isLoading?: boolean
}

// IMPORTANT: Use onClose from DrawerContent render prop
<Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
  <DrawerContent>
    {(onClose) => (
      <>
        {/* Use onClose to close drawer after actions */}
        <Button onPress={() => handleDelete(onClose)}>Delete</Button>
      </>
    )}
  </DrawerContent>
</Drawer>
```

#### 2. Page State Hook (use{Feature}Page)

Encapsulates page-level filtering, search, and sorting:

```typescript
// lib/client/hooks/tables/useTablesPage.ts
export function useTablesPage({ tables }: { tables: Table[] | undefined }) {
  const [selectedStatus, setSelectedStatus] = useState<Status | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() => {
    // Filter logic
  }, [tables, selectedStatus, searchQuery]);

  return {
    selectedStatus,
    searchQuery,
    filteredItems,
    setSelectedStatus,
    setSearchQuery,
  };
}
```

#### 3. Drawer Orchestration Hook (use{Feature}Drawer)

Manages drawer state and CRUD operations:

```typescript
// lib/client/hooks/tables/useTableDrawer.ts
export function useTableDrawer() {
  const [mode, setMode] = useState<DrawerMode>("view");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const deleteMutation = useDelete();

  const openView = (item: Item) => {
    setSelectedItem(item);
    setMode("view");
    onOpen();
  };
  const openEdit = (item: Item) => {
    setSelectedItem(item);
    setMode("edit");
    onOpen();
  };
  const openCreate = () => {
    setSelectedItem(null);
    setMode("create");
    onOpen();
  };

  // IMPORTANT: Let drawer handle onClose via render prop, just track state cleanup
  const handleOpenChange = () => {
    const wasOpen = isOpen;
    if (wasOpen) {
      onClose();
      setTimeout(() => {
        setSelectedItem(null);
        setMode("view");
      }, 300);
    } else {
      onOpen();
    }
  };

  return {
    mode,
    selectedItem,
    isOpen,
    openView,
    openEdit,
    openCreate,
    onOpenChange: handleOpenChange,
    handleCreate: (data) => createMutation.mutateAsync(data),
    handleUpdate: (id, data) => updateMutation.mutateAsync({ id, data }),
    handleDelete: (id) => deleteMutation.mutateAsync(id),
  };
}
```

#### 4. Permission Utilities

Helper functions for permission logic:

```typescript
// lib/shared/utils/permissions/table.permissions.ts
export const TABLE_PERMISSIONS = {
  READ: "tables.read" as PermissionString,
  CREATE: "tables.create" as PermissionString,
  UPDATE: "tables.update" as PermissionString,
  DELETE: "tables.delete" as PermissionString,
};

export const canManageTables = (hasPermission: HasPermissionFn): boolean => {
  return (
    hasPermission(TABLE_PERMISSIONS.CREATE) ||
    hasPermission(TABLE_PERMISSIONS.UPDATE) ||
    hasPermission(TABLE_PERMISSIONS.DELETE)
  );
};
```

#### 5. Generic Tab Permission Filtering

Navigation constants with optional permission field:

```typescript
// lib/shared/constants/navigation.ts
export interface POSTab {
  key: string;
  label: string;
  href: string;
  icon: Icon;
  permission?: PermissionString; // Optional permission check
}

// components/pos/POSHeader.tsx
const visibleTabs = POS_TABS.filter((tab) => {
  if (!tab.permission) return true; // No permission = always visible
  return hasPermission(tab.permission);
});
```

#### 6. Thin Page Components

Pages orchestrate hooks, minimal logic:

```typescript
export default function TablesPage() {
  const { hasPermission } = usePermissions()
  const { data, isLoading, error } = useTables()

  // Page state hook
  const { filteredItems, ... } = useTablesPage({ tables: data })

  // Drawer hook
  const { mode, selectedItem, openView, openCreate, ... } = useTableDrawer()

  return (
    <>
      <PageHeader
        actionLabel={hasPermission(PERMISSIONS.CREATE) ? 'Add' : undefined}
        onAction={hasPermission(PERMISSIONS.CREATE) ? openCreate : undefined}
      />
      {/* Render filtered items */}
      <Drawer mode={mode} item={selectedItem} ... />
    </>
  )
}
```

### Key Benefits

- **Separation of Concerns**: UI (components) vs Logic (hooks) vs Permissions (utils)
- **Reusability**: Hooks can be tested independently, reused across features
- **Discoverability**: Clear folder structure, easy to find related code
- **Maintainability**: Changes to logic don't require touching UI components
- **Scalability**: Pattern scales to new features (menu, history, etc.)

### Migration Notes

- **Tables**: Fully implemented with new pattern (reference implementation)
- **Orders**: Uses older pattern, will be refactored incrementally
- **Future Features**: Follow tables pattern from the start

## Common Anti-Patterns to Avoid

- ❌ Don't use class-based services/controllers - use functional paradigm with object exports
- ❌ Don't duplicate types between frontend/backend - use shared types in `/lib/shared/types/`
- ❌ Don't put validation in controllers - validate in route handlers then pass clean data
- ❌ Don't check `user.tenantId` in controllers - middleware already validates auth context
- ❌ Don't mix route group layouts - keep admin/POS interfaces separate
- ❌ Don't forget tenant filtering in multi-tenant queries
- ❌ Don't bypass Zod validation in API routes
- ❌ Don't create unnecessary abstractions or utilities until actually needed (YAGNI)
- ❌ Don't add excessive comments - write self-explanatory code instead
- ❌ Don't hide/serialize UUIDs for internal systems - they're already secure
- ❌ Don't use switch statements for status/type mappings - use lookup tables in constants
- ❌ Don't manage drawer close manually - use `onClose` from DrawerContent render prop
- ❌ Don't put hooks in components directory - use `/lib/client/hooks/{feature}/`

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

<!-- repocards:begin -->
## Repo context — repocards

This repository has a pre-computed context folder at `.repocards/`. **Open [`.repocards/AGENT_GUIDE.md`](./.repocards/AGENT_GUIDE.md) at the start of any task about this project** — before running Grep/Glob/Read on the source, and also when the user asks health-check questions like "are you reading repocards?". The guide routes you to pre-computed cards (architecture, entrypoints, api-surface) and contains self-identification instructions. Typical card read is 10–50× fewer tokens than a grep pass.

Generated by [repocards](https://www.npmjs.com/package/repocards). Re-run `npx repocards index` after code changes.
<!-- repocards:end -->
