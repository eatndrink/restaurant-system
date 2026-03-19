import type { TokenTenantSettings } from "@/lib/shared/types";
import type {
  SalesReportResponse,
  SalesKPIs,
  RevenueTrendPoint,
  OrderTypeBreakdown,
  PaymentMethodBreakdown,
  PeakHourData,
  ProductReportResponse,
  ProductKPIs,
  TopSellerItem,
  BottomSellerItem,
  CategoryRevenue,
  ReportDateRange,
  ReportGranularity,
  ReportPeriod,
  FinancialReportResponse,
  PLSummary,
  PLComparison,
  PLTrendPoint,
  ExpenseCategoryBreakdown,
  DailyCashFlowEntry,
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

  async getProductReport(
    tenantId: string,
    query: ReportQueryInput,
    tenantSettings?: TokenTenantSettings | null,
  ): Promise<ProductReportResponse> {
    const timezone = tenantSettings?.timezone || "Asia/Karachi";
    const { start, end, periodLabel, startStr, endStr } = resolveDateRange(
      query.period,
      timezone,
      query.startDate,
      query.endDate,
    );
    const granularity = resolveGranularity(query.period, query.granularity);

    const [topSellers, bottomSellers, categoryBreakdown, productKpiData] =
      await Promise.all([
        getTopSellers(tenantId, start, end, 10),
        getBottomSellers(tenantId, start, end, 5),
        getCategoryBreakdown(tenantId, start, end),
        getProductKpiData(tenantId, start, end),
      ]);

    const topCategory =
      categoryBreakdown.length > 0
        ? {
            name: categoryBreakdown[0].categoryName,
            revenue: categoryBreakdown[0].revenue,
          }
        : null;

    const kpis: ProductKPIs = {
      totalItemsSold: productKpiData.totalItemsSold,
      uniqueProductsSold: productKpiData.uniqueProductsSold,
      avgItemsPerOrder:
        productKpiData.totalOrders > 0
          ? Math.round(
              (productKpiData.totalItemsSold / productKpiData.totalOrders) *
                100,
            ) / 100
          : 0,
      topCategory,
    };

    const period: ReportDateRange = {
      startDate: startStr,
      endDate: endStr,
      period: periodLabel,
      granularity,
    };

    return {
      period,
      kpis,
      topSellers,
      bottomSellers,
      categoryBreakdown,
    };
  },

  async getFinancialReport(
    tenantId: string,
    query: ReportQueryInput,
    tenantSettings?: TokenTenantSettings | null,
  ): Promise<FinancialReportResponse> {
    const timezone = tenantSettings?.timezone || "Asia/Karachi";
    const { start, end, periodLabel, startStr, endStr } = resolveDateRange(
      query.period,
      timezone,
      query.startDate,
      query.endDate,
    );
    const granularity = resolveGranularity(query.period, query.granularity);

    // Compute previous period (same duration, shifted back)
    const durationMs = end.getTime() - start.getTime();
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = new Date(prevEnd.getTime() - durationMs);

    // Find sessions that started in the current business date range
    const sessions = await prisma.businessSession.findMany({
      where: {
        tenantId,
        openedAt: { gte: start, lte: end },
      },
      select: { id: true },
    });
    const sessionIds = sessions.map((s) => s.id);

    // Find sessions for previous period
    const prevSessions = await prisma.businessSession.findMany({
      where: {
        tenantId,
        openedAt: { gte: prevStart, lte: prevEnd },
      },
      select: { id: true },
    });
    const prevSessionIds = prevSessions.map((s) => s.id);

    // Build session-based order scoping (sessions + legacy null-session)
    const buildOrderScope = (
      sIds: string[],
      rangeStart: Date,
      rangeEnd: Date,
    ) => {
      const scopeOr: Record<string, unknown>[] = [];
      if (sIds.length > 0) {
        scopeOr.push({ sessionId: { in: sIds } });
      }
      scopeOr.push({
        sessionId: null,
        createdAt: { gte: rangeStart, lte: rangeEnd },
      });
      return {
        tenantId,
        paymentStatus: "PAID" as const,
        status: { not: "CANCELLED" as const },
        OR: scopeOr,
      };
    };

    // Build session-based expense scoping
    const buildExpenseScope = (
      sIds: string[],
      rangeStart: Date,
      rangeEnd: Date,
    ) => {
      const scopeOr: Record<string, unknown>[] = [];
      if (sIds.length > 0) {
        scopeOr.push({ sessionId: { in: sIds } });
      }
      scopeOr.push({
        sessionId: null,
        date: { gte: rangeStart, lte: rangeEnd },
      });
      return {
        tenantId,
        OR: scopeOr,
      };
    };

    const orderWhere = buildOrderScope(sessionIds, start, end);
    const expenseWhere = buildExpenseScope(sessionIds, start, end);
    const prevOrderWhere = buildOrderScope(prevSessionIds, prevStart, prevEnd);
    const prevExpenseWhere = buildExpenseScope(
      prevSessionIds,
      prevStart,
      prevEnd,
    );

    // All queries in parallel
    const [
      incomeAgg,
      expenseAgg,
      prevIncomeAgg,
      prevExpenseAgg,
      incomeTrendRows,
      expenseTrendRows,
      expenseCatRows,
    ] = await Promise.all([
      // Current income
      prisma.order.aggregate({
        where: orderWhere,
        _sum: { total: true },
      }),
      // Current expenses
      prisma.expense.aggregate({
        where: expenseWhere,
        _sum: { amount: true },
      }),
      // Previous income
      prisma.order.aggregate({
        where: prevOrderWhere,
        _sum: { total: true },
      }),
      // Previous expenses
      prisma.expense.aggregate({
        where: prevExpenseWhere,
        _sum: { amount: true },
      }),
      // Income trend by date
      getFinancialIncomeTrend(
        tenantId,
        sessionIds,
        start,
        end,
        granularity,
        timezone,
      ),
      // Expense trend by date
      getFinancialExpenseTrend(
        tenantId,
        sessionIds,
        start,
        end,
        granularity,
        timezone,
      ),
      // Expense category breakdown
      getExpenseCategoryBreakdown(tenantId, sessionIds, start, end),
    ]);

    const totalIncome = incomeAgg._sum.total ?? 0;
    const totalExpenses = expenseAgg._sum.amount ?? 0;
    const netProfitLoss = totalIncome - totalExpenses;
    const profitMargin =
      totalIncome > 0
        ? Math.round((netProfitLoss / totalIncome) * 10000) / 100
        : 0;

    const prevIncome = prevIncomeAgg._sum.total ?? 0;
    const prevExpenses = prevExpenseAgg._sum.amount ?? 0;
    const prevNet = prevIncome - prevExpenses;
    const prevMargin =
      prevIncome > 0 ? Math.round((prevNet / prevIncome) * 10000) / 100 : 0;

    const pctChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / Math.abs(previous)) * 100);
    };

    const comparison: PLComparison = {
      incomeChange: pctChange(totalIncome, prevIncome),
      expenseChange: pctChange(totalExpenses, prevExpenses),
      netChange: pctChange(netProfitLoss, prevNet),
      profitMarginChange: Math.round((profitMargin - prevMargin) * 100) / 100,
    };

    // Merge income + expense trends into PLTrendPoints
    const trendMap = new Map<string, { income: number; expenses: number }>();
    for (const row of incomeTrendRows) {
      trendMap.set(row.date, { income: row.amount, expenses: 0 });
    }
    for (const row of expenseTrendRows) {
      const existing = trendMap.get(row.date) ?? { income: 0, expenses: 0 };
      existing.expenses = row.amount;
      trendMap.set(row.date, existing);
    }

    const trend: PLTrendPoint[] = Array.from(trendMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({
        date,
        income: vals.income,
        expenses: vals.expenses,
        net: vals.income - vals.expenses,
      }));

    // Daily cash flow with cumulative net
    let cumulativeNet = 0;
    const dailyCashFlow: DailyCashFlowEntry[] = trend.map((point) => {
      cumulativeNet += point.net;
      return {
        date: point.date,
        income: point.income,
        expenses: point.expenses,
        net: point.net,
        cumulativeNet,
      };
    });

    // Sparkline data: income/expense per trend bucket (up to last 7)
    const sparkSlice = trend.slice(-7);
    const formatSparkLabel = (dateStr: string) => {
      const d = new Date(dateStr + "T00:00:00");
      return d.toLocaleDateString("en-US", { weekday: "short" });
    };
    const dailyIncomeSpark = sparkSlice.map((t) => ({
      label: formatSparkLabel(t.date),
      value: t.income,
    }));
    const dailyExpenseSpark = sparkSlice.map((t) => ({
      label: formatSparkLabel(t.date),
      value: t.expenses,
    }));

    const summary: PLSummary = {
      totalIncome,
      totalExpenses,
      netProfitLoss,
      profitMargin,
      dailyIncomeSpark,
      dailyExpenseSpark,
    };

    const period: ReportDateRange = {
      startDate: startStr,
      endDate: endStr,
      period: periodLabel,
      granularity,
    };

    return {
      period,
      summary,
      comparison,
      trend,
      expenseBreakdown: expenseCatRows,
      dailyCashFlow,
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

// ── Product report query helpers ───────────────────────────────────

interface ProductKpiDataResult {
  totalItemsSold: number;
  uniqueProductsSold: number;
  totalOrders: number;
}

async function getProductKpiData(
  tenantId: string,
  start: Date,
  end: Date,
): Promise<ProductKpiDataResult> {
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      total_items: bigint;
      unique_products: bigint;
      total_orders: bigint;
    }>
  >(
    `SELECT
       COALESCE(SUM(oi.quantity), 0)::bigint as total_items,
       COUNT(DISTINCT oi."productVariantId")::bigint as unique_products,
       COUNT(DISTINCT o.id)::bigint as total_orders
     FROM order_items oi
     JOIN orders o ON o.id = oi."orderId"
     WHERE o."tenantId" = $1
       AND o."createdAt" >= $2
       AND o."createdAt" <= $3
       AND o.status != 'CANCELLED'`,
    tenantId,
    start,
    end,
  );

  const row = rows[0];

  return {
    totalItemsSold: Number(row?.total_items ?? 0),
    uniqueProductsSold: Number(row?.unique_products ?? 0),
    totalOrders: Number(row?.total_orders ?? 0),
  };
}

async function getTopSellers(
  tenantId: string,
  start: Date,
  end: Date,
  limit: number,
): Promise<TopSellerItem[]> {
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      product_name: string;
      variant_name: string | null;
      quantity: bigint;
      revenue: number;
      cost_price: number | null;
      avg_unit_price: number;
      image: string | null;
    }>
  >(
    `SELECT
       oi."productName" as product_name,
       oi."variantName" as variant_name,
       SUM(oi.quantity)::bigint as quantity,
       COALESCE(SUM(oi.total), 0)::float as revenue,
       pv."costPrice"::float as cost_price,
       AVG(oi."unitPrice")::float as avg_unit_price,
       p.image
     FROM order_items oi
     JOIN orders o ON o.id = oi."orderId"
     LEFT JOIN product_variants pv ON pv.id = oi."productVariantId"
     LEFT JOIN products p ON p.id = pv."productId"
     WHERE o."tenantId" = $1
       AND o."createdAt" >= $2
       AND o."createdAt" <= $3
       AND o.status != 'CANCELLED'
     GROUP BY oi."productName", oi."variantName", pv."costPrice", p.image
     ORDER BY quantity DESC
     LIMIT $4`,
    tenantId,
    start,
    end,
    limit,
  );

  return rows.map((row, index) => ({
    productName: row.product_name,
    variantName: row.variant_name,
    quantity: Number(row.quantity),
    revenue: Number(row.revenue),
    rank: index + 1,
    marginPercent:
      row.cost_price != null && row.avg_unit_price > 0
        ? Math.round(
            ((row.avg_unit_price - row.cost_price) / row.avg_unit_price) *
              10000,
          ) / 100
        : null,
    image: row.image,
  }));
}

async function getBottomSellers(
  tenantId: string,
  start: Date,
  end: Date,
  limit: number,
): Promise<BottomSellerItem[]> {
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      product_name: string;
      variant_name: string | null;
      quantity: bigint;
      revenue: number;
    }>
  >(
    `SELECT
       oi."productName" as product_name,
       oi."variantName" as variant_name,
       SUM(oi.quantity)::bigint as quantity,
       COALESCE(SUM(oi.total), 0)::float as revenue
     FROM order_items oi
     JOIN orders o ON o.id = oi."orderId"
     WHERE o."tenantId" = $1
       AND o."createdAt" >= $2
       AND o."createdAt" <= $3
       AND o.status != 'CANCELLED'
     GROUP BY oi."productName", oi."variantName"
     HAVING SUM(oi.quantity) > 0
     ORDER BY quantity ASC
     LIMIT $4`,
    tenantId,
    start,
    end,
    limit,
  );

  return rows.map((row) => ({
    productName: row.product_name,
    variantName: row.variant_name,
    quantity: Number(row.quantity),
    revenue: Number(row.revenue),
  }));
}

async function getCategoryBreakdown(
  tenantId: string,
  start: Date,
  end: Date,
): Promise<CategoryRevenue[]> {
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      category_name: string;
      revenue: number;
      order_count: bigint;
    }>
  >(
    `SELECT
       COALESCE(c.name, 'Uncategorized') as category_name,
       COALESCE(SUM(oi.total), 0)::float as revenue,
       COUNT(DISTINCT o.id)::bigint as order_count
     FROM order_items oi
     JOIN orders o ON o.id = oi."orderId"
     LEFT JOIN product_variants pv ON pv.id = oi."productVariantId"
     LEFT JOIN products p ON p.id = pv."productId"
     LEFT JOIN categories c ON c.id = p."categoryId"
     WHERE o."tenantId" = $1
       AND o."createdAt" >= $2
       AND o."createdAt" <= $3
       AND o.status != 'CANCELLED'
     GROUP BY c.name
     ORDER BY revenue DESC`,
    tenantId,
    start,
    end,
  );

  const totalRevenue = rows.reduce((sum, r) => sum + r.revenue, 0);

  return rows.map((row) => ({
    categoryName: row.category_name,
    revenue: Number(row.revenue),
    orderCount: Number(row.order_count),
    percentage:
      totalRevenue > 0
        ? Math.round((row.revenue / totalRevenue) * 10000) / 100
        : 0,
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

// ── Financial report query helpers ─────────────────────────────────

interface TrendRow {
  date: string;
  amount: number;
}

async function getFinancialIncomeTrend(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
  granularity: ReportGranularity,
  timezone: string,
): Promise<TrendRow[]> {
  const dateTrunc = getDateTruncSql(granularity, timezone);

  // Build session scope: session-based + legacy null-session
  const sessionFilter =
    sessionIds.length > 0
      ? `AND ("sessionId" = ANY($4::text[]) OR ("sessionId" IS NULL AND "createdAt" >= $2 AND "createdAt" <= $3))`
      : `AND "sessionId" IS NULL AND "createdAt" >= $2 AND "createdAt" <= $3`;

  const rows = await prisma.$queryRawUnsafe<
    Array<{ period: string; amount: number }>
  >(
    `SELECT
       ${dateTrunc} as period,
       COALESCE(SUM(total), 0)::float as amount
     FROM orders
     WHERE "tenantId" = $1
       AND "paymentStatus" = 'PAID'
       AND status != 'CANCELLED'
       ${sessionFilter}
     GROUP BY period
     ORDER BY period ASC`,
    tenantId,
    start,
    end,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
  );

  return rows.map((row) => ({
    date:
      typeof row.period === "string"
        ? row.period
        : formatDateStr(new Date(row.period)),
    amount: Number(row.amount),
  }));
}

function getExpenseDateTruncSql(granularity: ReportGranularity): string {
  switch (granularity) {
    case "daily":
      return `"date"`;
    case "weekly":
      return `DATE_TRUNC('week', "date")::date`;
    case "monthly":
      return `DATE_TRUNC('month', "date")::date`;
    case "yearly":
      return `DATE_TRUNC('year', "date")::date`;
  }
}

async function getFinancialExpenseTrend(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
  granularity: ReportGranularity,
  _timezone: string,
): Promise<TrendRow[]> {
  const dateTrunc = getExpenseDateTruncSql(granularity);

  const sessionFilter =
    sessionIds.length > 0
      ? `AND ("sessionId" = ANY($4::text[]) OR ("sessionId" IS NULL AND "date" >= $2 AND "date" <= $3))`
      : `AND "sessionId" IS NULL AND "date" >= $2 AND "date" <= $3`;

  const rows = await prisma.$queryRawUnsafe<
    Array<{ period: string; amount: number }>
  >(
    `SELECT
       ${dateTrunc} as period,
       COALESCE(SUM(amount), 0)::float as amount
     FROM expenses
     WHERE "tenantId" = $1
       ${sessionFilter}
     GROUP BY period
     ORDER BY period ASC`,
    tenantId,
    start,
    end,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
  );

  return rows.map((row) => ({
    date:
      typeof row.period === "string"
        ? row.period
        : formatDateStr(new Date(row.period)),
    amount: Number(row.amount),
  }));
}

async function getExpenseCategoryBreakdown(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<ExpenseCategoryBreakdown[]> {
  const sessionFilter =
    sessionIds.length > 0
      ? `AND (e."sessionId" = ANY($4::text[]) OR (e."sessionId" IS NULL AND e."date" >= $2 AND e."date" <= $3))`
      : `AND e."sessionId" IS NULL AND e."date" >= $2 AND e."date" <= $3`;

  const rows = await prisma.$queryRawUnsafe<
    Array<{ category_name: string; amount: number }>
  >(
    `SELECT
       COALESCE(ec.name, 'Uncategorized') as category_name,
       COALESCE(SUM(e.amount), 0)::float as amount
     FROM expenses e
     LEFT JOIN expense_categories ec ON ec.id = e."categoryId"
     WHERE e."tenantId" = $1
       ${sessionFilter}
     GROUP BY ec.name
     ORDER BY amount DESC`,
    tenantId,
    start,
    end,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
  );

  const totalExpenses = rows.reduce((sum, r) => sum + r.amount, 0);

  return rows.map((row) => ({
    category: row.category_name,
    amount: Number(row.amount),
    percentage:
      totalExpenses > 0
        ? Math.round((row.amount / totalExpenses) * 10000) / 100
        : 0,
  }));
}
