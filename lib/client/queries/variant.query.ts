import type {
  VariantQueryParams,
  CreateVariantRequest,
  UpdateVariantRequest,
} from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { variantService } from '@/lib/client/services/variant.service'
import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'

export const VARIANT_QUERY_KEYS = {
  all: ['variants'] as const,
  lists: () => [...VARIANT_QUERY_KEYS.all, 'list'] as const,
  list: (params?: VariantQueryParams) => [...VARIANT_QUERY_KEYS.lists(), params] as const,
  details: () => [...VARIANT_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...VARIANT_QUERY_KEYS.details(), id] as const,
}

export function useVariants(params?: VariantQueryParams) {
  return useQuery({
    queryKey: VARIANT_QUERY_KEYS.list(params),
    queryFn: () => variantService.getAll(params),
  })
}

export function useVariant(id: string) {
  return useQuery({
    queryKey: VARIANT_QUERY_KEYS.detail(id),
    queryFn: () => variantService.getById(id),
    enabled: !!id,
  })
}

export function useCreateVariant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateVariantRequest) => variantService.create(data),
    onSuccess: (variant) => {
      queryClient.invalidateQueries({ queryKey: VARIANT_QUERY_KEYS.lists() })
      handleApiSuccess(variant, `${variant.name} has been created`, 'Variant Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Variant')
    },
  })
}

export function useUpdateVariant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateVariantRequest }) =>
      variantService.update(id, data),
    onSuccess: (variant) => {
      queryClient.invalidateQueries({ queryKey: VARIANT_QUERY_KEYS.lists() })
      queryClient.invalidateQueries({ queryKey: VARIANT_QUERY_KEYS.detail(variant.id) })
      handleApiSuccess(variant, `${variant.name} has been updated`, 'Variant Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Variant')
    },
  })
}

export function useDeleteVariant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => variantService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VARIANT_QUERY_KEYS.lists() })
      handleApiSuccess(null, 'Variant has been deleted', 'Variant Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Variant')
    },
  })
}
