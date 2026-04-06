import type {
  IngredientQueryParams,
  CreateIngredientRequest,
  UpdateIngredientRequest,
  RestockIngredientRequest,
  AdjustStockRequest,
  BatchRestockRequest,
  BatchAdjustRequest,
} from "@/lib/shared/types";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ingredientService } from "@/lib/client/services/ingredient.service";
import { INVENTORY_LOG_QUERY_KEYS } from "@/lib/client/queries/inventory-log.query";
import {
  handleApiError,
  handleApiSuccess,
} from "@/lib/client/utils/error-handler";

export const INGREDIENT_QUERY_KEYS = {
  all: ["ingredients"] as const,
  lists: () => [...INGREDIENT_QUERY_KEYS.all, "list"] as const,
  list: (params?: IngredientQueryParams) =>
    [...INGREDIENT_QUERY_KEYS.lists(), params] as const,
  details: () => [...INGREDIENT_QUERY_KEYS.all, "detail"] as const,
  detail: (id: string) => [...INGREDIENT_QUERY_KEYS.details(), id] as const,
};

export function useIngredients(params?: IngredientQueryParams, enabled = true) {
  return useQuery({
    queryKey: INGREDIENT_QUERY_KEYS.list(params),
    queryFn: () => ingredientService.getAll(params),
    enabled,
  });
}

export function useIngredient(id: string) {
  return useQuery({
    queryKey: INGREDIENT_QUERY_KEYS.detail(id),
    queryFn: () => ingredientService.getById(id),
    enabled: !!id,
  });
}

export function useCreateIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateIngredientRequest) =>
      ingredientService.create(data),
    onSuccess: (ingredient) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      handleApiSuccess(
        ingredient,
        `${ingredient.name} has been created`,
        "Ingredient Created",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Create Ingredient");
    },
  });
}

export function useUpdateIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateIngredientRequest }) =>
      ingredientService.update(id, data),
    onSuccess: (ingredient) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.detail(ingredient.id),
      });
      handleApiSuccess(
        ingredient,
        `${ingredient.name} has been updated`,
        "Ingredient Updated",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Update Ingredient");
    },
  });
}

export function useDeleteIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ingredientService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      handleApiSuccess(
        null,
        "Ingredient has been deleted",
        "Ingredient Deleted",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Delete Ingredient");
    },
  });
}

export function useRestockIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: RestockIngredientRequest;
    }) => ingredientService.restock(id, data),
    onSuccess: (ingredient) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.detail(ingredient.id),
      });
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all });
      handleApiSuccess(
        ingredient,
        `${ingredient.name} stock updated`,
        "Restocked",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Restock Ingredient");
    },
  });
}

export function useAdjustIngredientStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AdjustStockRequest }) =>
      ingredientService.adjustStock(id, data),
    onSuccess: (ingredient) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.detail(ingredient.id),
      });
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all });
      handleApiSuccess(
        ingredient,
        `${ingredient.name} stock adjusted`,
        "Stock Adjusted",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Adjust Stock");
    },
  });
}

export function useBatchRestock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BatchRestockRequest) =>
      ingredientService.batchRestock(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all });
      handleApiSuccess(
        result,
        `${result.restockedCount} ingredient(s) restocked`,
        "Stock Intake Complete",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Process Stock Intake");
    },
  });
}

export function useBatchAdjust() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BatchAdjustRequest) =>
      ingredientService.batchAdjust(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all });
      handleApiSuccess(
        result,
        `${result.adjustedCount} ingredient(s) adjusted`,
        "Stock Adjusted",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Adjust Stock");
    },
  });
}

export function useBatchWaste() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BatchAdjustRequest) =>
      ingredientService.batchWaste(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      queryClient.invalidateQueries({ queryKey: INVENTORY_LOG_QUERY_KEYS.all });
      handleApiSuccess(
        result,
        `${result.adjustedCount} item(s) recorded as waste`,
        "Waste Recorded",
      );
    },
    onError: (error) => {
      handleApiError(error, "Failed to Record Waste");
    },
  });
}

export function useBulkIngredientValidate() {
  return useMutation({
    mutationFn: (rows: Record<string, unknown>[]) =>
      ingredientService.bulkValidate(rows),
    onError: (error) => {
      handleApiError(error, "Validation Failed");
    },
  });
}

export function useBulkIngredientImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rows: Record<string, unknown>[]) =>
      ingredientService.bulkImport(rows),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: INGREDIENT_QUERY_KEYS.lists(),
      });
      handleApiSuccess(
        result,
        `${result.created} created, ${result.updated} updated`,
        "Bulk Import Complete",
      );
    },
    onError: (error) => {
      handleApiError(error, "Bulk Import Failed");
    },
  });
}
