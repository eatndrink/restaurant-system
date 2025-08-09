/**
 * PERMISSION SYSTEM USAGE EXAMPLES
 * 
 * This file demonstrates both utility hooks and wrapper components
 * for permission checking. Choose the approach that fits your use case.
 */

import { usePermissions } from '@/hooks/usePermissions'
import { 
  PermissionGate, 
  AdminGate, 
  UserManagementGate,
  RouteProtection 
} from '@/components'

// ============================================================================
// APPROACH 1: UTILITY HOOKS (Better for complex logic)
// ============================================================================

function UserManagementUtilityExample() {
  const { 
    canManageUsers, 
    hasPermission, 
    hasAnyPermission,
    isSuperAdmin 
  } = usePermissions()

  // Complex conditional logic
  const canEditUser = (userId: string) => {
    // Super admin can edit anyone
    if (isSuperAdmin()) return true
    
    // Managers can edit within their tenant
    if (hasPermission('users.update')) {
      // Add additional tenant-specific logic here
      return true
    }
    
    return false
  }

  return (
    <div>
      <h1>User Management</h1>
      
      {/* Simple permission check */}
      {canManageUsers() && (
        <button>Create New User</button>
      )}
      
      {/* Multiple permission check */}
      {hasAnyPermission(['users.update', 'users.delete']) && (
        <button>Bulk Actions</button>
      )}
      
      {/* Complex logic */}
      {canEditUser('user-123') && (
        <button>Edit User</button>
      )}
      
      {/* Conditional rendering with multiple conditions */}
      {hasPermission('users.read') && (
        <div>
          <table>
            {/* User list */}
          </table>
          
          {hasPermission('users.delete') && (
            <button>Delete Selected</button>
          )}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// APPROACH 2: WRAPPER COMPONENTS (Better for clean declarative UI)
// ============================================================================

function UserManagementWrapperExample() {
  return (
    <div>
      <h1>User Management</h1>
      
      {/* Simple permission gate */}
      <PermissionGate permissions={['users.create', 'users.update']}>
        <button>Create New User</button>
      </PermissionGate>
      
      {/* Multiple permissions with OR logic */}
      <PermissionGate 
        permissions={['users.update', 'users.delete']} 
        requireAll={false}
      >
        <button>Bulk Actions</button>
      </PermissionGate>
      
      {/* Specialized gates */}
      <UserManagementGate>
        <div>
          <table>
            {/* User list */}
          </table>
        </div>
      </UserManagementGate>
      
      {/* Admin-only content */}
      <AdminGate fallback={<div>Admin access required</div>}>
        <button>System Settings</button>
      </AdminGate>
      
      {/* Resource + action format */}
      <PermissionGate resource="users" action="delete">
        <button>Delete User</button>
      </PermissionGate>
      
      {/* Role-based access */}
      <PermissionGate role="Manager">
        <button>Manager Tools</button>
      </PermissionGate>
    </div>
  )
}

// ============================================================================
// APPROACH 3: ROUTE PROTECTION
// ============================================================================

// Page-level protection
function AdminDashboard() {
  return (
    <RouteProtection requireAdmin>
      <div>
        <h1>Admin Dashboard</h1>
        {/* Admin content */}
      </div>
    </RouteProtection>
  )
}

// Layout-level protection
function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteProtection 
      permissions={['users.read', 'roles.read']} 
      redirectTo="/dashboard"
    >
      <div className="admin-layout">
        <aside>Admin Sidebar</aside>
        <main>{children}</main>
      </div>
    </RouteProtection>
  )
}

// ============================================================================
// RECOMMENDED USAGE PATTERNS
// ============================================================================

function RecommendedPatterns() {
  const { hasPermission, canManageUsers } = usePermissions()

  return (
    <div>
      {/* ✅ USE UTILITIES FOR: */}
      
      {/* 1. Complex conditional logic */}
      {hasPermission('users.read') && canManageUsers() && (
        <div className="p-4 border rounded">Complex User Manager Component</div>
      )}
      
      {/* 2. Dynamic permission strings */}
      {['create', 'update', 'delete'].map(action => 
        hasPermission(`users.${action}` as any) && (
          <button key={action}>{action} User</button>
        )
      )}
      
      {/* ✅ USE COMPONENTS FOR: */}
      
      {/* 1. Simple declarative UI */}
      <PermissionGate permission="users.create">
        <button className="bg-blue-500 text-white px-4 py-2 rounded">Create User</button>
      </PermissionGate>
      
      {/* 2. Consistent permission checking */}
      <UserManagementGate>
        <UserManagementPanel />
      </UserManagementGate>
      
      {/* 3. Fallback content */}
      <AdminGate fallback={<UpgradePrompt />}>
        <AdminFeatures />
      </AdminGate>
    </div>
  )
}

// ============================================================================
// PROS & CONS SUMMARY
// ============================================================================

/*
UTILITY HOOKS:
✅ Pros:
  - Flexible and powerful
  - Great for complex logic
  - No wrapper elements
  - Dynamic permission checking

❌ Cons:
  - More verbose
  - Easy to forget checks
  - Repetitive conditional rendering

WRAPPER COMPONENTS:
✅ Pros:
  - Clean declarative syntax
  - Consistent permission checking
  - Built-in fallback support
  - Design system friendly

❌ Cons:
  - Additional DOM elements
  - Less flexible for complex logic
  - More components to maintain

RECOMMENDATION:
Use HYBRID approach:
- Utilities for complex business logic
- Components for simple UI permissions
- Route protection for page-level security
*/
