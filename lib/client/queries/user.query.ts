import type { CreateUserRequest, UpdateUserRequest } from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { handleApiError, handleApiSuccess } from '../utils/error-handler'
import { userService } from '../services/user.service'

// Query Keys
export const userKeys = {
  all: ['users'] as const,
}

// Queries
export function useUsers() {
  return useQuery({
    queryKey: userKeys.all,
    queryFn: userService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Mutations
export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateUserRequest) => userService.create(data),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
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
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
      handleApiSuccess(user, `${user.name} has been successfully updated`, 'User Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update User')
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => userService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all })
      handleApiSuccess(null, 'Role has been successfully removed from user', 'Role Removed')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Remove Role')
    },
  })
}
