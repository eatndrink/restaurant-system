// Frontend Route Constants
export const ROUTES = {
  AUTH: {
    LOGIN: "/login",
    ADMIN_LOGIN: "/admin/login",
    ADMIN_RESET_PASSWORD: "/admin/reset-password",
  },
  ADMIN: {
    DASHBOARD: "/admin",
    USERS: "/admin/users",
    ROLES: "/admin/roles",
    TENANTS: "/admin/tenants",
    REPORTS: "/admin/reports",
    SETTINGS: "/admin/settings",
    PROFILE: "/admin/profile",
    POS_SELECT: "/admin/pos",
  },
  POS: {
    DASHBOARD: "/dashboard",
    ORDERS: "/orders",
    TABLES: "/tables",
    SETTINGS: "/settings",
    INVENTORY: "/inventory",
    INVENTORY_CATEGORIES: "/inventory/categories",
    INVENTORY_VARIANTS: "/inventory/variants",
    INVENTORY_INGREDIENTS: "/inventory/ingredients",
    INVENTORY_STOCK_LOGS: "/inventory/stock-logs",
    HISTORY: "/history",
    CASH_BOOK: "/cash-book",
    CASH_BOOK_EXPENSES: "/cash-book/expenses",
    CASH_BOOK_CATEGORIES: "/cash-book/categories",
  },
  DISPLAY: {
    BOARD: "/display",
    LOGIN: "/display/login",
  },
} as const;

// API Route Constants
export const API_ROUTES = {
  AUTH: {
    STAFF_LOGIN: "/auth/staff-login",
    ADMIN_LOGIN: "/auth/admin-login",
    LOGOUT: "/auth/logout",
    SESSION: "/auth/session",
    REFRESH: "/auth/refresh",
    VERIFY: "/auth/verify",
    CHANGE_PIN: "/auth/change-pin",
    CHANGE_PASSWORD: "/auth/change-password",
    ASSUME_TENANT: "/auth/assume-tenant",
    REVERT_TENANT: "/auth/revert-tenant",
  },
  USERS: {
    BASE: "/users",
    BY_ID: (id: string) => `/users/${id}`,
    ASSIGN_ROLE: (id: string) => `/users/${id}/roles`,
    REMOVE_ROLE: (id: string, roleId: string) => `/users/${id}/roles/${roleId}`,
    CHANGE_PIN: (id: string) => `/users/${id}/change-pin`,
  },
  ROLES: {
    BASE: "/roles",
    BY_ID: (id: string) => `/roles/${id}`,
  },
  TENANTS: {
    BASE: "/tenants",
    BY_ID: (id: string) => `/tenants/${id}`,
    SETTINGS: (id: string) => `/tenants/${id}/settings`,
  },
  ORDERS: {
    BASE: "/orders",
    BY_ID: (id: string) => `/orders/${id}`,
    ASSIGNABLE_STAFF: "/orders/assignable-staff",
    UPDATE_STATUS: (id: string) => `/orders/${id}`,
    UPDATE_ITEMS: (id: string) => `/orders/${id}`,
    UPDATE_METADATA: (id: string) => `/orders/${id}`,
    UPDATE_RESPONSIBLE_USER: (id: string) => `/orders/${id}/responsible-user`,
    PROCESS_PAYMENT: (id: string) => `/orders/${id}`,
    CANCEL: (id: string) => `/orders/${id}`,
    CREATE_WITH_PAYMENT: "/orders/create-with-payment",
  },
  PRODUCTS: {
    BASE: "/products",
    BY_ID: (id: string) => `/products/${id}`,
    RECIPE_EXPORT: "/products/recipe-export",
    BULK_RECIPE_VALIDATE: "/products/bulk-recipe/validate",
    BULK_RECIPE: "/products/bulk-recipe",
  },
  MEDIA: {
    PREPARE: "/media/prepare",
    SIGN: "/media/sign",
    CLEANUP: "/media/cleanup",
    BY_ID: (id: string) => `/media/${id}`,
    COMPLETE: (id: string) => `/media/${id}/complete`,
    ATTACH: (id: string) => `/media/${id}/attach`,
  },
  CATEGORIES: {
    BASE: "/categories",
    BY_ID: (id: string) => `/categories/${id}`,
  },
  VARIANTS: {
    BASE: "/variants",
    BY_ID: (id: string) => `/variants/${id}`,
  },
  TABLES: {
    BASE: "/tables",
    BY_ID: (id: string) => `/tables/${id}`,
  },
  INGREDIENTS: {
    BASE: "/ingredients",
    BY_ID: (id: string) => `/ingredients/${id}`,
    RESTOCK: (id: string) => `/ingredients/${id}/restock`,
    ADJUST: (id: string) => `/ingredients/${id}/adjust`,
    BATCH_RESTOCK: "/ingredients/batch-restock",
    BATCH_ADJUST: "/ingredients/batch-adjust",
    BATCH_WASTE: "/ingredients/batch-waste",
    EXPORT: "/ingredients/export",
    BULK_VALIDATE: "/ingredients/bulk-import/validate",
    BULK_IMPORT: "/ingredients/bulk-import",
    LOGS: "/ingredients/logs",
    DAILY_REPORT: "/ingredients/daily-report",
    CLOSE_DAY: "/ingredients/close-day",
  },
  SESSIONS: {
    BASE: "/sessions",
    OPEN: "/sessions/open",
    CURRENT: "/sessions/current",
    CLOSE: "/sessions/close",
    CLOSE_PREVIEW: "/sessions/close-preview",
  },
  PERMISSIONS: "/permissions",
  EXPENSES: {
    BASE: "/expenses",
    BY_ID: (id: string) => `/expenses/${id}`,
  },
  EXPENSE_CATEGORIES: {
    BASE: "/expense-categories",
    BY_ID: (id: string) => `/expense-categories/${id}`,
  },
  REPORT_CATEGORIES: {
    BASE: "/report-categories",
    BY_ID: (id: string) => `/report-categories/${id}`,
  },
  CASH_BOOK: "/cash-book",
  DASHBOARD: "/dashboard",
  WORKFLOW: "/workflow",
  ANALYTICS: {
    SALES: "/analytics/sales",
    PRODUCTS: "/analytics/products",
    FINANCIAL: "/analytics/financial",
  },
  REPORTS: {
    DAILY: "/reports/daily",
  },
  DISPLAY: {
    LOGIN: "/display/login",
    ORDERS: "/display/orders",
    VERIFY: "/display/verify",
  },
} as const;

// Navigation Flow Constants
export const NAVIGATION = {
  FLOWS: {
    LOGIN_TO_DASHBOARD: ROUTES.POS.DASHBOARD,
    LOGOUT_TO_LOGIN: ROUTES.AUTH.LOGIN,
    ADMIN_ACCESS: ROUTES.ADMIN.DASHBOARD,
  },
} as const;
