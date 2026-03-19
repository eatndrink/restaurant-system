import type { PermissionAction, PermissionResource, PermissionString } from '@/lib/shared/types/permissions.types';

export interface PermissionDescription {
  label: string;
  description: string;
  details: string[];
  usage?: PermissionUsageContext;
}

export interface PermissionUsageContext {
  ui: string[];
  api: string[];
  conditions?: string[];
}

export const PERMISSION_DESCRIPTIONS: Record<string, PermissionDescription> = {
  // User Management
  'users.create': {
    label: 'Create Users',
    description: 'Create new user accounts in the system',
    details: [
      'Add new staff members to the outlet',
      'Assign initial roles and permissions',
      'Set up PIN codes for POS login',
      'Configure user profile information'
    ]
  },
  'users.read': {
    label: 'View Users',
    description: 'View user list and profile information',
    details: [
      'Access the user management page',
      'View user details and assigned roles',
      'Check user activity and login history',
      'Search and filter users'
    ]
  },
  'users.update': {
    label: 'Update Users',
    description: 'Modify existing user information',
    details: [
      'Edit user profile details',
      'Change user roles and permissions',
      'Reset PIN codes or passwords',
      'Activate or deactivate user accounts'
    ]
  },
  'users.delete': {
    label: 'Delete Users',
    description: 'Remove user accounts from the system',
    details: [
      'Permanently delete user accounts',
      'Remove access to the POS system',
      'Cannot delete users with associated orders',
      'Consider deactivating instead of deleting'
    ]
  },

  // Role Management
  'roles.create': {
    label: 'Create Roles',
    description: 'Define new roles with custom permissions',
    details: [
      'Create custom role definitions',
      'Select and assign permissions to roles',
      'Set role names and descriptions',
      'Roles can be assigned to multiple users'
    ]
  },
  'roles.read': {
    label: 'View Roles',
    description: 'View role definitions and assignments',
    details: [
      'Access the role management page',
      'View role permissions and user assignments',
      'See which permissions each role has',
      'Check how many users have each role'
    ]
  },
  'roles.update': {
    label: 'Update Roles',
    description: 'Modify role definitions and permissions',
    details: [
      'Change role names and descriptions',
      'Add or remove permissions from roles',
      'Cannot modify system roles (Super Admin)',
      'Changes apply to all users with this role'
    ]
  },
  'roles.delete': {
    label: 'Delete Roles',
    description: 'Remove role definitions from the system',
    details: [
      'Permanently delete custom roles',
      'Users will lose this role assignment',
      'Cannot delete system-defined roles',
      'Reassign users before deleting'
    ]
  },

  // Order Management
  'orders.create': {
    label: 'Create Orders',
    description: 'Create and process new customer orders',
    details: [
      'Start new orders from tables or takeaway',
      'Add products and variants to orders',
      'Apply discounts and special requests',
      'Send orders to kitchen when confirmed'
    ]
  },
  'orders.read': {
    label: 'View Orders',
    description: 'View order list and related POS data used by order operations',
    details: [
      'Access order history and current orders',
      'View order items, prices, and status',
      'Track order progress through workflow',
      'Load menu/workflow data required by order flows'
    ]
  },
  'orders.update': {
    label: 'Update Orders',
    description: 'Modify order status and details',
    details: [
      'Change order status (Preparing, Ready, Served)',
      'Add items to pending orders',
      'Update customer information',
      'Process payments and mark as paid'
    ]
  },
  'orders.delete': {
    label: 'Cancel Orders',
    description: 'Cancel or void orders',
    details: [
      'Cancel orders before completion',
      'Void orders with reason documentation',
      'Cannot delete completed orders',
      'Cancelled orders remain in history'
    ]
  },
  'orders.manage': {
    label: 'Manage Order Responsibility',
    description: 'Assign and reassign responsible staff on orders',
    details: [
      'Choose who is operationally responsible for an order',
      'Assign delivery or floor-service ownership separately from the creator',
      'Reassign active orders when staff handoffs happen',
      'Cannot reassign completed or cancelled orders'
    ]
  },

  // Table Management
  'tables.create': {
    label: 'Create Tables',
    description: 'Add new tables to the floor plan',
    details: [
      'Define table numbers and names',
      'Set table capacity and location',
      'Assign hotkeys for quick access',
      'Configure table for service'
    ]
  },
  'tables.read': {
    label: 'View Tables',
    description: 'View table status and occupancy',
    details: [
      'Access the table management view',
      'See which tables are occupied or available',
      'View current orders at each table',
      'Monitor table turnover'
    ]
  },
  'tables.update': {
    label: 'Update Tables',
    description: 'Change table status and assignments',
    details: [
      'Mark tables as occupied, available, or cleaning',
      'Move orders between tables',
      'Update table capacity or details',
      'Reserve tables for upcoming guests'
    ]
  },
  'tables.delete': {
    label: 'Remove Tables',
    description: 'Delete tables from the system',
    details: [
      'Remove tables from floor plan',
      'Cannot delete tables with active orders',
      'Historical order data is preserved',
      'Consider marking inactive instead'
    ]
  },

  // Product Management
  'products.create': {
    label: 'Add Menu Items',
    description: 'Create new products on the menu',
    details: [
      'Add new dishes and drinks to menu',
      'Set prices and cost information',
      'Upload product images',
      'Configure variants (sizes, options)'
    ]
  },
  'products.read': {
    label: 'View Menu Items',
    description: 'View product catalog and details',
    details: [
      'Access the full product menu',
      'View prices, descriptions, images',
      'Check product availability status',
      'See variant options and pricing'
    ]
  },
  'products.update': {
    label: 'Update Menu Items',
    description: 'Modify product information',
    details: [
      'Change prices and descriptions',
      'Update availability status',
      'Modify variants and options',
      'Update product images'
    ]
  },
  'products.delete': {
    label: 'Remove Menu Items',
    description: 'Delete products from the menu',
    details: [
      'Remove items from active menu',
      'Cannot delete products with order history',
      'Consider marking unavailable instead',
      'Historical orders preserve product name'
    ]
  },

  // Ingredient Management
  'ingredients.create': {
    label: 'Add Ingredients',
    description: 'Create new ingredients in inventory',
    details: [
      'Add raw materials and supplies',
      'Define intake and usage units',
      'Set conversion rates between units',
      'Configure low stock thresholds'
    ]
  },
  'ingredients.read': {
    label: 'View Ingredients',
    description: 'View ingredient inventory levels and session status context',
    details: [
      'Access ingredient list and stock levels',
      'View current quantities and thresholds',
      'Check supplier information',
      'Monitor stock alerts and daily stock reports'
    ]
  },
  'ingredients.update': {
    label: 'Update Ingredients and Stock',
    description: 'Modify ingredient details/stock and control business session open-close actions',
    details: [
      'Update stock quantities manually',
      'Record stock intake and waste',
      'Adjust low stock thresholds',
      'Open and close business sessions from POS header'
    ]
  },
  'ingredients.delete': {
    label: 'Remove Ingredients',
    description: 'Delete ingredients from inventory',
    details: [
      'Remove unused ingredients',
      'Cannot delete ingredients in recipes',
      'Clear stock before deletion',
      'Consider marking inactive instead'
    ]
  },

  // Reports
  'reports.read': {
    label: 'View Reports',
    description: 'Access business reports and analytics',
    details: [
      'View sales reports and summaries',
      'Check daily/weekly/monthly performance',
      'Analyze popular menu items',
      'Review staff performance metrics'
    ]
  },
  'reports.export': {
    label: 'Export Reports',
    description: 'Download reports in external formats',
    details: [
      'Export data to CSV or Excel',
      'Generate PDF reports for sharing',
      'Download financial summaries',
      'Share reports with stakeholders'
    ]
  },

  // Settings
  'settings.read': {
    label: 'View Settings',
    description: 'View system and outlet settings',
    details: [
      'Access tenant configuration',
      'View currency and tax settings',
      'Check receipt templates',
      'See workflow configurations'
    ]
  },
  'settings.update': {
    label: 'Update Settings',
    description: 'Modify system configuration',
    details: [
      'Change currency and timezone',
      'Update tax rates and service charges',
      'Configure receipt headers/footers',
      'Set order workflow templates'
    ]
  },

  // Expense Management
  'expenses.create': {
    label: 'Log Expenses',
    description: 'Record business expenses',
    details: [
      'Add new expense entries',
      'Categorize expenses',
      'Record payment method and amount',
      'Attach receipts and notes'
    ]
  },
  'expenses.read': {
    label: 'View Expenses and Cash Book',
    description: 'View expense records, cash flow, and session-level cash context',
    details: [
      'Access expense history',
      'View categorized spending',
      'Track cash book entries',
      'Filter by date, category, amount, and session windows'
    ]
  },
  'expenses.update': {
    label: 'Edit Expenses',
    description: 'Modify recorded expenses',
    details: [
      'Correct expense entry errors',
      'Update amounts or categories',
      'Add or edit notes',
      'Change payment method'
    ]
  },
  'expenses.delete': {
    label: 'Delete Expenses',
    description: 'Remove expense entries',
    details: [
      'Remove incorrect expense records',
      'Cannot delete from closed sessions',
      'Audit trail may be preserved',
      'Use with caution for accuracy'
    ]
  },

  // Outlets Management
  'outlets.manage': {
    label: 'Manage Outlets',
    description: 'Full control over outlet configuration',
    details: [
      'Create new outlet locations',
      'Update outlet information',
      'Configure outlet-specific settings',
      'Enable or disable outlets',
      'Manage outlet staff assignments'
    ]
  }
};

const PERMISSION_RESOURCES: PermissionResource[] = [
  'users',
  'roles',
  'products',
  'ingredients',
  'orders',
  'tables',
  'reports',
  'settings',
  'outlets',
  'expenses'
];

const PERMISSION_ACTIONS: PermissionAction[] = ['create', 'read', 'update', 'delete', 'export', 'manage'];

const RESOURCE_USAGE_BASE: Record<PermissionResource, { ui: string[]; api: string[] }> = {
  users: {
    ui: ['Admin > Users page and user role assignment flows'],
    api: ['GET/POST /api/users', 'GET/PATCH/DELETE /api/users/[id]', 'POST/DELETE /api/users/[id]/roles']
  },
  roles: {
    ui: ['Admin > Roles page and role permission configuration modals'],
    api: ['GET/POST /api/roles', 'GET/PATCH/DELETE /api/roles/[id]', 'GET /api/permissions']
  },
  products: {
    ui: ['Inventory > Products, Categories, and Variants management'],
    api: [
      'GET/POST /api/products',
      'GET/PATCH/DELETE /api/products/[id]',
      'GET/POST /api/categories',
      'GET/PATCH/DELETE /api/categories/[id]',
      'GET/POST /api/variants',
      'GET/PATCH/DELETE /api/variants/[id]'
    ]
  },
  ingredients: {
    ui: ['Inventory > Ingredients screens and stock operations'],
    api: [
      'GET/POST /api/ingredients',
      'GET/PATCH/DELETE /api/ingredients/[id]',
      'POST /api/ingredients/[id]/adjust',
      'POST /api/ingredients/[id]/restock',
      'POST /api/ingredients/batch-restock',
      'POST /api/ingredients/close-day',
      'GET /api/ingredients/logs',
      'GET /api/ingredients/daily-report'
    ]
  },
  orders: {
    ui: ['POS > Orders workspace, payment modal, and order history'],
    api: ['GET/POST /api/orders', 'GET/PATCH/DELETE /api/orders/[id]', 'POST /api/orders/create-with-payment']
  },
  tables: {
    ui: ['POS > Tables screen and table status controls'],
    api: ['GET/POST /api/tables', 'GET/PATCH/DELETE /api/tables/[id]']
  },
  reports: {
    ui: ['Admin dashboard report cards and operational summaries'],
    api: ['Dashboard/report services (no dedicated report CRUD endpoint)']
  },
  settings: {
    ui: ['Settings page and outlet configuration forms'],
    api: ['PATCH /api/tenants/[id]/settings']
  },
  outlets: {
    ui: ['Admin > Outlets/Tenants management and outlet assignment flows'],
    api: ['GET/POST /api/tenants', 'GET/PATCH/DELETE /api/tenants/[id]', 'PATCH /api/tenants/[id]/settings']
  },
  expenses: {
    ui: ['Cash Book pages, expense entry dialogs, and session cash summaries'],
    api: [
      'GET /api/cash-book',
      'GET/POST /api/expenses',
      'GET/PATCH/DELETE /api/expenses/[id]',
      'GET/POST /api/expense-categories',
      'PATCH/DELETE /api/expense-categories/[id]'
    ]
  }
};

const ACTION_USAGE_HINTS: Record<PermissionAction, string> = {
  create: 'Allows users to create new records in this module.',
  read: 'Required to view pages, lists, details, and dependent data fetches.',
  update: 'Required to edit records, status transitions, and operational controls.',
  delete: 'Required to remove records where deletion is allowed.',
  export: 'Required to export or download report data.',
  manage: 'Grants broad administrative control for this module.'
};

const PERMISSION_USAGE_OVERRIDES: Partial<Record<PermissionString, PermissionUsageContext>> = {
  'ingredients.read': {
    ui: [
      'Inventory > Ingredients list, stock logs, and daily stock reports',
      'POS header session status visibility'
    ],
    api: [
      'GET /api/ingredients',
      'GET /api/ingredients/[id]',
      'GET /api/ingredients/logs',
      'GET /api/ingredients/daily-report',
      'GET /api/sessions',
      'GET /api/sessions/current'
    ],
    conditions: [
      'Also part of the fallback permission set that allows viewing current business session status.'
    ]
  },
  'ingredients.update': {
    ui: [
      'POS header controls for Open Session and Close Session',
      'Inventory stock adjustment/restock actions',
      'Inventory end-of-day close-day actions'
    ],
    api: [
      'POST /api/sessions/open',
      'POST /api/sessions/close',
      'GET /api/sessions/close-preview',
      'PATCH /api/ingredients/[id]',
      'POST /api/ingredients/[id]/adjust',
      'POST /api/ingredients/[id]/restock',
      'POST /api/ingredients/batch-restock',
      'POST /api/ingredients/close-day'
    ],
    conditions: [
      'This permission controls session open/close actions in addition to ingredient stock updates.',
      'Several stock update endpoints also require an active session before changes are allowed.'
    ]
  },
  'orders.read': {
    ui: [
      'POS Orders page and order history views',
      'POS menu/workflow loading for order-taking screens'
    ],
    api: [
      'GET /api/orders',
      'GET /api/orders/[id]',
      'GET /api/menu',
      'GET /api/workflow',
      'GET /api/sessions/current'
    ],
    conditions: [
      'Used by non-order endpoints that provide data required to create/process orders.'
    ]
  },
  'roles.read': {
    ui: [
      'Admin > Roles list and role detail screens',
      'Create/Edit role modals when loading available permissions'
    ],
    api: ['GET /api/roles', 'GET /api/roles/[id]', 'GET /api/permissions'],
    conditions: [
      'Without this permission, role modals cannot fetch the permission catalog for assignment.'
    ]
  },
  'expenses.read': {
    ui: ['Cash Book overview, expense list, and session financial summaries'],
    api: [
      'GET /api/cash-book',
      'GET /api/expenses',
      'GET /api/expenses/[id]',
      'GET /api/expense-categories',
      'GET /api/sessions/current',
      'GET /api/sessions'
    ],
    conditions: [
      'Also grants visibility into session cash context through session endpoints.'
    ]
  }
};

function isPermissionResource(value: string): value is PermissionResource {
  return PERMISSION_RESOURCES.includes(value as PermissionResource);
}

function isPermissionAction(value: string): value is PermissionAction {
  return PERMISSION_ACTIONS.includes(value as PermissionAction);
}

function getPermissionUsageContext(key: string, resource: string, action: string): PermissionUsageContext | undefined {
  const usageOverride = PERMISSION_USAGE_OVERRIDES[key as PermissionString];
  if (usageOverride) {
    return usageOverride;
  }

  if (!isPermissionResource(resource) || !isPermissionAction(action)) {
    return undefined;
  }

  const baseUsage = RESOURCE_USAGE_BASE[resource];

  return {
    ui: [...baseUsage.ui],
    api: [...baseUsage.api],
    conditions: [ACTION_USAGE_HINTS[action]]
  };
}

export function getPermissionDescription(resource: string, action: string): PermissionDescription | null {
  const key = `${resource}.${action}`;
  const permissionDescription = PERMISSION_DESCRIPTIONS[key];

  if (!permissionDescription) {
    return null;
  }

  const usageContext = getPermissionUsageContext(key, resource, action);
  if (!usageContext) {
    return permissionDescription;
  }

  return {
    ...permissionDescription,
    usage: usageContext
  };
}

export function getAllPermissionsForResource(resource: PermissionResource): Record<string, PermissionDescription> {
  const result: Record<string, PermissionDescription> = {};

  for (const [key, value] of Object.entries(PERMISSION_DESCRIPTIONS)) {
    if (key.startsWith(`${resource}.`)) {
      const action = key.split('.')[1] ?? '';
      const description = getPermissionDescription(resource, action);
      if (description) {
        result[key] = description;
      } else {
        result[key] = value;
      }
    }
  }

  return result;
}
