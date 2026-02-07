import type { Icon } from "@phosphor-icons/react"
import type { PermissionString } from '../types/permissions.types'

import {
  HouseIcon,
  ForkKnifeIcon,
  ClockCounterClockwiseIcon,
  GearIcon,
  TableIcon,
  ReceiptIcon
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
    key: 'menu',
    label: 'Menu',
    href: ROUTES.POS.MENU,
    icon: ForkKnifeIcon,
  },
  {
    key: 'history',
    label: 'History',
    href: ROUTES.POS.HISTORY,
    icon: ClockCounterClockwiseIcon,
    permission: 'orders.read',
  },
  {
    key: 'settings',
    label: 'Settings',
    href: ROUTES.POS.SETTINGS,
    icon: GearIcon,
  },
]
