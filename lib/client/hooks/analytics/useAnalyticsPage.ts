"use client";

import type { RangeValue } from "@react-types/shared";
import type { DateValue } from "@internationalized/date";
import type { AnalyticsPeriod } from "@/lib/shared/types";

import { useState, useEffect } from "react";

import { useAuthStore } from "@/lib/client/stores/auth.store";
import { useTenants } from "@/lib/client/queries/tenant.query";
import {
  useSalesAnalytics,
  useProductAnalytics,
  useFinancialAnalytics,
} from "@/lib/client/queries/analytics.query";
import { getPresetRange } from "@/components/admin/analytics/AnalyticsDateFilter";

function dateValueToString(dv: DateValue): string {
  return dv.toString();
}

export function useAnalyticsPage() {
  const { isSuperAdmin, currentTenant } = useAuthStore();
  const isSuper = isSuperAdmin();

  // Tenant selector state (super admins only)
  const [selectedTenantId, setSelectedTenantId] = useState<string>("");
  const tenantsQuery = useTenants({ isActive: true, limit: 100 }, isSuper);

  // Auto-select first tenant for super admin or use currentTenant
  useEffect(() => {
    if (isSuper && tenantsQuery.data?.tenants?.length && !selectedTenantId) {
      setSelectedTenantId(tenantsQuery.data.tenants[0].id);
    } else if (!isSuper && currentTenant?.id && !selectedTenantId) {
      setSelectedTenantId(currentTenant.id);
    }
  }, [isSuper, tenantsQuery.data, currentTenant, selectedTenantId]);

  const [activeTab, setActiveTab] = useState("sales");
  const [period, setPeriod] = useState<AnalyticsPeriod>("this_month");
  const [dateRange, setDateRange] = useState<RangeValue<DateValue>>(() =>
    getPresetRange("this_month"),
  );

  const startDate = dateValueToString(dateRange.start);
  const endDate = dateValueToString(dateRange.end);

  const resolvedTenantId = isSuper ? selectedTenantId : undefined;

  const queryParams = {
    period,
    startDate: period === "custom" ? startDate : undefined,
    endDate: period === "custom" ? endDate : undefined,
    ...(resolvedTenantId ? { tenantId: resolvedTenantId } : {}),
  };

  const tenantReady = isSuper ? !!selectedTenantId : true;

  const salesQuery = useSalesAnalytics(
    queryParams,
    activeTab === "sales" && tenantReady,
  );

  const productQuery = useProductAnalytics(
    queryParams,
    activeTab === "products" && tenantReady,
  );

  const financialQuery = useFinancialAnalytics(
    queryParams,
    activeTab === "financial" && tenantReady,
  );

  return {
    isSuper,
    selectedTenantId,
    setSelectedTenantId,
    tenantsQuery,
    activeTab,
    setActiveTab,
    period,
    setPeriod,
    dateRange,
    setDateRange,
    salesQuery,
    productQuery,
    financialQuery,
  };
}
