import type {
  SalesReportResponse,
  ProductReportResponse,
  FinancialReportResponse,
  ReportPeriod,
} from "@/lib/shared/types";

import apiClient from "@/lib/client/api-client";
import { API_ROUTES } from "@/lib/shared/constants/routes";

export interface SalesReportParams {
  period: ReportPeriod;
  startDate?: string;
  endDate?: string;
  granularity?: string;
  tenantId?: string;
}

export const reportService = {
  async getSalesReport(
    params: SalesReportParams,
  ): Promise<SalesReportResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("period", params.period);
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.granularity) searchParams.set("granularity", params.granularity);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.REPORTS.SALES}?${searchParams.toString()}`,
    );
    return response.data;
  },

  async getProductReport(
    params: SalesReportParams,
  ): Promise<ProductReportResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("period", params.period);
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.granularity) searchParams.set("granularity", params.granularity);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.REPORTS.PRODUCTS}?${searchParams.toString()}`,
    );
    return response.data;
  },

  async getFinancialReport(
    params: SalesReportParams,
  ): Promise<FinancialReportResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("period", params.period);
    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.granularity) searchParams.set("granularity", params.granularity);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.REPORTS.FINANCIAL}?${searchParams.toString()}`,
    );
    return response.data;
  },
};
