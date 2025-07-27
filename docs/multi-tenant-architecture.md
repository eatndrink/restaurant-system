# Multi-Tenant RFC POS System Architecture

## 🏢 Multi-Tenant Database Schema

### Tenant Isolation Strategy: **Row-Level Security (RLS)**

```sql
-- Core tenant table
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL, -- URL-friendly identifier
  domain VARCHAR(255), -- Custom domain support
  settings JSONB DEFAULT '{}',
  subscription_plan VARCHAR(50) DEFAULT 'basic',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- All other tables include tenant_id
ALTER TABLE user_profiles ADD COLUMN tenant_id UUID REFERENCES tenants(id);
ALTER TABLE roles ADD COLUMN tenant_id UUID REFERENCES tenants(id);
ALTER TABLE permissions ADD COLUMN tenant_id UUID REFERENCES tenants(id);
-- ... etc for all tables
```

## 🔐 Authentication Flow

### 1. **Tenant Selection Flow**
```
Step 1: Visit /login
Step 2: User enters email → System finds which tenant(s) user belongs to
Step 3: If multiple tenants → Show tenant selector
Step 4: User selects tenant → Show employee list for that tenant
Step 5: User selects profile + enters PIN → Login complete
```

### 2. **PIN-Based Auth (Custom)**
- **Supabase Auth**: Not ideal for PIN-based + multi-tenant
- **Custom Auth**: Better control over tenant isolation
- **JWT Tokens**: Include tenant_id in token payload

## 🗄️ Data Isolation Levels

### Level 1: **Application-Level** (Recommended)
```typescript
// Every query includes tenant filter
const orders = await prisma.order.findMany({
  where: { 
    tenant_id: user.tenant_id,
    // ... other filters
  }
})
```

### Level 2: **Database-Level (RLS)**
```sql
-- Enable RLS on all tables
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY tenant_isolation ON orders
  FOR ALL TO authenticated
  USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
```

## 🔄 Session Management

### Current Context Structure:
```typescript
interface UserSession {
  user: UserProfile
  tenant: Tenant
  permissions: Permission[]
  roles: Role[]
  outlets?: Outlet[] // For multi-outlet tenants
}
```

## 🚀 Implementation Phases

### Phase 1: **Database Migration** (1-2 days)
- Add tenant_id to all tables
- Create tenant management APIs
- Seed sample tenants

### Phase 2: **Auth Flow Update** (2-3 days)
- Tenant-aware login flow
- Custom auth context
- JWT with tenant_id

### Phase 3: **Query Layer** (1-2 days)
- TanStack Query setup
- Axios configuration
- Tenant-filtered queries

### Phase 4: **Admin Panel** (3-4 days)
- Tenant management
- Cross-tenant user management
- Outlet management

## 🏪 Outlet Management

For tenants with multiple outlets:
```typescript
interface Tenant {
  id: string
  name: string
  outlets: Outlet[]
}

interface Outlet {
  id: string
  tenant_id: string
  name: string
  address: string
  is_active: boolean
}
```

## 🔧 Tech Stack Decisions

### Authentication: **Custom PIN-based**
- ✅ Full control over flow
- ✅ Tenant-aware from ground up
- ✅ PIN support built-in
- ❌ More development effort

### vs Supabase Auth:
- ❌ Not optimized for PIN-based
- ❌ Multi-tenant requires complex setup
- ❌ Less control over user experience

### vs Clerk:
- ✅ Multi-tenant support
- ✅ Role management
- ❌ Third-party dependency
- ❌ May not support PIN workflow

## 📱 URL Structure

### Option 1: Subdomain
```
rfc1.yourdomain.com/dashboard
rfc2.yourdomain.com/dashboard
```

### Option 2: Path-based (Recommended)
```
yourdomain.com/rfc-restaurant/dashboard
yourdomain.com/kfc-branch-2/dashboard
```

### Option 3: Query-based
```
yourdomain.com/dashboard?tenant=rfc-restaurant
```

## 🔐 Security Considerations

1. **Tenant Isolation**: Ensure no cross-tenant data leaks
2. **Permission Inheritance**: Tenant-level + role-level permissions
3. **API Rate Limiting**: Per-tenant limits
4. **Data Encryption**: Tenant-specific encryption keys (optional)

## 📊 Performance Optimization

1. **Database Indexing**: Composite indexes on (tenant_id, other_fields)
2. **Connection Pooling**: Tenant-aware connection pools
3. **Caching**: Tenant-specific cache keys
4. **CDN**: Tenant-specific static assets
