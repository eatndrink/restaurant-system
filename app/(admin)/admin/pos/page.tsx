'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Input } from '@heroui/input'
import { Chip } from '@heroui/chip'
import { Spinner } from '@heroui/spinner'
import {
  Buildings as Building2,
  MagnifyingGlass as Search,
  MapPin,
  Phone,
  Users,
  Storefront,
} from '@phosphor-icons/react'

import { useAuthStore } from '@/lib/client/stores'
import { useTenants } from '@/lib/client/queries/tenant.query'
import { toast } from '@/lib/client/toast'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/lib/shared/constants/routes'

function OutletCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} shadow="sm" radius="lg" className="h-full">
          <CardHeader className="flex gap-3 pb-2">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex flex-col flex-1 gap-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  )
}

export default function POSOutletSelectPage() {
  const router = useRouter()
  const { isSuperAdmin, assumeTenant } = useAuthStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [loadingTenantId, setLoadingTenantId] = useState<string | null>(null)

  useEffect(() => {
    if (!isSuperAdmin()) {
      router.replace(ROUTES.ADMIN.DASHBOARD)
    }
  }, [isSuperAdmin, router])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const { data: response, isLoading, error } = useTenants({
    search: debouncedSearch,
    isActive: true,
    limit: 100,
  })

  const tenants = response?.tenants ?? []

  const handleSelectOutlet = useCallback(async (tenantId: string, tenantName: string) => {
    setLoadingTenantId(tenantId)
    try {
      await assumeTenant(tenantId)
      toast.success('POS Opened', `Now operating as ${tenantName}`)
      router.push(ROUTES.POS.DASHBOARD)
    } catch {
      toast.error('Failed', 'Could not open POS for this outlet. Please try again.')
      setLoadingTenantId(null)
    }
  }, [assumeTenant, router])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Open POS</h1>
        <p className="text-default-500 mt-1">
          Select an outlet to start operating its Point of Sale system
        </p>
      </div>

      <Input
        placeholder="Search outlets..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        startContent={<Search size={20} className="text-default-400" />}
        className="max-w-sm"
        variant="flat"
        isClearable
        onClear={() => setSearchTerm('')}
      />

      {error && (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-lg font-medium text-danger">Failed to load outlets</div>
            <div className="text-sm text-default-500">Please try again later</div>
          </div>
        </div>
      )}

      {isLoading && <OutletCardsSkeleton />}

      {!isLoading && !error && tenants.length === 0 && (
        <div className="text-center py-12">
          <Building2 size={48} className="mx-auto text-default-300 mb-4" />
          <h3 className="text-lg font-medium text-default-600 mb-2">No outlets found</h3>
          <p className="text-default-500">
            {searchTerm
              ? 'Try adjusting your search terms'
              : 'No active outlets available. Create one from Outlet Management.'}
          </p>
        </div>
      )}

      {!isLoading && !error && tenants.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tenants.map((tenant: any) => {
            const isSelecting = loadingTenantId === tenant.id
            const isDisabled = loadingTenantId !== null

            return (
              <Card
                key={tenant.id}
                shadow="sm"
                radius="lg"
                isPressable={!isDisabled}
                isDisabled={isDisabled && !isSelecting}
                onPress={() => handleSelectOutlet(tenant.id, tenant.name)}
                className="h-full transition-all hover:shadow-md hover:scale-[1.01]"
              >
                <CardHeader className="flex gap-3 pb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    {isSelecting ? (
                      <Spinner size="sm" variant="wave" />
                    ) : (
                      <Storefront size={24} className="text-primary" />
                    )}
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">{tenant.name}</h3>
                      <Chip color="success" size="sm" variant="flat">Active</Chip>
                    </div>
                    <p className="text-xs text-default-400">Code: {tenant.loginCode}</p>
                  </div>
                </CardHeader>

                <CardBody className="pt-0">
                  <div className="space-y-2 text-sm text-default-600">
                    {tenant.address && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-default-400 shrink-0" />
                        <span className="truncate">{tenant.address}</span>
                      </div>
                    )}
                    {tenant.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-default-400 shrink-0" />
                        <span>{tenant.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-default-400 shrink-0" />
                      <span>{tenant._count?.users ?? 0} staff members</span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
