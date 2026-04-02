import { NextRequest } from "next/server";

import { withPermission } from "@/lib/server/middleware/auth.middleware";
import { productController } from "@/lib/server/controllers/product.controller";

export const GET = withPermission(
  "products.read",
  async (_request: NextRequest, context) => {
    return productController.exportRecipes(context);
  },
);
