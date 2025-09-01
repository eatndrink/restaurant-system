# RFC POS Development Guide

## Project Overview
Multi-tenant POS system built with Next.js 15, Prisma, and HeroUI. Uses PIN-based authentication for restaurant staff with role-based permissions.

## Architecture Patterns

### Folder Structure Convention
- `lib/client/` - Client-side only code (services, queries, stores)
- `lib/server/` - Server-side only code (controllers, Prisma client)
- `lib/shared/` - Code shared between client/server (types, validations)

### File Naming Convention
Format: `resource.usecase.ts`
- `user.query.ts`, `user.service.ts`, `user.store.ts`, `user.schema.ts`
- `auth.store.ts`, `tenant.service.ts`, `role.controller.ts`

### Data Flow
**Express-like Architecture**:
- **API Route** → Validation → **Controller** → **Service** → Prisma  
- Routes handle HTTP, controllers orchestrate, services handle data

**Client Side**: Components → TanStack Query → Client Services → API Routes

## Core Development Principles

### YAGNI (You Aren't Gonna Need It)
- Build only what is currently needed and requested
- Don't create future-proofing code or "might be useful" features
- Implement the simplest solution that works for current requirements
- Add complexity only when explicitly needed, not in anticipation

### Clean Code Principles

**Minimal Comments Policy**:
- Don't add unnecessary comments - code should be self-explanatory
- Only add comments for:
  - Non-obvious functionality or complex business logic
  - Unusual implementation approaches or workarounds
  - Critical points that need special attention
- Prefer descriptive function/variable names over explanatory comments
- Comments make code unnecessarily messy - keep codebase clean

## Key Development Patterns

### API Development
**Express-like Pattern**:
```typescript
// Route: app/api/users/route.ts - Handle HTTP, validate, delegate
export async function POST(req: NextRequest) {
  const json = await req.json()
  const parseResult = createUserSchema.safeParse(json)
  if (!parseResult.success) {
    return NextResponse.json({ error: parseResult.error.errors }, { status: 400 })
  }
  return UserController.create(parseResult.data)
}

// Controller: lib/server/controllers/ - Business logic only
export class UserController {
  static async create(validatedData: CreateUserInput) {
    const user = await UserService.create(validatedData)
    return NextResponse.json(createApiResponse(user, 'User created'))
  }
}

// Service: lib/server/services/ - Database operations
export class UserService {
  static async create(data: CreateUserInput) {
    return prisma.user.create({ data })
  }
}
```

### Client State Management
- **TanStack Query** for server state with optimistic updates
- **Zustand** with persistence for auth/tenant selection
- Query keys follow nested pattern: `['entity', 'list', filters]`

### Zustand Store Pattern
```typescript
// Always follow this structure: State + Actions + initialState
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

### Validation Strategy
Zod schemas in `lib/client/validations/` used by client;
Zod schemas in `lib/server/validations/` used by server.
```typescript
// Schema defines both validation and TypeScript types
export const createUserSchema = z.object({...})
export type CreateUserRequest = z.infer<typeof createUserSchema>
```

### Permission System
Three-layer approach:
- `usePermissions()` hook for complex logic
- `<PermissionGate>` components for declarative UI
- `<RouteProtection>` for page-level security

## Route Groups Structure
- `(admin)/` - Admin interface with separate layout
- `(auth)/` - Login/authentication pages
- `(protected)/` - Main POS interface with tabs navigation
- `api/` - API routes using controllers pattern

### Navigation Constants
Use centralized route constants for consistency:
```typescript
// lib/shared/constants/routes.ts
export const ROUTES = {
  AUTH: { LOGIN: '/login' },
  ADMIN: { USERS: '/admin/users', ROLES: '/admin/roles' },
  POS: { DASHBOARD: '/dashboard', ORDERS: '/orders' }
}
```

## Database Commands
```bash
bun run db:push      # Push schema changes to dev DB
bun run db:migrate   # Generate and run migrations
bun run db:seed      # Seed database with test data
bun run db:studio    # Open Prisma Studio
```

## Multi-Tenant Context
- Users belong to tenants (outlets) or are global (tenantId: null)
- All API queries should filter by tenantId except for super admins
- Frontend stores currentTenant in Zustand for context switching

## Styling Standards
- HeroUI components with consistent `radius="lg"` and `shadow="sm"`
- Phosphor Icons for consistency
- Tailwind with design tokens from HeroUI theme

## Authentication Flow
PIN-based system:
1. User selects tenant and enters 6-digit PIN
2. Server validates against hashed PIN in database
3. JWT token stored in localStorage with auto-refresh
4. Middleware handles route protection (currently disabled for development)

## Common Anti-Patterns to Avoid
- Don't put validation in controllers - validate in route handlers then pass clean data
- Don't mix route group layouts - keep admin/POS interfaces separate  
- Don't forget tenant filtering in multi-tenant queries
- Don't bypass Zod validation in API routes
- Don't create unnecessary abstractions or utilities until actually needed (YAGNI)
- Don't add excessive comments - write self-explanatory code instead

## AI Interaction Workflow
**Always follow this 4-step process:**

1. **Research**: Analyze codebase related to the issue thoroughly
2. **Understand**: Summarize the problem and ask for confirmation  
3. **Propose**: Present detailed implementation approach for review
4. **Implement**: Only proceed after approach approval

**Never implement changes without first understanding the problem and getting approval.**
