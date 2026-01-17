import type { Icon } from "@phosphor-icons/react"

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
}

export const POS_TABS: POSTab[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: ROUTES.POS.DASHBOARD,
    icon: House
  },
  {
    key: 'orders',
    label: 'Orders',
    href: ROUTES.POS.ORDERS,
    icon: Receipt
  },
  {
    key: 'tables',
    label: 'Tables',
    href: ROUTES.POS.TABLES,
    icon: Table
  },
  {
    key: 'menu',
    label: 'Menu',
    href: ROUTES.POS.MENU,
    icon: ForkKnife
  },
  {
    key: 'history',
    label: 'History',
    href: ROUTES.POS.HISTORY,
    icon: ClockCounterClockwise
  },
  {
    key: 'settings',
    label: 'Settings',
    href: ROUTES.POS.SETTINGS,
    icon: Gear
  },
]
