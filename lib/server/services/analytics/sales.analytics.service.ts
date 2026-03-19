import type { TokenTenantSettings } from "@/lib/shared/types";
import type {
  SalesAnalyticsResponse,
  SalesKPIs,
  RevenueTrendPoint,
  OrderTypeBreakdown,
  PaymentMethodBreakdown,
  PeakHourData,
  AnalyticsDateRange,
  AnalyticsGranularity,
} from "@/lib/shared/types/analytics.types";
import type { AnalyticsQueryInput } from "@/lib/server/validations/analytics.schema";

import {
  resolveDateRange,
  resolveGranularity,
  getDateTruncSql,
  formatDateStr,
} from "./analytics.utils";

import { prisma } from "@/lib/server/prisma";

// ── Sales analytics orchestrator ──────────────────────────────────────

export async function getSalesAnalytics(
  tenantId: string,
  query: AnalyticsQueryInput,
  tenantSettings?: TokenTenantSettings | null,
): Promise<SalesAnalyticsResponse> {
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

  const [orderAggregates, ordersByType, paymentRows, revenueTrend, peakHours] =
    await Promise.all([
      getOrderAggregates(baseWhere),
      getOrdersByType(baseWhere),
      getPaymentBreakdown(baseWhere),
      getRevenueTrend(tenantId, start, end, granularity, timezone),
      getPeakHours(tenantId, start, end, timezone),
    ]);

  const kpis = buildSalesKPIs(orderAggregates, paymentRows);

  const period: AnalyticsDateRange = {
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
}

// ── Query helpers ──────────────────────────────────────────────────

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
  granularity: AnalyticsGranularity,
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
