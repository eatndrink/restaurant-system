import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useAuthStore } from '../stores'
import { authService } from '../services'

import { LoginCredentials } from '@/lib/shared/types'

// Mutations
export function useLoginWithPin() {
  const queryClient = useQueryClient()
  const { setAuth, clearAuth } = useAuthStore()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.loginWithPin(credentials),
    onSuccess: (data) => {
      // HttpOnly cookies are automatically set by server
      // Just update the store with user data
      console.log("DATA IN LOGIN MUTATION", data)
      setAuth(data.user)
      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: (e) => {
      console.log(`Login failed: ${e}`)
      clearAuth()
    },
  })
}

// Queries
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
