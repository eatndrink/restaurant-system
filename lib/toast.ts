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

  // Authentication specific toasts
  auth: {
    loginSuccess: (userName: string, outletName?: string) => {
      return toast.success(
        'Login Successful',
        `Welcome back, ${userName}${outletName ? ` to ${outletName}` : ''}!`
      )
    },

    loginFailed: (reason?: string) => {
      return toast.error(
        'Login Failed',
        reason || 'Please check your credentials and try again.'
      )
    },

    logoutSuccess: () => {
      return toast.info('Logged Out', 'You have been successfully logged out.')
    },

    sessionExpired: () => {
      return toast.warning(
        'Session Expired',
        'Your session has expired. Please log in again.',
        { timeout: 8000 }
      )
    },

    accessDenied: (resource?: string) => {
      return toast.error(
        'Access Denied',
        `You don't have permission to access ${resource || 'this resource'}.`
      )
    },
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
