import type {
  Product,
  ProductListResponse,
  ProductQueryParams,
  CreateProductRequest,
  UpdateProductRequest,
  BulkValidationResponse,
  BulkImportResult,
} from "@/lib/shared/types";

import apiClient from "@/lib/client/api-client";
import { API_ROUTES } from "@/lib/shared/constants/routes";

export const productService = {
  getAll: async (params?: ProductQueryParams): Promise<ProductListResponse> => {
    const response = await apiClient.get(API_ROUTES.PRODUCTS.BASE, { params });
    return response.data;
  },

  getById: async (id: string): Promise<Product> => {
    const response = await apiClient.get(API_ROUTES.PRODUCTS.BY_ID(id));
    return response.data;
  },

  create: async (data: CreateProductRequest): Promise<Product> => {
    const response = await apiClient.post(API_ROUTES.PRODUCTS.BASE, data);
    return response.data;
  },

  update: async (id: string, data: UpdateProductRequest): Promise<Product> => {
    const response = await apiClient.patch(API_ROUTES.PRODUCTS.BY_ID(id), data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.PRODUCTS.BY_ID(id));
  },

  exportRecipes: async (): Promise<Record<string, unknown>[]> => {
    const response = await apiClient.get(API_ROUTES.PRODUCTS.RECIPE_EXPORT);
    return response.data;
  },

  bulkRecipeValidate: async (
    rows: Record<string, unknown>[],
  ): Promise<BulkValidationResponse> => {
    const response = await apiClient.post(
      API_ROUTES.PRODUCTS.BULK_RECIPE_VALIDATE,
      { rows },
    );
    return response.data;
  },

  bulkRecipeImport: async (
    rows: Record<string, unknown>[],
  ): Promise<BulkImportResult> => {
    const response = await apiClient.post(API_ROUTES.PRODUCTS.BULK_RECIPE, {
      rows,
    });
    return response.data;
  },
};
