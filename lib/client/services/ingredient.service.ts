import type {
  Ingredient,
  IngredientListResponse,
  IngredientQueryParams,
  CreateIngredientRequest,
  UpdateIngredientRequest,
  RestockIngredientRequest,
  AdjustStockRequest,
  BatchRestockRequest,
  BatchRestockResponse,
  BatchAdjustRequest,
  BatchAdjustResponse,
  BulkValidationResponse,
  BulkImportResult,
} from "@/lib/shared/types";

import apiClient from "@/lib/client/api-client";
import { API_ROUTES } from "@/lib/shared/constants/routes";

export const ingredientService = {
  getAll: async (
    params?: IngredientQueryParams,
  ): Promise<IngredientListResponse> => {
    const response = await apiClient.get(API_ROUTES.INGREDIENTS.BASE, {
      params,
    });
    return response.data;
  },

  getById: async (id: string): Promise<Ingredient> => {
    const response = await apiClient.get(API_ROUTES.INGREDIENTS.BY_ID(id));
    return response.data;
  },

  create: async (data: CreateIngredientRequest): Promise<Ingredient> => {
    const response = await apiClient.post(API_ROUTES.INGREDIENTS.BASE, data);
    return response.data;
  },

  update: async (
    id: string,
    data: UpdateIngredientRequest,
  ): Promise<Ingredient> => {
    const response = await apiClient.patch(
      API_ROUTES.INGREDIENTS.BY_ID(id),
      data,
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.INGREDIENTS.BY_ID(id));
  },

  restock: async (
    id: string,
    data: RestockIngredientRequest,
  ): Promise<Ingredient> => {
    const response = await apiClient.post(
      API_ROUTES.INGREDIENTS.RESTOCK(id),
      data,
    );
    return response.data;
  },

  adjustStock: async (
    id: string,
    data: AdjustStockRequest,
  ): Promise<Ingredient> => {
    const response = await apiClient.post(
      API_ROUTES.INGREDIENTS.ADJUST(id),
      data,
    );
    return response.data;
  },

  batchRestock: async (
    data: BatchRestockRequest,
  ): Promise<BatchRestockResponse> => {
    const response = await apiClient.post(
      API_ROUTES.INGREDIENTS.BATCH_RESTOCK,
      data,
    );
    return response.data;
  },

  batchAdjust: async (
    data: BatchAdjustRequest,
  ): Promise<BatchAdjustResponse> => {
    const response = await apiClient.post(
      API_ROUTES.INGREDIENTS.BATCH_ADJUST,
      data,
    );
    return response.data;
  },

  batchWaste: async (
    data: BatchAdjustRequest,
  ): Promise<BatchAdjustResponse> => {
    const response = await apiClient.post(
      API_ROUTES.INGREDIENTS.BATCH_WASTE,
      data,
    );
    return response.data;
  },

  exportAll: async (): Promise<Ingredient[]> => {
    const response = await apiClient.get(API_ROUTES.INGREDIENTS.EXPORT);
    return response.data;
  },

  bulkValidate: async (
    rows: Record<string, unknown>[],
  ): Promise<BulkValidationResponse> => {
    const response = await apiClient.post(
      API_ROUTES.INGREDIENTS.BULK_VALIDATE,
      { rows },
    );
    return response.data;
  },

  bulkImport: async (
    rows: Record<string, unknown>[],
  ): Promise<BulkImportResult> => {
    const response = await apiClient.post(API_ROUTES.INGREDIENTS.BULK_IMPORT, {
      rows,
    });
    return response.data;
  },
};
