import { NextRequest, NextResponse } from "next/server";

import { withPermission } from "@/lib/server/middleware/auth.middleware";
import { ingredientController } from "@/lib/server/controllers/ingredient.controller";
import { bulkIngredientValidateSchema } from "@/lib/server/validations/ingredient.schema";
import { validateRequest, createApiError } from "@/lib/server/utils/api.utils";

export const POST = withPermission(
  "ingredients.create",
  async (request: NextRequest, context) => {
    const json = await request.json();
    const bodyValidation = validateRequest(bulkIngredientValidateSchema, json);

    if (!bodyValidation.success) {
      return NextResponse.json(
        createApiError("Invalid bulk validation data", bodyValidation.errors),
        { status: 400 },
      );
    }

    return ingredientController.bulkValidate(bodyValidation.data!, context);
  },
);
