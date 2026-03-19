import type { SalesReportParams } from "@/lib/client/services/report.service";

import { useQuery } from "@tanstack/react-query";

import { reportService } from "@/lib/client/services/report.service";

export const REPORT_QUERY_KEYS = {
  all: ["reports"] as const,
  sales: (params: SalesReportParams) =>
    [...REPORT_QUERY_KEYS.all, "sales", params] as const,
  products: (params: SalesReportParams) =>
    [...REPORT_QUERY_KEYS.all, "products", params] as const,
  financial: (params: SalesReportParams) =>
    [...REPORT_QUERY_KEYS.all, "financial", params] as const,
};

export function useSalesReport(params: SalesReportParams, enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.sales(params),
    queryFn: () => reportService.getSalesReport(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProductReport(params: SalesReportParams, enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.products(params),
    queryFn: () => reportService.getProductReport(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useFinancialReport(params: SalesReportParams, enabled = true) {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.financial(params),
    queryFn: () => reportService.getFinancialReport(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}
