import type { AuthContext } from "@/lib/server/middleware/auth.middleware";
import type {
  CreateIngredientInput,
  UpdateIngredientInput,
  RestockIngredientInput,
  AdjustStockInput,
  IngredientQueryInput,
  BatchRestockInput,
  BatchAdjustInput,
  BulkIngredientValidateInput,
  BulkIngredientImportInput,
} from "@/lib/server/validations/ingredient.schema";

import { NextResponse } from "next/server";

import { ingredientService } from "@/lib/server/services/ingredient.service";
import {
  createApiResponse,
  createApiError,
  getErrorStatusCode,
} from "@/lib/server/utils/api.utils";

export const ingredientController = {
  getAll: async (params: IngredientQueryInput, context: AuthContext) => {
    try {
      const result = await ingredientService.getAll(
        params,
        context.user.tenantId!,
      );
      return NextResponse.json(createApiResponse(result));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  getById: async (id: string, context: AuthContext) => {
    try {
      const ingredient = await ingredientService.getById(
        id,
        context.user.tenantId!,
      );

      if (!ingredient) {
        return NextResponse.json(createApiError("Ingredient not found"), {
          status: 404,
        });
      }

      return NextResponse.json(createApiResponse(ingredient));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  create: async (data: CreateIngredientInput, context: AuthContext) => {
    try {
      const ingredient = await ingredientService.create(
        data,
        context.user.tenantId!,
      );
      return NextResponse.json(
        createApiResponse(ingredient, "Ingredient created"),
      );
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  update: async (
    id: string,
    data: UpdateIngredientInput,
    context: AuthContext,
  ) => {
    try {
      const ingredient = await ingredientService.update(
        id,
        data,
        context.user.tenantId!,
      );
      return NextResponse.json(
        createApiResponse(ingredient, "Ingredient updated"),
      );
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  delete: async (id: string, context: AuthContext) => {
    try {
      await ingredientService.delete(id, context.user.tenantId!);
      return NextResponse.json(createApiResponse(null, "Ingredient deleted"));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  restock: async (
    id: string,
    data: RestockIngredientInput,
    context: AuthContext,
  ) => {
    try {
      const ingredient = await ingredientService.restock(
        id,
        data,
        context.user.id,
        context.user.tenantId!,
        context.openSession!.id,
      );
      return NextResponse.json(createApiResponse(ingredient, "Stock updated"));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  adjustStock: async (
    id: string,
    data: AdjustStockInput,
    context: AuthContext,
  ) => {
    try {
      const ingredient = await ingredientService.adjustStock(
        id,
        data,
        context.user.id,
        context.user.tenantId!,
        context.openSession!.id,
      );
      return NextResponse.json(createApiResponse(ingredient, "Stock adjusted"));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  batchRestock: async (data: BatchRestockInput, context: AuthContext) => {
    try {
      const result = await ingredientService.batchRestock(
        data,
        context.user.id,
        context.user.tenantId!,
        context.openSession!.id,
      );
      return NextResponse.json(
        createApiResponse(
          result,
          `${result.restockedCount} ingredient(s) restocked`,
        ),
      );
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  batchAdjust: async (data: BatchAdjustInput, context: AuthContext) => {
    try {
      const result = await ingredientService.batchAdjust(
        data,
        context.user.id,
        context.user.tenantId!,
        context.openSession!.id,
      );
      return NextResponse.json(
        createApiResponse(
          result,
          `${result.adjustedCount} ingredient(s) adjusted`,
        ),
      );
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  exportAll: async (context: AuthContext) => {
    try {
      const ingredients = await ingredientService.exportAll(
        context.user.tenantId!,
      );
      return NextResponse.json(createApiResponse(ingredients));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  bulkValidate: async (
    data: BulkIngredientValidateInput,
    context: AuthContext,
  ) => {
    try {
      const result = await ingredientService.bulkValidate(
        data.rows,
        context.user.tenantId!,
      );
      return NextResponse.json(createApiResponse(result));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  bulkImport: async (data: BulkIngredientImportInput, context: AuthContext) => {
    try {
      const result = await ingredientService.bulkImport(
        data.rows,
        context.user.tenantId!,
      );
      return NextResponse.json(
        createApiResponse(result, `Imported ${result.total} ingredient(s)`),
      );
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },
};
