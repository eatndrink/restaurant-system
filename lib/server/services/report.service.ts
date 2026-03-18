import type { TokenTenantSettings } from "@/lib/shared/types";
import type {
  SalesReportResponse,
  SalesKPIs,
  RevenueTrendPoint,
  OrderTypeBreakdown,
  PaymentMethodBreakdown,
  PeakHourData,
  ReportDateRange,
  ReportGranularity,
  ReportPeriod,
} from "@/lib/shared/types/report.types";
import type { ReportQueryInput } from "@/lib/server/validations/report.schema";

import { prisma } from "@/lib/server/prisma";
import {
  getBusinessDayRange,
  getDateStrInTimezone,
} from "@/lib/server/utils/timezone";

// ── Date range resolution ──────────────────────────────────────────

function resolveDateRange(
  period: ReportPeriod,
  timezone: string,
  startDate?: string,
  endDate?: string,
): {
  start: Date;
  end: Date;
  periodLabel: ReportPeriod;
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

function resolveGranularity(
  period: ReportPeriod,
  granularity?: ReportGranularity,
): ReportGranularity {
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

function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ── SQL date truncation per granularity ────────────────────────────

function getDateTruncSql(
  granularity: ReportGranularity,
  timezone: string,
): string {
  const col = `("createdAt" AT TIME ZONE '${timezone}')`;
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

// ── Report service ─────────────────────────────────────────────────

export const reportService = {
  async getSalesReport(
    tenantId: string,
    query: ReportQueryInput,
    tenantSettings?: TokenTenantSettings | null,
  ): Promise<SalesReportResponse> {
    const timezone = tenantSettings?.timezone || "Asia/Karachi";
    const { start, end, periodLabel, startStr, endStr } = resolveDateRange(
      query.period,
      timezone,
      query.startDate,
      query.endDate,
    );
    const granularity = resolveGranularity(query.period, query.granularity);

    const baseWhere = {
      tenantId,
      createdAt: { gte: start, lte: end },
      status: { not: "CANCELLED" as const },
    };

    const [
      orderAggregates,
      ordersByType,
      paymentRows,
      revenueTrend,
      peakHours,
    ] = await Promise.all([
      getOrderAggregates(baseWhere),
      getOrdersByType(baseWhere),
      getPaymentBreakdown(baseWhere),
      getRevenueTrend(tenantId, start, end, granularity, timezone),
      getPeakHours(tenantId, start, end, timezone),
    ]);

    const kpis = buildSalesKPIs(orderAggregates, paymentRows);

    const period: ReportDateRange = {
      startDate: startStr,
      endDate: endStr,
      period: periodLabel,
      granularity,
    };

    return {
      period,
      kpis,
      revenueTrend,
      ordersByType,
      paymentBreakdown: paymentRows,
      peakHours,
    };
  },
};

// ── Internal query helpers ─────────────────────────────────────────

interface OrderAggregateResult {
  totalRevenue: number;
  totalOrders: number;
}

async function getOrderAggregates(
  where: Record<string, unknown>,
): Promise<OrderAggregateResult> {
  const result = await prisma.order.aggregate({
    where,
    _sum: { total: true },
    _count: { _all: true },
  });

  return {
    totalRevenue: result._sum.total ?? 0,
    totalOrders: result._count._all,
  };
}

async function getOrdersByType(
  where: Record<string, unknown>,
): Promise<OrderTypeBreakdown[]> {
  const rows = await prisma.order.groupBy({
    by: ["type"],
    where,
    _count: { _all: true },
    _sum: { total: true },
  });

  return rows.map((row) => ({
    type: row.type,
    count: row._count._all,
    revenue: row._sum.total ?? 0,
  }));
}

async function getPaymentBreakdown(
  where: Record<string, unknown>,
): Promise<PaymentMethodBreakdown[]> {
  const rows = await prisma.order.groupBy({
    by: ["paymentMethod"],
    where: { ...where, paymentStatus: "PAID", paymentMethod: { not: null } },
    _count: { _all: true },
    _sum: { total: true },
  });

  const total = rows.reduce((sum, r) => sum + (r._sum.total ?? 0), 0);

  return rows.map((row) => ({
    method: row.paymentMethod!,
    total: row._sum.total ?? 0,
    count: row._count._all,
    percentage:
      total > 0 ? Math.round(((row._sum.total ?? 0) / total) * 100) : 0,
  }));
}

async function getRevenueTrend(
  tenantId: string,
  start: Date,
  end: Date,
  granularity: ReportGranularity,
  timezone: string,
): Promise<RevenueTrendPoint[]> {
  const dateTrunc = getDateTruncSql(granularity, timezone);

  const rows = await prisma.$queryRawUnsafe<
    Array<{ period: string; revenue: number; orders: bigint }>
  >(
    `SELECT
       ${dateTrunc} as period,
       COALESCE(SUM(total), 0)::float as revenue,
       COUNT(*)::bigint as orders
     FROM orders
     WHERE "tenantId" = $1
       AND "createdAt" >= $2
       AND "createdAt" <= $3
       AND status != 'CANCELLED'
     GROUP BY period
     ORDER BY period ASC`,
    tenantId,
    start,
    end,
  );

  return rows.map((row) => ({
    date:
      typeof row.period === "string"
        ? row.period
        : formatDateStr(new Date(row.period)),
    revenue: Number(row.revenue),
    orders: Number(row.orders),
  }));
}

async function getPeakHours(
  tenantId: string,
  start: Date,
  end: Date,
  timezone: string,
): Promise<PeakHourData[]> {
  const rows = await prisma.$queryRawUnsafe<
    Array<{ hour: number; orders: bigint; revenue: number }>
  >(
    `SELECT
       EXTRACT(HOUR FROM "createdAt" AT TIME ZONE $4)::int as hour,
       COUNT(*)::bigint as orders,
       COALESCE(SUM(total), 0)::float as revenue
     FROM orders
     WHERE "tenantId" = $1
       AND "createdAt" >= $2
       AND "createdAt" <= $3
       AND status != 'CANCELLED'
     GROUP BY hour
     ORDER BY hour ASC`,
    tenantId,
    start,
    end,
    timezone,
  );

  return rows.map((row) => ({
    hour: row.hour,
    orders: Number(row.orders),
    revenue: Number(row.revenue),
  }));
}

// ── KPI builder ────────────────────────────────────────────────────

function buildSalesKPIs(
  aggregates: OrderAggregateResult,
  paymentBreakdown: PaymentMethodBreakdown[],
): SalesKPIs {
  const { totalRevenue, totalOrders } = aggregates;
  const averageOrderValue =
    totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0;

  const topPayment =
    paymentBreakdown.length > 0
      ? paymentBreakdown.reduce((max, curr) =>
          curr.total > max.total ? curr : max,
        )
      : null;

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue,
    topPaymentMethod: topPayment
      ? { method: topPayment.method, percentage: topPayment.percentage }
      : null,
  };
}
