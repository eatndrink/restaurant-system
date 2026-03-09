'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Button } from '@heroui/button'
import { Chip } from '@heroui/chip'
import {
  BuildingsIcon as Building2,
  PencilIcon as Edit,
  GearIcon as Settings,
  XCircleIcon as X,
  UsersIcon as Users,
  PlusIcon as Plus,
} from '@phosphor-icons/react'

import { Skeleton } from '@/components/ui/skeleton'

interface OutletCardsSectionProps {
  searchTerm: string
  onEditTenant: (tenant: any) => void
  onTenantSettings: (tenant: any) => void
  onDisableTenantClick: (tenant: any) => void
  onCreateTenant: () => void
  useTenants: (params?: any) => any
}

function OutletCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader className="flex gap-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex flex-col flex-1">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-24 mt-1" />
            </div>
          </CardHeader>

          <CardBody className="pt-0">
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>

              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-24" />
              </div>

              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-full" />
              </div>

              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-18" />
              </div>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  )
}

export default function OutletCardsSection({
  searchTerm,
  onEditTenant,
  onTenantSettings,
  onDisableTenantClick,
  onCreateTenant,
  useTenants,
}: OutletCardsSectionProps) {
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm)

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  const { data: response, isLoading, error } = useTenants({ search: debouncedSearchTerm })
  const tenants = response?.tenants || []
  const isSearching = searchTerm !== debouncedSearchTerm

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium text-danger">Failed to load outlets</div>
          <div className="text-sm text-default-500">Please try again later</div>
        </div>
      </div>
    )
  }

  if (isLoading || isSearching) {
    return <OutletCardsSkeleton />
  }

  if (tenants.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 size={48} className="mx-auto text-default-300 mb-4" />
        <h3 className="text-lg font-medium text-default-600 mb-2">No outlets found</h3>
        <p className="text-default-500 mb-4">
          {searchTerm ? 'Try adjusting your search terms' : 'Get started by creating your first outlet'}
        </p>
        {!searchTerm && (
          <Button
            color="primary"
            startContent={<Plus size={20} />}
            onPress={onCreateTenant}
          >
            Create First Outlet
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tenants.map((tenant: any) => (
        <Card key={tenant.id} className="h-full">
          <CardHeader className="flex gap-3">
            <div className={`p-2 rounded-lg ${tenant.isActive ? 'bg-success/10' : 'bg-default/10'}`}>
              <Building2 size={24} className={tenant.isActive ? 'text-success' : 'text-default-400'} />
            </div>
            <div className="flex flex-col flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{tenant.name}</h3>
                <Chip
                  color={tenant.isActive ? 'success' : 'default'}
                  size="sm"
                  variant="flat"
                >
                  {tenant.isActive ? 'Active' : 'Disabled'}
                </Chip>
              </div>
              <p className="text-sm text-default-500">{tenant.slug}</p>
              <p className="text-xs text-default-400">Login: {tenant.loginCode}</p>
            </div>
          </CardHeader>

          <CardBody className="pt-0">
            <div className="space-y-4">
              {tenant.address && (
                <div className="text-sm">
                  <span className="font-medium">Address:</span> {tenant.address}
                </div>
              )}

              {tenant.phone && (
                <div className="text-sm">
                  <span className="font-medium">Phone:</span> {tenant.phone}
                </div>
              )}

              <div className="flex items-center gap-2 text-sm">
                <Users size={16} className="text-default-400" />
                <span>{tenant._count?.users || 0} users assigned</span>
              </div>

              {tenant.settings && (
                <div className="text-sm">
                  <div className="font-medium mb-1">Settings:</div>
                  <div className="text-default-600">
                    Currency: {tenant.settings.currency} | Tax: {(tenant.settings.taxRate * 100).toFixed(1)}%
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  startContent={<Edit size={16} />}
                  onPress={() => onEditTenant(tenant)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="flat"
                  color="secondary"
                  startContent={<Settings size={16} />}
                  onPress={() => onTenantSettings(tenant)}
                >
                  Settings
                </Button>
                {tenant.isActive && (
                  <Button
                    size="sm"
                    variant="flat"
                    color="danger"
                    startContent={<X size={16} />}
                    onPress={() => onDisableTenantClick(tenant)}
                  >
                    Disable
                  </Button>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  )
}
