import type {
  CategoryQueryParams,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/lib/shared/types'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { categoryService } from '@/lib/client/services/category.service'
import { handleApiError, handleApiSuccess } from '@/lib/client/utils/error-handler'

export const CATEGORY_QUERY_KEYS = {
  all: ['categories'] as const,
  lists: () => [...CATEGORY_QUERY_KEYS.all, 'list'] as const,
  list: (params?: CategoryQueryParams) => [...CATEGORY_QUERY_KEYS.lists(), params] as const,
  details: () => [...CATEGORY_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...CATEGORY_QUERY_KEYS.details(), id] as const,
}

export function useCategories(params?: CategoryQueryParams) {
  return useQuery({
    queryKey: CATEGORY_QUERY_KEYS.list(params),
    queryFn: () => categoryService.getAll(params),
  })
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: CATEGORY_QUERY_KEYS.detail(id),
    queryFn: () => categoryService.getById(id),
    enabled: !!id,
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryService.create(data),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEYS.lists() })
      handleApiSuccess(category, `${category.name} has been created`, 'Category Created')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Create Category')
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) =>
      categoryService.update(id, data),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEYS.lists() })
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEYS.detail(category.id) })
      handleApiSuccess(category, `${category.name} has been updated`, 'Category Updated')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Update Category')
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => categoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORY_QUERY_KEYS.lists() })
      handleApiSuccess(null, 'Category has been deleted', 'Category Deleted')
    },
    onError: (error) => {
      handleApiError(error, 'Failed to Delete Category')
    },
  })
}
