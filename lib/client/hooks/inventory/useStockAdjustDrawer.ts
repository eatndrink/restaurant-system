import type { BatchAdjustRequest } from '@/lib/shared/types'

import { useDisclosure } from '@heroui/use-disclosure'

import { useBatchAdjust } from '@/lib/client/queries/ingredient.query'

export function useStockAdjustDrawer() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const batchAdjustMutation = useBatchAdjust()

  const handleSubmit = async (data: BatchAdjustRequest) => {
    await batchAdjustMutation.mutateAsync(data)
  }

  return {
    isOpen,
    onOpen,
    onOpenChange,
    handleSubmit,
    isSubmitting: batchAdjustMutation.isPending,
  }
}
