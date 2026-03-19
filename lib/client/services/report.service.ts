import type { OperationalReportResponse } from "@/lib/shared/types";

import apiClient from "@/lib/client/api-client";
import { API_ROUTES } from "@/lib/shared/constants/routes";

export interface ReportParams {
  startDate: string;
  endDate: string;
  tenantId?: string;
}

export const reportService = {
  async getOperationalReport(
    params: ReportParams,
  ): Promise<OperationalReportResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set("startDate", params.startDate);
    searchParams.set("endDate", params.endDate);
    if (params.tenantId) searchParams.set("tenantId", params.tenantId);

    const response = await apiClient.get(
      `${API_ROUTES.REPORTS.DAILY}?${searchParams.toString()}`,
    );
    return response.data;
  },
};
