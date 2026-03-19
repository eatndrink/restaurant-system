import type { AnalyticsParams } from "@/lib/client/services/analytics.service";

import { useQuery } from "@tanstack/react-query";

import { analyticsService } from "@/lib/client/services/analytics.service";

export const ANALYTICS_QUERY_KEYS = {
  all: ["analytics"] as const,
  sales: (params: AnalyticsParams) =>
    [...ANALYTICS_QUERY_KEYS.all, "sales", params] as const,
  products: (params: AnalyticsParams) =>
    [...ANALYTICS_QUERY_KEYS.all, "products", params] as const,
  financial: (params: AnalyticsParams) =>
    [...ANALYTICS_QUERY_KEYS.all, "financial", params] as const,
};

export function useSalesAnalytics(params: AnalyticsParams, enabled = true) {
  return useQuery({
    queryKey: ANALYTICS_QUERY_KEYS.sales(params),
    queryFn: () => analyticsService.getSalesAnalytics(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProductAnalytics(params: AnalyticsParams, enabled = true) {
  return useQuery({
    queryKey: ANALYTICS_QUERY_KEYS.products(params),
    queryFn: () => analyticsService.getProductAnalytics(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useFinancialAnalytics(params: AnalyticsParams, enabled = true) {
  return useQuery({
    queryKey: ANALYTICS_QUERY_KEYS.financial(params),
    queryFn: () => analyticsService.getFinancialAnalytics(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}
