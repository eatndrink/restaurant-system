import { addToast } from '@heroui/toast'

// Custom toast configurations
const toastConfig = {
  timeout: 4000,
  radius: 'lg' as const,
  shouldShowTimeoutProgress: true,
}

// Toast variants with predefined styles
export const toast = {
  success: (title: string, description?: string, options?: any) => {
    return addToast({
      title,
      description,
      color: 'success',
      variant: 'solid',
      hideIcon: false,
      ...toastConfig,
      ...options,
    })
  },

  error: (title: string, description?: string, options?: any) => {
    return addToast({
      title,
      description,
      color: 'danger',
      variant: 'solid',
      hideIcon: false,
      ...toastConfig,
      timeout: 6000, // Error messages stay longer
      ...options,
    })
  },

  warning: (title: string, description?: string, options?: any) => {
    return addToast({
      title,
      description,
      color: 'warning',
      variant: 'solid',
      hideIcon: false,
      ...toastConfig,
      ...options,
    })
  },

  info: (title: string, description?: string, options?: any) => {
    return addToast({
      title,
      description,
      color: 'primary',
      variant: 'solid',
      hideIcon: false,
      ...toastConfig,
      ...options,
    })
  },

  loading: (title: string, description?: string, promise?: Promise<any>) => {
    if (promise) {
      return addToast({
        title,
        description,
        color: 'default',
        variant: 'solid',
        promise,
        hideIcon: false,
        hideCloseButton: true,
        ...toastConfig,
      })
    }
    
    return addToast({
      title,
      description,
      color: 'default',
      variant: 'solid',
      hideIcon: false,
      hideCloseButton: true,
      timeout: 0, // Don't auto-dismiss loading toasts
    })
  },

  // Promise-based toast for async operations
  promise: <T,>(
    promise: Promise<T>,
    options: {
      loading: string
      success: string | ((data: T) => string)
      error: string | ((error: any) => string)
    }
  ) => {
    return addToast({
      title: options.loading,
      color: 'default',
      variant: 'solid',
      promise: promise.then(
        (data) => ({
          title: typeof options.success === 'function' ? options.success(data) : options.success,
          color: 'success' as const,
        }),
        (error) => ({
          title: typeof options.error === 'function' ? options.error(error) : options.error,
          color: 'danger' as const,
        })
      ),
      hideIcon: false,
      timeout: 4000,
      radius: 'lg' as const,
    })
  },
}
