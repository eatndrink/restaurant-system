import type { Icon } from "@phosphor-icons/react"
import type { PermissionString } from '../types/permissions'

import {
  House,
  Receipt,
  Table,
  ForkKnife,
  ClockCounterClockwise,
  Gear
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
    icon: House,
  },
  {
    key: 'orders',
    label: 'Orders',
    href: ROUTES.POS.ORDERS,
    icon: Receipt,
    permission: 'orders.read',
  },
  {
    key: 'tables',
    label: 'Tables',
    href: ROUTES.POS.TABLES,
    icon: Table,
    permission: 'tables.read',
  },
  {
    key: 'menu',
    label: 'Menu',
    href: ROUTES.POS.DASHBOARD,
    icon: ForkKnife,
  },
  {
    key: 'history',
    label: 'History',
    href: ROUTES.POS.DASHBOARD,
    icon: ClockCounterClockwise,
  },
  {
    key: 'settings',
    label: 'Settings',
    href: ROUTES.POS.DASHBOARD,
    icon: Gear,
  },
]
