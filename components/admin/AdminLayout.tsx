'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Users,
  Shield,
  Gear as Settings,
  ChartBar as BarChart3,
  List as Menu,
  X,
  House as Home,
  ShoppingCart,
  ForkKnife as UtensilsCrossed,
  Buildings as Building2,
  SignOut as LogOut,
  Storefront
} from '@phosphor-icons/react'
import { Button } from '@heroui/button'
import { Avatar } from '@heroui/avatar'

import { usePermissions } from '@/lib/client/hooks/usePermissions'
import { PermissionGate } from '@/components/auth/PermissionGate'
import { toast } from '@/lib/client/toast'
import { useAuthStore } from '@/lib/client/stores'
import { ROUTES } from '@/lib/shared/constants/routes'

interface AdminLayoutProps {
  children: React.ReactNode
}

interface NavigationItem {
  name: string
  href: string
  icon: React.ElementType
  permission?: string
  permissions?: string[]
  badge?: string
  children?: NavigationItem[]
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const { hasPermission, isSuperAdmin } = usePermissions()

  useEffect(() => {
    if (user?.mustChangePassword) {
      router.replace(ROUTES.AUTH.ADMIN_RESET_PASSWORD)
    }
  }, [router, user?.mustChangePassword])

  // Navigation structure
  const navigation: NavigationItem[] = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: Home,
    },
    {
      name: 'User Management',
      href: '/admin/users',
      icon: Users,
      permission: 'users.read',
    },
    {
      name: 'Role Management',
      href: '/admin/roles',
      icon: Shield,
      permission: 'roles.read',
    },
    {
      name: 'Outlet Management',
      href: '/admin/tenants',
      icon: Building2,
      permission: 'outlets.manage',
    },
    {
      name: 'Reports',
      href: '/admin/reports',
      icon: BarChart3,
      permission: 'reports.read',
    },
    {
      name: 'Settings',
      href: ROUTES.ADMIN.SETTINGS,
      icon: Settings,
      permission: 'settings.read',
    },
    {
      name: 'POS System',
      href: '/admin/pos',
      icon: UtensilsCrossed,
    },
  ]

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out', 'You have been successfully logged out.')
      router.push(user?.roles?.some(role => role.name === 'Super Admin') ? ROUTES.AUTH.ADMIN_LOGIN : ROUTES.AUTH.LOGIN)
    } catch {
      toast.error('Logout Failed', 'Something went wrong during logout')
    }
  }

  const isActiveRoute = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin'
    }
    return pathname.startsWith(href)
  }

  const canAccessItem = (item: NavigationItem) => {
    if (item.permission) {
      return hasPermission(item.permission as any)
    }
    return true
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-content1 border-r border-divider transform transition-transform lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-divider">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Storefront size={18} weight="fill" className="text-white" />
              </div>
              <span className="font-semibold text-lg">Admin Panel</span>
            </div>
            <Button
              variant="light"
              size="sm"
              isIconOnly
              className="lg:hidden"
              onPress={() => setSidebarOpen(false)}
            >
              <X size={20} />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              if (!canAccessItem(item)) return null

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActiveRoute(item.href)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-content2'
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={20} className="mr-3" />
                  {item.name}
                  {item.badge && (
                    <span className="ml-auto px-2 py-1 text-xs bg-warning text-warning-foreground rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User menu */}
          <div className="p-4 border-t border-divider">
            <div className="flex items-center space-x-3 mb-3">
              <Avatar
                src={user?.avatar || undefined}
                name={user?.name}
                size="sm"
              />
              <div className="flex-1">
                <div className="text-sm font-medium">{user?.name}</div>
                <div className="text-xs text-default-500">
                  {user?.roles?.[0]?.name || 'User'}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Button
                variant="light"
                className="w-full justify-start text-sm"
                as={Link}
                href={ROUTES.ADMIN.SETTINGS}
              >
                Account Settings
              </Button>
              <Button
                variant="light"
                color="danger"
                className="w-full justify-start text-sm"
                onPress={handleLogout}
                startContent={<LogOut size={16} />}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-content1 border-b border-divider flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="light"
              size="sm"
              isIconOnly
              className="lg:hidden"
              onPress={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </Button>

            <div>
              <h1 className="text-xl font-semibold">
                {navigation.find(item => isActiveRoute(item.href))?.name || 'Dashboard'}
              </h1>
              {user?.tenant && (
                <p className="text-sm text-default-500">
                  {user.tenant.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Quick actions */}
            <PermissionGate permission="orders.create">
              <Button
                as={Link}
                href="/admin/pos"
                color="primary"
                variant="flat"
                size="sm"
                startContent={<ShoppingCart size={16} />}
              >
                POS
              </Button>
            </PermissionGate>

            {isSuperAdmin() && (
              <div className="px-2 py-1 bg-warning-100 text-warning-800 rounded-full text-xs font-medium">
                Super Admin
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
