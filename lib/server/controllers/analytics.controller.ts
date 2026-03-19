import type { AuthContext } from "@/lib/server/middleware/auth.middleware";
import type { AnalyticsQueryInput } from "@/lib/server/validations/analytics.schema";

import { NextResponse } from "next/server";

import { isAppError } from "@/lib/server/errors/app-error";
import {
  createApiResponse,
  createApiError,
  getErrorStatusCode,
} from "@/lib/server/utils/api.utils";
import { analyticsService } from "@/lib/server/services/analytics";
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

export const analyticsController = {
  async getSalesAnalytics(
    queryParams: AnalyticsQueryInput,
    context: AuthContext,
  ) {
    try {
      // Resolve tenantId: use context for regular users, query param for super admins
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

      // For super admins viewing another tenant, fetch that tenant's settings
      const tenantSettings = context.tenantId
        ? context.tenantSettings
        : await tenantService.getTenantSettings(tenantId);

      const result = await analyticsService.getSalesAnalytics(
        tenantId,
        queryParams,
        tenantSettings,
      );

      return NextResponse.json(
        createApiResponse(result, "Sales analytics retrieved successfully"),
      );
    } catch (error) {
      return handleControllerError(
        error,
        "Failed to retrieve sales analytics",
        500,
      );
    }
  },

  async getProductAnalytics(
    queryParams: AnalyticsQueryInput,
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

      const result = await analyticsService.getProductAnalytics(
        tenantId,
        queryParams,
        tenantSettings,
      );

      return NextResponse.json(
        createApiResponse(result, "Product analytics retrieved successfully"),
      );
    } catch (error) {
      return handleControllerError(
        error,
        "Failed to retrieve product analytics",
        500,
      );
    }
  },

  async getFinancialAnalytics(
    queryParams: AnalyticsQueryInput,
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

      const result = await analyticsService.getFinancialAnalytics(
        tenantId,
        queryParams,
        tenantSettings,
      );

      return NextResponse.json(
        createApiResponse(result, "Financial analytics retrieved successfully"),
      );
    } catch (error) {
      return handleControllerError(
        error,
        "Failed to retrieve financial analytics",
        500,
      );
    }
  },
};
