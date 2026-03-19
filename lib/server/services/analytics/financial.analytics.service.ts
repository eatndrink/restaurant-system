import type { TokenTenantSettings } from "@/lib/shared/types";
import type {
  FinancialAnalyticsResponse,
  PLSummary,
  PLComparison,
  PLTrendPoint,
  ExpenseCategoryBreakdown,
  DailyCashFlowEntry,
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

// ── Financial analytics orchestrator ──────────────────────────────────

export async function getFinancialAnalytics(
  tenantId: string,
  query: AnalyticsQueryInput,
  tenantSettings?: TokenTenantSettings | null,
): Promise<FinancialAnalyticsResponse> {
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
    prisma.order.aggregate({
      where: orderWhere,
      _sum: { total: true },
    }),
    prisma.expense.aggregate({
      where: expenseWhere,
      _sum: { amount: true },
    }),
    prisma.order.aggregate({
      where: prevOrderWhere,
      _sum: { total: true },
    }),
    prisma.expense.aggregate({
      where: prevExpenseWhere,
      _sum: { amount: true },
    }),
    getFinancialIncomeTrend(
      tenantId,
      sessionIds,
      start,
      end,
      granularity,
      timezone,
    ),
    getFinancialExpenseTrend(
      tenantId,
      sessionIds,
      start,
      end,
      granularity,
      timezone,
    ),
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

  const period: AnalyticsDateRange = {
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
}

// ── Query helpers ──────────────────────────────────────────────────

interface TrendRow {
  date: string;
  amount: number;
}

async function getFinancialIncomeTrend(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
  granularity: AnalyticsGranularity,
  timezone: string,
): Promise<TrendRow[]> {
  const dateTrunc = getDateTruncSql(granularity, timezone);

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

function getExpenseDateTruncSql(granularity: AnalyticsGranularity): string {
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
  granularity: AnalyticsGranularity,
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
    Array<{ category: string; amount: number }>
  >(
    `SELECT
       COALESCE(ec.name, 'Uncategorized') as category,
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

  const total = rows.reduce((sum, r) => sum + r.amount, 0);

  return rows.map((row) => ({
    category: row.category,
    amount: Number(row.amount),
    percentage: total > 0 ? Math.round((row.amount / total) * 10000) / 100 : 0,
  }));
}
