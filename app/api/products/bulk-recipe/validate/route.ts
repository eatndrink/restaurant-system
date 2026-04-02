import { NextRequest, NextResponse } from "next/server";

import { withPermission } from "@/lib/server/middleware/auth.middleware";
import { productController } from "@/lib/server/controllers/product.controller";
import { bulkRecipeValidateSchema } from "@/lib/server/validations/product.schema";
import { validateRequest, createApiError } from "@/lib/server/utils/api.utils";

export const POST = withPermission(
  "products.update",
  async (request: NextRequest, context) => {
    const json = await request.json();
    const bodyValidation = validateRequest(bulkRecipeValidateSchema, json);

    if (!bodyValidation.success) {
      return NextResponse.json(
        createApiError(
          "Invalid bulk recipe validation data",
          bodyValidation.errors,
        ),
        { status: 400 },
      );
    }

    return productController.bulkRecipeValidate(bodyValidation.data!, context);
  },
);
