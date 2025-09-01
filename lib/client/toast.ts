import { addToast } from '@heroui/toast'

// Simple toast variants - one source of truth
export const toast = {
  success: (title: string, description?: string) => {
    return addToast({
      title,
      description,
      color: 'success',
      variant: 'solid',
      radius: 'lg',
      timeout: 4000,
    })
  },

  error: (title: string, description?: string) => {
    return addToast({
      title,
      description,
      color: 'danger',
      variant: 'solid',
      radius: 'lg',
      timeout: 6000,
    })
  },

  warning: (title: string, description?: string) => {
    return addToast({
      title,
      description,
      color: 'warning',
      variant: 'solid',
      radius: 'lg',
      timeout: 4000,
    })
  },

  info: (title: string, description?: string) => {
    return addToast({
      title,
      description,
      color: 'primary',
      variant: 'solid',
      radius: 'lg',
      timeout: 4000,
    })
  },
}
