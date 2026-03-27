import { useMutation, useQueryClient } from '@tanstack/react-query'
import { closeToast } from '@heroui/toast'

import { undoManager } from '@/lib/client/services/undo-manager.service'
import { toast } from '@/lib/client/toast'
import { logger } from '@/lib/shared/utils/logger'

export interface OptimisticMutationConfig<TData, TVariables, TPrevData, TError = Error> {
  mutationFn: (variables: TVariables) => Promise<TData>
  queryKey: (variables: TVariables) => readonly unknown[]
  optimisticUpdateFn: (variables: TVariables, previousData: TPrevData) => TPrevData
  rollbackFn?: (previousData: TPrevData) => TPrevData
  successMessage?: string | ((data: TData, variables: TVariables) => string)
  errorMessage?: string | ((error: TError, variables: TVariables) => string)
  undoDelay?: number
  onSuccess?: (data: TData, variables: TVariables, context: { previousData?: TPrevData }) => void
  onError?: (error: TError, variables: TVariables, context: { previousData?: TPrevData }) => void
  generateActionId?: (variables: TVariables) => string
}

export function useOptimisticMutation<TData, TVariables, TPrevData, TError = Error>({
  mutationFn,
  queryKey: queryKeyFn,
  optimisticUpdateFn,
  rollbackFn,
  successMessage,
  errorMessage,
  undoDelay = 5000,
  onSuccess,
  onError,
  generateActionId
}: OptimisticMutationConfig<TData, TVariables, TPrevData, TError>) {
  const queryClient = useQueryClient()

  const mutation = useMutation<
    TData,
    TError,
    TVariables,
    { previousData?: TPrevData; actionId?: string }
  >({
    mutationFn: async (variables: TVariables) => {
      return new Promise<TData>((resolve, reject) => {
        const actionId = generateActionId
          ? generateActionId(variables)
          : `mutation-${Date.now()}-${Math.random()}`

        const queryKey = queryKeyFn(variables)
        const previousData = queryClient.getQueryData<TPrevData>(queryKey)

        if (!previousData) {
          reject(new Error('No previous data found for optimistic update'))
          return
        }

        let toastId: string | undefined

        undoManager.scheduleAction({
          id: actionId,
          optimisticUpdate: () => {
            const updatedData = optimisticUpdateFn(variables, previousData)
            queryClient.setQueryData<TPrevData>(queryKey, updatedData)
          },
          rollback: () => {
            const dataToRestore = rollbackFn ? rollbackFn(previousData) : previousData
            queryClient.setQueryData<TPrevData>(queryKey, dataToRestore)
            logger.info('Optimistic update rolled back', actionId)
          },
          commit: async () => {
            try {
              const result = await mutationFn(variables)
              return result
            } catch (error) {
              logger.error('Commit failed', { actionId, error })
              throw error
            }
          },
          onCommitSuccess: (data: TData) => {
            if (toastId) closeToast(toastId)

            queryClient.setQueryData<TData>(queryKey, data)

            queryClient.invalidateQueries({ queryKey: [queryKey[0]] })

            if (onSuccess) {
              onSuccess(data, variables, { previousData })
            }

            logger.info('Optimistic mutation committed', actionId)
          },
          onCommitError: (error: Error) => {
            if (toastId) closeToast(toastId)

            const dataToRestore = rollbackFn ? rollbackFn(previousData) : previousData
            queryClient.setQueryData<TPrevData>(queryKey, dataToRestore)

            const message = errorMessage
              ? typeof errorMessage === 'function'
                ? errorMessage(error as TError, variables)
                : errorMessage
              : 'Failed to save changes'

            toast.error(message, error.message)

            if (onError) {
              onError(error as TError, variables, { previousData })
            }
          },
          delay: undoDelay
        })

        const message = successMessage
          ? typeof successMessage === 'function'
            ? successMessage({} as TData, variables)
            : successMessage
          : 'Changes saved'

        toastId = toast.successWithUndo(message, () => {
          undoManager.undo(actionId)
          toast.info('Changes undone')
        }, {
          onConfirm: () => {
            undoManager.commit(actionId)
          }
        }) ?? undefined

        resolve({} as TData)
      })
    }
  })

  return mutation
}
