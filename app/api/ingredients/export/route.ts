import { NextRequest } from "next/server";

import { withPermission } from "@/lib/server/middleware/auth.middleware";
import { ingredientController } from "@/lib/server/controllers/ingredient.controller";

export const GET = withPermission(
  "ingredients.read",
  async (_request: NextRequest, context) => {
    return ingredientController.exportAll(context);
  },
);
