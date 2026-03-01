import type { BatchRestockRequest } from '@/lib/shared/types'

import { useDisclosure } from '@heroui/use-disclosure'

import { useBatchRestock } from '@/lib/client/queries/ingredient.query'

export function useStockIntakeDrawer() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const batchRestockMutation = useBatchRestock()

  const handleSubmit = async (data: BatchRestockRequest) => {
    await batchRestockMutation.mutateAsync(data)
  }

  return {
    isOpen,
    onOpen,
    onOpenChange,
    handleSubmit,
    isSubmitting: batchRestockMutation.isPending,
  }
}
