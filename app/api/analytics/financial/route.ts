import { NextRequest, NextResponse } from "next/server";

import { withPermission } from "@/lib/server/middleware/auth.middleware";
import { analyticsController } from "@/lib/server/controllers/analytics.controller";
import { analyticsQuerySchema } from "@/lib/server/validations/analytics.schema";
import {
  createApiError,
  parseQueryParams,
  validateRequest,
} from "@/lib/server/utils/api.utils";

export const GET = withPermission(
  "reports.read",
  async (request: NextRequest, context) => {
    const params = parseQueryParams(request);
    const validation = validateRequest(analyticsQuerySchema, params);

    if (!validation.success) {
      return NextResponse.json(
        createApiError("Invalid query parameters", validation.errors),
        { status: 400 },
      );
    }

    return analyticsController.getFinancialAnalytics(validation.data!, context);
  },
);
