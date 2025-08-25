// Frontend Route Constants
export const ROUTES = {
  AUTH: {
    LOGIN: '/login',
  },
  ADMIN: {
    DASHBOARD: '/admin',
    USERS: '/admin/users',
    USERS_CREATE: '/admin/users/create',
    ROLES: '/admin/roles',
    ROLES_CREATE: '/admin/roles/create',
    REPORTS: '/admin/reports',
    PROFILE: '/admin/profile',
  },
  POS: {
    DASHBOARD: '/dashboard',
    ORDERS: '/orders',
    TABLES: '/tables',
    MENU: '/menu',
    REPORTS: '/reports',
    SETTINGS: '/settings',
  },
} as const

// API Route Constants
export const API_ROUTES = {
  AUTH: {
    PIN_LOGIN: '/api/auth/pin-login',
    LOGOUT: '/api/auth/logout',
    SESSION: '/api/auth/session',
    REFRESH: '/api/auth/refresh',
    VERIFY: '/api/auth/verify',
    CHANGE_PIN: '/api/auth/change-pin',
  },
  USERS: {
    BASE: '/api/users',
    BY_ID: (id: string) => `/api/users/${id}`,
    ASSIGN_ROLE: (id: string) => `/api/users/${id}/roles`,
    REMOVE_ROLE: (id: string, roleId: string) => `/api/users/${id}/roles/${roleId}`,
    CHANGE_PIN: (id: string) => `/api/users/${id}/change-pin`,
  },
  ROLES: {
    BASE: '/api/roles',
    BY_ID: (id: string) => `/api/roles/${id}`,
  },
  TENANTS: {
    BASE: '/api/tenants',
    BY_ID: (id: string) => `/api/tenants/${id}`,
  },
  PERMISSIONS: '/api/permissions',
} as const

// Navigation Flow Constants
export const NAVIGATION = {
  FLOWS: {
    LOGIN_TO_DASHBOARD: ROUTES.POS.DASHBOARD,
    LOGOUT_TO_LOGIN: ROUTES.AUTH.LOGIN,
    ADMIN_ACCESS: ROUTES.ADMIN.DASHBOARD,
  },
} as const
