import { useMutation, useQueryClient } from '@tanstack/react-query'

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
      setAuth(data.user, data.token)
      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: () => {
      clearAuth()
    },
  })
}
