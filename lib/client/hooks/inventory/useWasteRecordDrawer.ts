import type { BatchAdjustRequest } from '@/lib/shared/types'

import { useDisclosure } from '@heroui/use-disclosure'

import { useBatchWaste } from '@/lib/client/queries/ingredient.query'

export function useWasteRecordDrawer() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const batchWasteMutation = useBatchWaste()

  const handleSubmit = async (data: BatchAdjustRequest) => {
    await batchWasteMutation.mutateAsync(data)
  }

  return {
    isOpen,
    onOpen,
    onOpenChange,
    handleSubmit,
    isSubmitting: batchWasteMutation.isPending,
  }
}
