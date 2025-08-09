# RFC POS - Architecture Overview

## Project Structure

```
lib/
├── client/              # Client-side only code
│   ├── api-client.ts    # Axios configuration
│   ├── axios.ts         # Axios setup
│   ├── services/        # API calls for TanStack Query
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── tenant.service.ts
│   │   └── index.ts
│   ├── queries/         # TanStack Query hooks
│   │   ├── auth.query.ts
│   │   ├── user.query.ts
│   │   └── tenant.query.ts
│   ├── stores/          # Zustand state management
│   │   └── auth.store.ts
│   ├── supabase-client.ts
│   └── toast.ts         # Client notifications
├── server/              # Server-side only code
│   ├── controllers/     # Route handlers business logic
│   │   ├── user.controller.ts
│   │   └── role.controller.ts
│   ├── prisma.ts        # Database client
│   ├── supabase-server.ts
│   └── utils/           # Server utilities
│       └── api.utils.ts
└── shared/              # Code used by both client and server
    ├── types/           # TypeScript type definitions
    │   └── index.ts
    ├── validations/     # Zod schemas for validation
    │   ├── auth.schema.ts
    │   ├── user.schema.ts
    │   ├── role.schema.ts
    │   ├── tenant.schema.ts
    │   └── index.ts
    └── constants/       # Shared constants
```

## Data Flow Architecture

### Client-Side Flow
```
React Components → TanStack Query → Client Services → API Routes
```

### Server-Side Flow (Hybrid Approach)
```
API Route → Controller (validation + business logic) → Prisma (direct DB calls)
```

## Why This Architecture?

### ✅ **Maintainable**
- Clear separation between client and server code
- Single responsibility principle for each layer
- Easy to find and modify code

### ✅ **Readable** 
- Folder structure immediately shows what's client vs server
- Validation schemas are shared and typed
- Controllers handle business logic clearly

### ✅ **Not Over-Engineered**
- No unnecessary service layer on server (Prisma acts as repository)
- Direct Prisma calls instead of additional abstraction
- Simple but effective for POS CRUD operations

### ✅ **Scalable**
- Easy to add new entities (users, roles, products, orders)
- Validation schemas prevent runtime errors
- TanStack Query handles caching and state management

## Key Decisions

1. **Hybrid Server Architecture**: Controllers + Direct Prisma instead of full layered architecture
2. **Shared Validations**: Zod schemas used by both client and server
3. **Clear Separation**: `/lib/client`, `/lib/server`, `/lib/shared` folders
4. **POS-Optimized**: CRUD-heavy operations with efficient data fetching

## Implementation Status

✅ **User Management**
- Full CRUD operations
- Role assignment/removal  
- PIN management
- Multi-tenant support

✅ **Role Management**
- Permission-based access control
- System vs custom roles
- Permission assignment

✅ **Validation Layer**
- Type-safe request/response
- Server-side validation
- Client-side form validation

✅ **Layout Architecture**
- Separate admin and POS layouts
- Route groups for proper separation
- No navbar conflicts

## Next Steps

1. **Product Management**: Create product controller and API routes
2. **Order Management**: Implement POS order flow
3. **Tenant Management**: Multi-outlet administration
4. **Reports**: Analytics and reporting system
5. **Authentication**: Complete login flow with real API calls

This architecture provides a solid foundation for the RFC POS system while remaining maintainable and scalable.
