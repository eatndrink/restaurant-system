import type { Icon } from "@phosphor-icons/react"
import type { PermissionCheck, PermissionString } from '../types/permissions.types'

import {
  HouseIcon,
  PackageIcon,
  ClockCounterClockwiseIcon,
  TableIcon,
  ReceiptIcon,
  MoneyIcon,
  BookOpenIcon,
  CubeIcon,
  TagIcon,
  StackIcon,
  FlaskIcon,
  ClipboardTextIcon,
} from "@phosphor-icons/react"

import { ROUTES } from './routes'

export interface POSTab {
  key: string
  label: string
  href: string
  icon: Icon
  permission?: PermissionString
  permissions?: PermissionString[]
  requireAll?: boolean
}

export function canAccessPOSTab(
  tab: POSTab,
  checks: Pick<PermissionCheck, 'hasPermission' | 'hasAnyPermission' | 'hasAllPermissions'>
): boolean {
  if (tab.permission) {
    return checks.hasPermission(tab.permission)
  }

  if (tab.permissions && tab.permissions.length > 0) {
    return tab.requireAll
      ? checks.hasAllPermissions(tab.permissions)
      : checks.hasAnyPermission(tab.permissions)
  }

  return true
}

export const POS_TABS: POSTab[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: ROUTES.POS.DASHBOARD,
    icon: HouseIcon,
    permission: 'dashboard.read',
  },
  {
    key: 'orders',
    label: 'Orders',
    href: ROUTES.POS.ORDERS,
    icon: ReceiptIcon,
    permission: 'orders.read',
  },
  {
    key: 'tables',
    label: 'Tables',
    href: ROUTES.POS.TABLES,
    icon: TableIcon,
    permission: 'tables.read',
  },
  {
    key: 'inventory',
    label: 'Inventory',
    href: ROUTES.POS.INVENTORY,
    icon: PackageIcon,
    permissions: ['products.read', 'ingredients.read'],
  },
  {
    key: 'history',
    label: 'History',
    href: ROUTES.POS.HISTORY,
    icon: ClockCounterClockwiseIcon,
    permission: 'orders.read',
  },
  {
    key: 'cash-book',
    label: 'Cash Book',
    href: ROUTES.POS.CASH_BOOK,
    icon: BookOpenIcon,
    permissions: ['expenses.read', 'cashbook.read'],
  },
]

export const INVENTORY_TABS: POSTab[] = [
  {
    key: 'products',
    label: 'Products',
    href: ROUTES.POS.INVENTORY,
    icon: CubeIcon,
    permission: 'products.read',
  },
  {
    key: 'categories',
    label: 'Categories',
    href: ROUTES.POS.INVENTORY_CATEGORIES,
    icon: TagIcon,
    permission: 'products.read',
  },
  {
    key: 'variants',
    label: 'Variants',
    href: ROUTES.POS.INVENTORY_VARIANTS,
    icon: StackIcon,
    permission: 'products.read',
  },
  {
    key: 'ingredients',
    label: 'Ingredients',
    href: ROUTES.POS.INVENTORY_INGREDIENTS,
    icon: FlaskIcon,
    permission: 'ingredients.read',
  },
  {
    key: 'stock-logs',
    label: 'Stock Logs',
    href: ROUTES.POS.INVENTORY_STOCK_LOGS,
    icon: ClipboardTextIcon,
    permission: 'ingredients.read',
  },
]

export const CASH_BOOK_TABS: POSTab[] = [
  {
    key: 'daily-cash-book',
    label: 'Daily Cash Book',
    href: ROUTES.POS.CASH_BOOK,
    icon: BookOpenIcon,
    permission: 'cashbook.read',
  },
  {
    key: 'expenses',
    label: 'Expenses',
    href: ROUTES.POS.CASH_BOOK_EXPENSES,
    icon: MoneyIcon,
    permission: 'expenses.read',
  },
  {
    key: 'expense-categories',
    label: 'Categories',
    href: ROUTES.POS.CASH_BOOK_CATEGORIES,
    icon: TagIcon,
    permission: 'expenses.read',
  },
]
