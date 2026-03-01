import type { Icon } from "@phosphor-icons/react"
import type { PermissionString } from '../types/permissions.types'

import {
  HouseIcon,
  PackageIcon,
  ClockCounterClockwiseIcon,
  TableIcon,
  ReceiptIcon,
  MoneyIcon,
  BookOpenIcon,
} from "@phosphor-icons/react"

import { ROUTES } from './routes'

export interface POSTab {
  key: string
  label: string
  href: string
  icon: Icon
  permission?: PermissionString
}

export const POS_TABS: POSTab[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: ROUTES.POS.DASHBOARD,
    icon: HouseIcon,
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
    permission: 'products.read',
  },
  {
    key: 'history',
    label: 'History',
    href: ROUTES.POS.HISTORY,
    icon: ClockCounterClockwiseIcon,
    permission: 'orders.read',
  },
  {
    key: 'expenses',
    label: 'Expenses',
    href: ROUTES.POS.EXPENSES,
    icon: MoneyIcon,
    permission: 'expenses.read',
  },
  {
    key: 'cash-book',
    label: 'Cash Book',
    href: ROUTES.POS.CASH_BOOK,
    icon: BookOpenIcon,
    permission: 'expenses.read',
  },
]
