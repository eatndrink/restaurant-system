import type { CreateTenantRequest, UpdateTenantRequest } from '@/lib/shared/types'
import type { UpdateTenantSettingsRequest } from '@/lib/server/validations/tenant.schema'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { tenantService } from '../services'

import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'

interface TenantQueryParams {
  page?: number
  limit?: number
  search?: string
  isActive?: boolean
}

export const tenantKeys = {
  all: ['tenants'] as const,
  lists: () => [...tenantKeys.all, 'list'] as const,
  list: (params: TenantQueryParams) => [...tenantKeys.lists(), params] as const,
  detail: (id: string) => [...tenantKeys.all, 'detail', id] as const,
}

export function useTenants(params?: TenantQueryParams, enabled = true) {
  return useQuery({
    queryKey: tenantKeys.list(params || {}),
    queryFn: () => tenantService.getAll(params),
    staleTime: 5 * 60 * 1000,
    enabled,
  })
}

export function useTenant(id: string) {
  return useQuery({
    queryKey: tenantKeys.detail(id),
    queryFn: () => tenantService.getById(id),
    enabled: !!id,
  })
}

export function useCreateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTenantRequest) => tenantService.create(data),
    onSuccess: (tenant: any) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
      handleApiSuccess(tenant, `${tenant.name} outlet created successfully`, 'Outlet Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Outlet')
    },
  })
}

export function useUpdateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTenantRequest }) =>
      tenantService.update(id, data),
    onSuccess: (tenant: any) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
      queryClient.invalidateQueries({ queryKey: tenantKeys.detail(tenant.id) })
      handleApiSuccess(tenant, `${tenant.name} outlet updated successfully`, 'Outlet Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Outlet')
    },
  })
}

export function useDisableTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tenantService.disable(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
      handleApiSuccess(null, 'Outlet disabled successfully', 'Outlet Disabled')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Disable Outlet')
    },
  })
}

export function useUpdateTenantSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ tenantId, data }: { tenantId: string; data: UpdateTenantSettingsRequest }) =>
      tenantService.updateSettings(tenantId, data),
    onSuccess: (settings: any) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
      queryClient.invalidateQueries({ queryKey: tenantKeys.detail(settings.tenantId) })
      handleApiSuccess(settings, 'Outlet settings updated successfully', 'Settings Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Settings')
    },
  })
}
