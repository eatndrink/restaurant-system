import type {
  AnalyticsGranularity,
  AnalyticsPeriod,
} from "@/lib/shared/types/analytics.types";

import {
  getBusinessDayRange,
  getDateStrInTimezone,
} from "@/lib/server/utils/timezone";

// ── Date range resolution ──────────────────────────────────────────

export function resolveDateRange(
  period: AnalyticsPeriod,
  timezone: string,
  startDate?: string,
  endDate?: string,
): {
  start: Date;
  end: Date;
  periodLabel: AnalyticsPeriod;
  startStr: string;
  endStr: string;
} {
  const now = new Date();
  const todayStr = getDateStrInTimezone(now, timezone);
  const [year, month, day] = todayStr.split("-").map(Number);

  let startStr: string;
  let endStr: string;

  switch (period) {
    case "today": {
      startStr = todayStr;
      endStr = todayStr;
      break;
    }
    case "this_week": {
      const todayDate = new Date(year, month - 1, day);
      const dayOfWeek = todayDate.getDay();
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const monday = new Date(year, month - 1, day + mondayOffset);
      startStr = formatDateStr(monday);
      endStr = todayStr;
      break;
    }
    case "this_month": {
      startStr = `${year}-${String(month).padStart(2, "0")}-01`;
      endStr = todayStr;
      break;
    }
    case "this_year": {
      startStr = `${year}-01-01`;
      endStr = todayStr;
      break;
    }
    case "custom": {
      startStr = startDate!;
      endStr = endDate!;
      break;
    }
  }

  const { start } = getBusinessDayRange(startStr, timezone);
  const { end } = getBusinessDayRange(endStr, timezone);

  return { start, end, periodLabel: period, startStr, endStr };
}

// ── Granularity resolution ─────────────────────────────────────────

export function resolveGranularity(
  period: AnalyticsPeriod,
  granularity?: AnalyticsGranularity,
): AnalyticsGranularity {
  if (granularity) return granularity;
  switch (period) {
    case "today":
      return "daily";
    case "this_week":
      return "daily";
    case "this_month":
      return "daily";
    case "this_year":
      return "monthly";
    case "custom":
      return "daily";
  }
}

// ── Date string formatting ─────────────────────────────────────────

export function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ── SQL date truncation per granularity ────────────────────────────

export function getDateTruncSql(
  granularity: AnalyticsGranularity,
  timezone: string,
): string {
  const col = `(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE '${timezone}')`;
  switch (granularity) {
    case "daily":
      return `DATE(${col})`;
    case "weekly":
      return `DATE_TRUNC('week', ${col})::date`;
    case "monthly":
      return `DATE_TRUNC('month', ${col})::date`;
    case "yearly":
      return `DATE_TRUNC('year', ${col})::date`;
  }
}
