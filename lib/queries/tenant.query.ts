import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tenantService } from '@/lib/services'
import type { Tenant, CreateTenantRequest, UpdateTenantRequest } from '@/lib/types'

// Query Keys
export const tenantKeys = {
  all: ['tenants'] as const,
  lists: () => [...tenantKeys.all, 'list'] as const,
  list: (filters: string) => [...tenantKeys.lists(), { filters }] as const,
  details: () => [...tenantKeys.all, 'detail'] as const,
  detail: (id: string) => [...tenantKeys.details(), id] as const,
  employees: (id: string) => [...tenantKeys.detail(id), 'employees'] as const,
  settings: (id: string) => [...tenantKeys.detail(id), 'settings'] as const,
}

// Queries
export function useTenants() {
  return useQuery({
    queryKey: tenantKeys.lists(),
    queryFn: tenantService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useTenant(id: string) {
  return useQuery({
    queryKey: tenantKeys.detail(id),
    queryFn: () => tenantService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

export function useTenantBySlug(slug: string) {
  return useQuery({
    queryKey: [...tenantKeys.details(), 'slug', slug],
    queryFn: () => tenantService.getBySlug(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  })
}

export function useTenantEmployees(tenantId: string) {
  return useQuery({
    queryKey: tenantKeys.employees(tenantId),
    queryFn: () => tenantService.getEmployees(tenantId),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export function useTenantSettings(tenantId: string) {
  return useQuery({
    queryKey: tenantKeys.settings(tenantId),
    queryFn: () => tenantService.getSettings(tenantId),
    enabled: !!tenantId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Mutations
export function useCreateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTenantRequest) => tenantService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
    },
  })
}

export function useUpdateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTenantRequest }) =>
      tenantService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
    },
  })
}

export function useDeleteTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tenantService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.lists() })
    },
  })
}

export function useUpdateTenantSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ tenantId, settings }: { tenantId: string; settings: any }) =>
      tenantService.updateSettings(tenantId, settings),
    onSuccess: (_, { tenantId }) => {
      queryClient.invalidateQueries({ queryKey: tenantKeys.settings(tenantId) })
    },
  })
}
