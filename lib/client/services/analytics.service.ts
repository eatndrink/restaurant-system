import type {
  SalesAnalyticsResponse,
  ProductAnalyticsResponse,
  FinancialAnalyticsResponse,
  AnalyticsPeriod,
} from "@/lib/shared/types";

import apiClient from "@/lib/client/api-client";
import { API_ROUTES } from "@/lib/shared/constants/routes";

export interface AnalyticsParams {
  period: AnalyticsPeriod;
  startDate?: string;
  endDate?: string;
  granularity?: string;
  tenantId?: string;
}

export const analyticsService = {
  async getSalesAnalytics(
    params: AnalyticsParams,
  ): Promise<SalesAnalyticsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("period", params.period);
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.granularity) searchParams.set("granularity", params.granularity);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.ANALYTICS.SALES}?${searchParams.toString()}`,
    );
    return response.data;
  },

  async getProductAnalytics(
    params: AnalyticsParams,
  ): Promise<ProductAnalyticsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("period", params.period);
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.granularity) searchParams.set("granularity", params.granularity);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.ANALYTICS.PRODUCTS}?${searchParams.toString()}`,
    );
    return response.data;
  },

  async getFinancialAnalytics(
    params: AnalyticsParams,
  ): Promise<FinancialAnalyticsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("period", params.period);
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.granularity) searchParams.set("granularity", params.granularity);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.ANALYTICS.FINANCIAL}?${searchParams.toString()}`,
    );
    return response.data;
  },
};
