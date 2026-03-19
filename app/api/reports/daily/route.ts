import { NextRequest, NextResponse } from "next/server";

import { withPermission } from "@/lib/server/middleware/auth.middleware";
import { reportController } from "@/lib/server/controllers/report.controller";
import { reportQuerySchema } from "@/lib/server/validations/report.schema";
import {
  createApiError,
  parseQueryParams,
  validateRequest,
} from "@/lib/server/utils/api.utils";

export const GET = withPermission(
  "reports.read",
  async (request: NextRequest, context) => {
    const params = parseQueryParams(request);
    const validation = validateRequest(reportQuerySchema, params);

    if (!validation.success) {
      return NextResponse.json(
        createApiError("Invalid query parameters", validation.errors),
        { status: 400 },
      );
    }

    return reportController.getOperationalReport(validation.data!, context);
  },
);
