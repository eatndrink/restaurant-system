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