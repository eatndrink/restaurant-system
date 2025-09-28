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

## Development Conventions

### File Naming
Follow `resource.usecase.ts` pattern:
- `user.query.ts`, `user.service.ts`, `user.controller.ts`, `user.schema.ts`
- `auth.store.ts`, `tenant.service.ts`, `role.controller.ts`

### API Development Pattern
Express-like architecture with clear separation:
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

1. **Routes** handle HTTP and validation, delegate to controllers
2. **Controllers** contain business logic and orchestration
3. **Services** handle direct database operations via Prisma
4. Always validate with Zod schemas before passing to controllers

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

## Validation Strategy
Zod schemas in `lib/shared/validations/` used by both client and server:
```typescript
// Schema defines both validation and TypeScript types
export const createUserSchema = z.object({...})
export type CreateUserRequest = z.infer<typeof createUserSchema>
```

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

## Testing and Quality
Always run linting after making changes:
```bash
bun run lint
```

This project prioritizes clean, maintainable code following established patterns rather than complex abstractions.