import type { AuthContext } from "@/lib/server/middleware/auth.middleware";
import type { ReportQueryInput } from "@/lib/server/validations/report.schema";

import { NextResponse } from "next/server";

import { isAppError } from "@/lib/server/errors/app-error";
import {
  createApiResponse,
  createApiError,
  getErrorStatusCode,
} from "@/lib/server/utils/api.utils";
import { getOperationalReport } from "@/lib/server/services/reports/report.service";
import { tenantService } from "@/lib/server/services/tenant.service";

function handleControllerError(
  error: unknown,
  fallbackMessage: string,
  fallbackStatus: number,
) {
  if (isAppError(error)) {
    return NextResponse.json(createApiError(error), {
      status: getErrorStatusCode(error),
    });
  }

  const message =
    error instanceof Error
      ? `${fallbackMessage}: ${error.message}`
      : fallbackMessage;

  return NextResponse.json(createApiError(message), { status: fallbackStatus });
}

export const reportController = {
  async getOperationalReport(
    queryParams: ReportQueryInput,
    context: AuthContext,
  ) {
    try {
      const tenantId =
        context.tenantId ||
        (context.isSuperAdmin ? queryParams.tenantId : null);

      if (!tenantId) {
        return NextResponse.json(
          createApiError(
            "Tenant context required. Super admins must select an outlet.",
          ),
          { status: 400 },
        );
      }

      const tenantSettings = context.tenantId
        ? context.tenantSettings
        : await tenantService.getTenantSettings(tenantId);

      const result = await getOperationalReport(
        tenantId,
        queryParams,
        tenantSettings,
      );

      return NextResponse.json(
        createApiResponse(result, "Operational report retrieved successfully"),
      );
    } catch (error) {
      return handleControllerError(
        error,
        "Failed to retrieve operational report",
        500,
      );
    }
  },
};
