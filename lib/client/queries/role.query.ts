import type { CreateRoleRequest, UpdateRoleRequest } from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'
import { roleService, permissionService } from '@/lib/client/services/role.service'

// Query Keys
export const roleKeys = {
  all: ['roles'] as const,
  lists: () => [...roleKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...roleKeys.lists(), filters] as const,
  permissions: ['permissions'] as const,
}

// Queries
export function useRoles() {
  return useQuery({
    queryKey: roleKeys.all,
    queryFn: () => roleService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function usePermissions() {
  return useQuery({
    queryKey: roleKeys.permissions,
    queryFn: () => permissionService.getAll(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Mutations
export function useCreateRole() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: CreateRoleRequest) => roleService.create(data),
    onSuccess: (role: any) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      handleApiSuccess(role, `${role.name} role has been successfully created`, 'Role Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Role')
    },
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoleRequest }) => 
      roleService.update(id, data),
    onSuccess: (role: any) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      handleApiSuccess(role, `${role.name} role has been successfully updated`, 'Role Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Role')
    },
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (id: string) => roleService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all })
      handleApiSuccess(null, 'Role has been successfully deleted', 'Role Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Role')
    },
  })
}
