"use client";

import type { RangeValue } from "@react-types/shared";
import type { DateValue } from "@internationalized/date";

import { useState, useEffect, useMemo } from "react";
import { today, getLocalTimeZone, startOfMonth } from "@internationalized/date";

import { useAuthStore } from "@/lib/client/stores/auth.store";
import { useTenants } from "@/lib/client/queries/tenant.query";
import { useOperationalReport } from "@/lib/client/queries/report.query";

export type ReportDatePreset = "today" | "thisWeek" | "thisMonth" | "custom";

function dateValueToDateStr(date: DateValue): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

function getPresetRange(
  preset: Exclude<ReportDatePreset, "custom">,
): RangeValue<DateValue> {
  const tz = getLocalTimeZone();
  const now = today(tz);

  switch (preset) {
    case "today":
      return { start: now, end: now };
    case "thisWeek": {
      const dayOfWeek = now.toDate(tz).getDay();
      const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = now.subtract({ days: mondayOffset });
      return { start: monday, end: now };
    }
    case "thisMonth":
      return { start: startOfMonth(now), end: now };
  }
}

export function useReportsPage() {
  const { isSuperAdmin, currentTenant } = useAuthStore();
  const isSuper = isSuperAdmin();

  const [selectedTenantId, setSelectedTenantId] = useState<string>("");
  const tenantsQuery = useTenants({ isActive: true, limit: 100 }, isSuper);

  useEffect(() => {
    if (isSuper && tenantsQuery.data?.tenants?.length && !selectedTenantId) {
      setSelectedTenantId(tenantsQuery.data.tenants[0].id);
    } else if (!isSuper && currentTenant?.id && !selectedTenantId) {
      setSelectedTenantId(currentTenant.id);
    }
  }, [isSuper, tenantsQuery.data, currentTenant, selectedTenantId]);

  const [datePreset, setDatePreset] = useState<ReportDatePreset>("today");
  const [calendarRange, setCalendarRange] = useState<RangeValue<DateValue>>(
    getPresetRange("today"),
  );
  const [activeTab, setActiveTab] = useState("products");

  const resolvedTenantId = isSuper ? selectedTenantId : undefined;
  const tenantReady = isSuper ? !!selectedTenantId : true;

  const activeDateRange = useMemo(
    () => ({
      start: dateValueToDateStr(calendarRange.start),
      end: dateValueToDateStr(calendarRange.end),
    }),
    [calendarRange],
  );

  const queryParams = useMemo(
    () => ({
      startDate: activeDateRange.start,
      endDate: activeDateRange.end,
      ...(resolvedTenantId ? { tenantId: resolvedTenantId } : {}),
    }),
    [activeDateRange, resolvedTenantId],
  );

  const reportQuery = useOperationalReport(queryParams, tenantReady);

  const handlePresetChange = (preset: Exclude<ReportDatePreset, "custom">) => {
    setDatePreset(preset);
    setCalendarRange(getPresetRange(preset));
  };

  const handleCalendarChange = (range: RangeValue<DateValue>) => {
    setDatePreset("custom");
    setCalendarRange(range);
  };

  return {
    isSuper,
    selectedTenantId,
    setSelectedTenantId,
    tenantsQuery,
    datePreset,
    calendarRange,
    handlePresetChange,
    handleCalendarChange,
    activeTab,
    setActiveTab,
    reportQuery,
  };
}
