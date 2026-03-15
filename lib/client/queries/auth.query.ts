import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useAuthStore } from '../stores'
import { authService } from '../services'

import {
  AdminLoginCredentials,
  ChangePinRequest,
  ChangePasswordRequest,
  StaffLoginCredentials
} from '@/lib/shared/types'

export function useStaffLogin() {
  const queryClient = useQueryClient()
  const { setAuth, clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: (credentials: StaffLoginCredentials) => authService.staffLogin(credentials),
    onSuccess: (data) => {
      setAuth(data.user, data.tenantSettings ?? null)
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: () => {
      clearAuth()
    },
  })
}

export function useAdminLogin() {
  const queryClient = useQueryClient()
  const { setAuth, clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: (credentials: AdminLoginCredentials) => authService.adminLogin(credentials),
    onSuccess: (data) => {
      setAuth(data.user, data.tenantSettings ?? null)
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: () => {
      clearAuth()
    },
  })
}

export function useChangePassword() {
  const queryClient = useQueryClient()
  const { setAuth } = useAuthStore()

  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => authService.changePassword(data),
    onSuccess: (data) => {
      setAuth(data.user, data.tenantSettings ?? null)
      queryClient.invalidateQueries({ queryKey: ['user'] })
      queryClient.invalidateQueries({ queryKey: ['auth', 'currentUser'] })
    },
  })
}

export function useChangePin() {
  const queryClient = useQueryClient()
  const { setAuth, tenantSettings } = useAuthStore()

  return useMutation({
    mutationFn: (data: ChangePinRequest) => authService.changePin(data),
    onSuccess: (data) => {
      setAuth(data.user, tenantSettings ?? null)
      queryClient.invalidateQueries({ queryKey: ['user'] })
      queryClient.invalidateQueries({ queryKey: ['auth', 'currentUser'] })
    },
  })
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ['auth', 'currentUser'],
    queryFn: () => authService.getCurrentUser(),
    retry: false, // Don't retry on auth failures
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const { clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      // Clear all cached data and auth state
      clearAuth()
      queryClient.clear()
    },
  })
}
