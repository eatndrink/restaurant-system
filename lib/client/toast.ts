import { type ReactNode, createElement } from 'react'
import { addToast, closeToast } from '@heroui/toast'
import { Button } from '@heroui/button'

type ToastAction = {
  label: string
  onClick: () => void
}

// Simple toast variants - one source of truth
export const toast = {
  success: (title: string, description?: string, action?: ToastAction) => {
    const endContent: ReactNode | undefined = action ? createElement(
      Button,
      {
        size: 'sm',
        variant: 'flat',
        onPress: () => {
          action.onClick()
          const toastId = addToast({ title, description, color: 'success' })
          if (toastId) closeToast(toastId)
        }
      },
      action.label
    ) : undefined

    return addToast({
      title,
      description,
      color: 'success',
      variant: 'solid',
      radius: 'lg',
      timeout: action ? 5000 : 4000,
      endContent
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
      timeout: 5000,
    })
  },

  successWithUndo: (
    title: string,
    onUndo: () => void,
    options?: {
      description?: string
      delay?: number
      onConfirm?: () => void
    }
  ) => {
    const toastId = addToast({
      title,
      description: options?.description,
      color: 'default',
      variant: 'solid',
      radius: 'lg',
      
      timeout: options?.delay ?? 5000,
      shouldShowTimeoutProgress: true,
      endContent: createElement(
        'div',
        { style: { display: 'flex', gap: '6px' } },
        options?.onConfirm ? createElement(
          Button,
          {
            size: 'sm',
            variant: 'solid',
            color: 'success',
            onPress: () => {
              options.onConfirm!()
              if (toastId) closeToast(toastId)
            }
          },
          'Confirm'
        ) : null,
        createElement(
          Button,
          {
            size: 'sm',
            onPress: () => {
              onUndo()
              if (toastId) closeToast(toastId)
            }
          },
          'Undo'
        )
      )
    })

    return toastId
  }
}
