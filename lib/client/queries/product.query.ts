import type {
  ProductQueryParams,
  CreateProductRequest,
  UpdateProductRequest,
} from "@/lib/shared/types";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { productService } from "@/lib/client/services/product.service";
import {
  handleApiError,
  handleApiSuccess,
} from "@/lib/client/utils/error-handler";

export const PRODUCT_QUERY_KEYS = {
  all: ["products"] as const,
  lists: () => [...PRODUCT_QUERY_KEYS.all, "list"] as const,
  list: (params?: ProductQueryParams) =>
    [...PRODUCT_QUERY_KEYS.lists(), params] as const,
  details: () => [...PRODUCT_QUERY_KEYS.all, "detail"] as const,
  detail: (id: string) => [...PRODUCT_QUERY_KEYS.details(), id] as const,
};

export function useProducts(params?: ProductQueryParams) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.list(params),
    queryFn: () => productService.getAll(params),
    staleTime: 60000,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.detail(id),
    queryFn: () => productService.getById(id),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductRequest) => productService.create(data),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.lists() });
      handleApiSuccess(
        product,
        `${product.name} has been created`,
        "Product Created",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Create Product");
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductRequest }) =>
      productService.update(id, data),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.detail(product.id),
      });
      handleApiSuccess(
        product,
        `${product.name} has been updated`,
        "Product Updated",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Update Product");
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => productService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.lists() });
      handleApiSuccess(null, "Product has been deleted", "Product Deleted");
    },
    onError: (error) => {
      handleApiError(error, "Failed to Delete Product");
    },
  });
}

export function useBulkRecipeValidate() {
  return useMutation({
    mutationFn: (rows: Record<string, unknown>[]) =>
      productService.bulkRecipeValidate(rows),
    onError: (error) => {
      handleApiError(error, "Recipe Validation Failed");
    },
  });
}

export function useBulkRecipeImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rows: Record<string, unknown>[]) =>
      productService.bulkRecipeImport(rows),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.lists() });
      handleApiSuccess(
        result,
        `${result.created} added, ${result.updated} updated`,
        "Recipe Import Complete",
      );
    },
    onError: (error) => {
      handleApiError(error, "Recipe Import Failed");
    },
  });
}
