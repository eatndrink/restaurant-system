import type { CreateUserRequest, UpdateUserRequest } from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { handleApiError, handleApiSuccess } from '../utils/error-handler'
import { userService } from '../services/user.service'

// Query Keys
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: string) => [...userKeys.lists(), { filters }] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  profile: () => [...userKeys.all, 'profile'] as const,
  byTenant: (tenantId: string) => [...userKeys.all, 'tenant', tenantId] as const,
  employees: (tenantId?: string) => 
    tenantId 
      ? [...userKeys.all, 'employees', tenantId] as const
      : [...userKeys.all, 'employees'] as const,
}

// Queries
export function useUsers() {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: userService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

export function useUserProfile() {
  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: userService.getProfile,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export function useUsersByTenant(tenantId: string) {
  return useQuery({
    queryKey: userKeys.byTenant(tenantId),
    queryFn: () => userService.getByTenant(tenantId),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
  })
}

export function useActiveEmployees(tenantId?: string, includeGlobal = false) {
  return useQuery({
    queryKey: userKeys.employees(tenantId),
    queryFn: () => userService.getActiveEmployees(tenantId, includeGlobal),
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

// Mutations
export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateUserRequest) => userService.create(data),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      queryClient.invalidateQueries({ queryKey: userKeys.employees() })
      handleApiSuccess(user, `${user.name} has been successfully created`, 'User Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create User')
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      userService.update(id, data),
    onSuccess: (user, { id }) => {
      queryClient.invalidateQueries({ queryKey: userKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      queryClient.invalidateQueries({ queryKey: userKeys.employees() })
      handleApiSuccess(user, `${user.name} has been successfully updated`, 'User Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update User')
    },
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.profile() })
      handleApiSuccess(null, 'Your profile has been successfully updated', 'Profile Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Profile')
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => userService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      queryClient.invalidateQueries({ queryKey: userKeys.employees() })
      handleApiSuccess(null, 'User has been successfully deleted', 'User Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete User')
    },
  })
}

export function useAssignRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      userService.assignRole(userId, roleId),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) })
      handleApiSuccess(null, 'Role has been successfully assigned to user', 'Role Assigned')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Assign Role')
    },
  })
}

export function useRemoveRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      userService.removeRole(userId, roleId),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) })
      handleApiSuccess(null, 'Role has been successfully removed from user', 'Role Removed')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Remove Role')
    },
  })
}

export function useUpdateAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => userService.updateAvatar(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.profile() })
      handleApiSuccess(null, 'Your avatar has been successfully updated', 'Avatar Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Avatar')
    },
  })
}
