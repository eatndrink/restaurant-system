import type { ReportParams } from "@/lib/client/services/report.service";

import { useQuery } from "@tanstack/react-query";

import { reportService } from "@/lib/client/services/report.service";

export const REPORT_QUERY_KEYS = {
  all: ["reports"] as const,
  operational: (params: ReportParams) =>
    [...REPORT_QUERY_KEYS.all, "operational", params] as const,
};

export function useOperationalReport(params: ReportParams, enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.operational(params),
    queryFn: () => reportService.getOperationalReport(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}
