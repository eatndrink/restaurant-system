import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authService } from '@/lib/services'
import type { LoginCredentials } from '@/lib/types'
import { useAuthStore } from '@/store'

// Mutations
export function useLoginWithPin() {
  const queryClient = useQueryClient()
  const { setAuth, clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.loginWithPin(credentials),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: () => {
      clearAuth()
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const { clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      clearAuth()
      // Clear all cached data
      queryClient.clear()
    },
    onError: () => {
      // Even if logout fails, clear local state
      clearAuth()
      queryClient.clear()
    },
  })
}

export function useChangePin() {
  return useMutation({
    mutationFn: ({ currentPin, newPin }: { currentPin: string; newPin: string }) =>
      authService.changePin(currentPin, newPin),
  })
}

export function useRefreshToken() {
  const { setAuth, clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: () => authService.refreshToken(),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
    },
    onError: () => {
      clearAuth()
    },
  })
}
