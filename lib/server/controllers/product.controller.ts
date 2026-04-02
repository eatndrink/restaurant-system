import type { AuthContext } from "@/lib/server/middleware/auth.middleware";
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQueryInput,
  BulkRecipeValidateInput,
  BulkRecipeImportInput,
} from "@/lib/server/validations/product.schema";

import { NextResponse } from "next/server";

import { productService } from "@/lib/server/services/product.service";
import {
  createApiResponse,
  createApiError,
  getErrorStatusCode,
} from "@/lib/server/utils/api.utils";

export const productController = {
  getAll: async (params: ProductQueryInput, context: AuthContext) => {
    try {
      const result = await productService.getAll(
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
      const product = await productService.getById(id, context.user.tenantId!);

      if (!product) {
        return NextResponse.json(createApiError("Product not found"), {
          status: 404,
        });
      }

      return NextResponse.json(createApiResponse(product));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  create: async (data: CreateProductInput, context: AuthContext) => {
    try {
      const product = await productService.create(
        data,
        context.user.tenantId!,
        context.userId,
      );
      return NextResponse.json(createApiResponse(product, "Product created"));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  update: async (
    id: string,
    data: UpdateProductInput,
    context: AuthContext,
  ) => {
    try {
      const product = await productService.update(
        id,
        data,
        context.user.tenantId!,
        context.userId,
      );
      return NextResponse.json(createApiResponse(product, "Product updated"));
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.startsWith("CONFLICT:")) {
        return NextResponse.json(
          createApiError(message.replace("CONFLICT: ", "")),
          { status: 409 },
        );
      }
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  delete: async (id: string, context: AuthContext) => {
    try {
      await productService.delete(id, context.user.tenantId!);
      return NextResponse.json(createApiResponse(null, "Product deleted"));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  exportRecipes: async (context: AuthContext) => {
    try {
      const rows = await productService.exportRecipes(context.user.tenantId!);
      return NextResponse.json(createApiResponse(rows));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },

  bulkRecipeValidate: async (
    data: BulkRecipeValidateInput,
    context: AuthContext,
  ) => {
    try {
      const result = await productService.bulkRecipeValidate(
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

  bulkRecipeImport: async (
    data: BulkRecipeImportInput,
    context: AuthContext,
  ) => {
    try {
      const result = await productService.bulkRecipeImport(
        data.rows,
        context.user.tenantId!,
      );
      return NextResponse.json(createApiResponse(result, "Recipes imported"));
    } catch (error) {
      return NextResponse.json(createApiError(error), {
        status: getErrorStatusCode(error),
      });
    }
  },
};
