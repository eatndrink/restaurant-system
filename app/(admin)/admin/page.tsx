'use client'

import { Card, CardBody } from '@heroui/card'
import { Button } from '@heroui/button'
import { 
  Users, 
  Shield, 
  Buildings as Building2, 
  ChartBar as BarChart3,
  ShoppingCart,
  Gear as Settings
} from '@phosphor-icons/react'
import { PermissionGate } from '@/components/auth/PermissionGate'
import Link from 'next/link'
import { useAuthStore } from '@/lib/client/stores/auth.store'

export default function AdminDashboard() {
  const { user, isSuperAdmin } = useAuthStore()

  const dashboardCards = [
    {
      title: 'User Management',
      description: 'Manage employees and their roles',
      icon: Users,
      href: '/admin/users',
      color: 'primary',
      permission: 'users.read'
    },
    {
      title: 'Role Management', 
      description: 'Configure roles and permissions',
      icon: Shield,
      href: '/admin/roles',
      color: 'secondary',
      permission: 'roles.read'
    },
    {
      title: 'Outlet Management',
      description: 'Manage restaurant outlets',
      icon: Building2,
      href: '/admin/tenants',
      color: 'success',
      permission: 'settings.update',
      superAdminOnly: true
    },
    {
      title: 'Reports & Analytics',
      description: 'View sales and performance reports',
      icon: BarChart3,
      href: '/admin/reports',
      color: 'warning',
      permission: 'reports.read'
    },
    {
      title: 'POS System',
      description: 'Access the point of sale interface',
      icon: ShoppingCart,
      href: '/pos',
      color: 'danger',
      permission: 'orders.create'
    },
    {
      title: 'System Settings',
      description: 'Configure system preferences',
      icon: Settings,
      href: '/admin/settings',
      color: 'default',
      permission: 'settings.read'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-default-500 mt-1">
            {isSuperAdmin() ? 
              'Super Administrator Dashboard - Full System Access' : 
              `${user?.roles?.[0]?.name || 'User'} Dashboard`
            }
          </p>
        </div>
        
        {isSuperAdmin() && (
          <div className="px-3 py-1 bg-warning-100 text-warning-800 rounded-full text-sm font-medium">
            Super Admin
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardBody className="text-center">
              <div className="text-2xl font-bold text-primary">
                {user?.tenant ? '1' : 'All'} 
              </div>
              <div className="text-sm text-default-500">
                Active {user?.tenant ? 'Outlet' : 'Outlets'}
              </div>
            </CardBody>
          </Card>
          
          <Card>
            <CardBody className="text-center">
              <div className="text-2xl font-bold text-success">
                {user?.roles?.length || 0}
              </div>
              <div className="text-sm text-default-500">
                Assigned Roles
              </div>
            </CardBody>
          </Card>
          
          <Card>
            <CardBody className="text-center">
              <div className="text-2xl font-bold text-warning">
                {user?.roles?.[0]?.permissions?.length || 0}
              </div>
              <div className="text-sm text-default-500">
                Available Permissions
              </div>
            </CardBody>
          </Card>
        </div>

      {/* Management Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboardCards.map((card) => {
            if (card.superAdminOnly && !isSuperAdmin()) {
              return null
            }

            return (
              <PermissionGate key={card.title} permission={card.permission as any}>
                <Card 
                  isPressable
                  as={Link}
                  href={card.href}
                  className="hover:scale-105 transition-transform"
                >
                  <CardBody className="flex flex-col items-center text-center p-6 space-y-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-${card.color}/10`}>
                      <card.icon size={32} className={`text-${card.color}`} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">{card.title}</h3>
                      <p className="text-sm text-default-500">{card.description}</p>
                    </div>
                    <Button
                      color={card.color as any}
                      variant="flat"
                      size="sm"
                      className="w-full"
                    >
                      Access
                    </Button>
                  </CardBody>
                </Card>
              </PermissionGate>
            )
          })}
        </div>

      {/* Recent Activity / Quick Actions */}
      <Card>
          <CardBody className="p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <PermissionGate permission="users.create">
                <Button
                  as={Link}
                  href="/admin/users/create"
                  variant="flat"
                  color="primary"
                  startContent={<Users size={20} />}
                  className="justify-start"
                >
                  Add New User
                </Button>
              </PermissionGate>
              
              <PermissionGate permission="roles.create">
                <Button
                  as={Link}
                  href="/admin/roles/create"
                  variant="flat"
                  color="secondary"
                  startContent={<Shield size={20} />}
                  className="justify-start"
                >
                  Create Role
                </Button>
              </PermissionGate>
              
              <PermissionGate permission="orders.create">
                <Button
                  as={Link}
                  href="/pos"
                  variant="flat"
                  color="success"
                  startContent={<ShoppingCart size={20} />}
                  className="justify-start"
                >
                  Open POS
                </Button>
              </PermissionGate>
              
              <PermissionGate permission="reports.read">
                <Button
                  as={Link}
                  href="/admin/reports"
                  variant="flat"
                  color="warning"
                  startContent={<BarChart3 size={20} />}
                  className="justify-start"
                >
                  View Reports
                </Button>
              </PermissionGate>
            </div>
          </CardBody>
        </Card>
      </div>
  )
}
