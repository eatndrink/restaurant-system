import type { TokenTenantSettings } from "@/lib/shared/types";
import type {
  OperationalReportResponse,
  ReportSummary,
  ProductSalesSection,
  ProductSalesRow,
  EmployeeRow,
  ExpenseSection,
  ExpenseRow,
  ExpenseCategoryTotal,
  SessionRow,
  CancelledOrdersSection,
  CancelledOrderRow,
  PaymentMethodRow,
  PeriodComparison,
} from "@/lib/shared/types/report.types";
import type { PaymentMethod } from "@/lib/shared/types/order.types";
import type { ReportQueryInput } from "@/lib/server/validations/report.schema";

import { prisma } from "@/lib/server/prisma";
import { getVisibleOrderNumber } from "@/lib/server/utils/order-number";
import { getBusinessDayRange } from "@/lib/server/utils/timezone";

// ── Date resolution ────────────────────────────────────────────────

function resolveReportDates(
  startStr: string,
  endStr: string,
  timezone: string,
): { start: Date; end: Date } {
  const { start } = getBusinessDayRange(startStr, timezone);
  const { end } = getBusinessDayRange(endStr, timezone);
  return { start, end };
}

function getPreviousPeriodDates(
  startStr: string,
  endStr: string,
  timezone: string,
): { start: Date; end: Date } {
  const [sYear, sMonth, sDay] = startStr.split("-").map(Number);
  const [eYear, eMonth, eDay] = endStr.split("-").map(Number);

  const startDate = new Date(sYear, sMonth - 1, sDay);
  const endDate = new Date(eYear, eMonth - 1, eDay);
  const daySpan =
    Math.round((endDate.getTime() - startDate.getTime()) / 86400000) + 1;

  const prevEnd = new Date(startDate.getTime() - 86400000);
  const prevStart = new Date(prevEnd.getTime() - (daySpan - 1) * 86400000);

  const prevStartStr = formatDateStr(prevStart);
  const prevEndStr = formatDateStr(prevEnd);

  const { start } = getBusinessDayRange(prevStartStr, timezone);
  const { end } = getBusinessDayRange(prevEndStr, timezone);
  return { start, end };
}

function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildPeriodLabel(startStr: string, endStr: string): string {
  if (startStr === endStr) return startStr;
  return `${startStr} to ${endStr}`;
}

// ── Scoping helpers ────────────────────────────────────────────────

function buildOrderScope(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
) {
  const scopeOr: Record<string, unknown>[] = [];
  if (sessionIds.length > 0) {
    scopeOr.push({ sessionId: { in: sessionIds } });
  }
  scopeOr.push({
    sessionId: null,
    createdAt: { gte: start, lte: end },
  });
  return { tenantId, OR: scopeOr };
}

function buildPaidOrderScope(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
) {
  return {
    ...buildOrderScope(tenantId, sessionIds, start, end),
    paymentStatus: "PAID" as const,
    status: { not: "CANCELLED" as const },
  };
}

function buildExpenseScope(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
) {
  const scopeOr: Record<string, unknown>[] = [];
  if (sessionIds.length > 0) {
    scopeOr.push({ sessionId: { in: sessionIds } });
  }
  scopeOr.push({
    sessionId: null,
    date: { gte: start, lte: end },
  });
  return { tenantId, OR: scopeOr };
}

// ── Section queries ────────────────────────────────────────────────

async function getProductSales(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<ProductSalesSection> {
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      productName: string;
      variantName: string | null;
      categoryName: string | null;
      quantity: bigint;
      revenue: number;
      costTotal: number | null;
    }>
  >(
    `SELECT
       oi."productName",
       oi."variantName",
       c.name as "categoryName",
       SUM(oi.quantity)::bigint as quantity,
       COALESCE(SUM(oi.total), 0)::float as revenue,
       CASE
         WHEN MAX(pv."costPrice") IS NOT NULL
         THEN (SUM(oi.quantity * COALESCE(pv."costPrice", 0)))::float
         ELSE NULL
       END as "costTotal"
     FROM order_items oi
     JOIN orders o ON o.id = oi."orderId"
     LEFT JOIN product_variants pv ON pv.id = oi."productVariantId"
     LEFT JOIN products p ON p.id = pv."productId"
     LEFT JOIN categories c ON c.id = p."categoryId"
     WHERE o."tenantId" = $1
       AND o."paymentStatus" = 'PAID'
       AND o.status != 'CANCELLED'
       AND (
         ${sessionIds.length > 0 ? `o."sessionId" = ANY($4::text[])` : "FALSE"}
         OR (o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3)
       )
     GROUP BY oi."productName", oi."variantName", c.name
     ORDER BY revenue DESC`,
    tenantId,
    start,
    end,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
  );

  const items: ProductSalesRow[] = rows.map((r) => {
    const revenue = Number(r.revenue);
    const costTotal = r.costTotal != null ? Number(r.costTotal) : null;
    const profit = costTotal != null ? revenue - costTotal : null;
    const marginPercent =
      profit != null && revenue > 0
        ? Math.round((profit / revenue) * 10000) / 100
        : null;
    return {
      productName: r.productName,
      variantName: r.variantName,
      categoryName: r.categoryName,
      quantity: Number(r.quantity),
      revenue,
      costTotal,
      profit,
      marginPercent,
    };
  });

  const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);
  const totalRevenue = items.reduce((s, i) => s + i.revenue, 0);
  const hasCost = items.some((i) => i.costTotal != null);
  const totalCost = hasCost
    ? items.reduce((s, i) => s + (i.costTotal ?? 0), 0)
    : null;
  const totalProfit = totalCost != null ? totalRevenue - totalCost : null;

  return { items, totalQuantity, totalRevenue, totalCost, totalProfit };
}

async function getEmployeeAttribution(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<EmployeeRow[]> {
  const paidWhere = buildPaidOrderScope(tenantId, sessionIds, start, end);

  const rows = await prisma.order.groupBy({
    by: ["createdById"],
    where: paidWhere,
    _count: { id: true },
    _sum: { total: true },
    orderBy: { _sum: { total: "desc" } },
  });

  if (rows.length === 0) return [];

  const userIds = rows.map((r) => r.createdById);
  const users = await prisma.userProfile.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true },
  });
  const userMap = new Map(users.map((u) => [u.id, u.name]));

  return rows.map((r) => ({
    employeeId: r.createdById,
    employeeName: userMap.get(r.createdById) ?? "Unknown",
    ordersCreated: r._count.id,
    totalRevenue: r._sum.total ?? 0,
  }));
}

async function getExpenseDetail(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<ExpenseSection> {
  const where = buildExpenseScope(tenantId, sessionIds, start, end);

  const expenses = await prisma.expense.findMany({
    where,
    include: {
      category: { select: { name: true } },
      createdBy: { select: { name: true } },
    },
    orderBy: { date: "asc" },
  });

  const items: ExpenseRow[] = expenses.map((e) => ({
    id: e.id,
    description: e.description,
    categoryName: e.category?.name ?? "Uncategorized",
    amount: e.amount,
    paymentMethod: e.paymentMethod as PaymentMethod,
    recordedBy: e.createdBy?.name ?? "Unknown",
    date:
      e.date instanceof Date
        ? e.date.toISOString().split("T")[0]
        : String(e.date),
    time: e.createdAt.toISOString(),
  }));

  const catMap = new Map<string, number>();
  for (const item of items) {
    catMap.set(
      item.categoryName,
      (catMap.get(item.categoryName) ?? 0) + item.amount,
    );
  }
  const categoryTotals: ExpenseCategoryTotal[] = Array.from(catMap.entries())
    .map(([categoryName, total]) => ({ categoryName, total }))
    .sort((a, b) => b.total - a.total);

  const grandTotal = items.reduce((s, i) => s + i.amount, 0);

  return { items, categoryTotals, grandTotal };
}

async function getSessionSummary(
  tenantId: string,
  start: Date,
  end: Date,
): Promise<SessionRow[]> {
  const sessions = await prisma.businessSession.findMany({
    where: {
      tenantId,
      openedAt: { gte: start, lte: end },
    },
    include: {
      openedBy: { select: { name: true } },
      closedBy: { select: { name: true } },
      _count: { select: { orders: true } },
    },
    orderBy: { openedAt: "asc" },
  });

  const result: SessionRow[] = [];

  for (const s of sessions) {
    // Calculate expected closing cash: opening + cash payments - cash expenses
    let expectedClosingCash: number | null = null;
    let actualClosingCash: number | null = null;
    let cashDiscrepancy: number | null = null;

    if (s.status === "CLOSED") {
      const [cashPayments, cashExpenses] = await Promise.all([
        prisma.order.aggregate({
          where: {
            tenantId,
            sessionId: s.id,
            paymentStatus: "PAID",
            paymentMethod: "CASH",
            status: { not: "CANCELLED" },
          },
          _sum: { total: true },
        }),
        prisma.expense.aggregate({
          where: {
            tenantId,
            sessionId: s.id,
            paymentMethod: "CASH",
          },
          _sum: { amount: true },
        }),
      ]);

      expectedClosingCash =
        s.openingCash +
        (cashPayments._sum.total ?? 0) -
        (cashExpenses._sum.amount ?? 0);

      // Note: actualClosingCash is not stored in the DB currently
      // When closing is tracked, this can be populated
      actualClosingCash = null;
      cashDiscrepancy = null;
    }

    const durationMinutes =
      s.closedAt && s.openedAt
        ? Math.round((s.closedAt.getTime() - s.openedAt.getTime()) / 60000)
        : null;

    result.push({
      id: s.id,
      openedBy: s.openedBy?.name ?? "Unknown",
      closedBy: s.closedBy?.name ?? null,
      openedAt: s.openedAt.toISOString(),
      closedAt: s.closedAt?.toISOString() ?? null,
      openingCash: s.openingCash,
      expectedClosingCash,
      actualClosingCash,
      cashDiscrepancy,
      totalOrders: s._count.orders,
      durationMinutes,
    });
  }

  return result;
}

async function getCancelledOrders(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<CancelledOrdersSection> {
  const scope = buildOrderScope(tenantId, sessionIds, start, end);

  const cancelledOrders = await prisma.order.findMany({
    where: {
      ...scope,
      status: "CANCELLED",
    },
    include: {
      items: {
        select: {
          productName: true,
          variantName: true,
          quantity: true,
          unitPrice: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const orders: CancelledOrderRow[] = cancelledOrders.map((o) => ({
    orderNumber: getVisibleOrderNumber(o) ?? o.orderNumber,
    items: o.items.map((i) => ({
      productName: i.productName,
      variantName: i.variantName,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
    total: o.total,
    cancelledAt: o.updatedAt.toISOString(),
    type: o.type as "DINE_IN" | "TAKEAWAY" | "DELIVERY",
  }));

  const totalCount = orders.length;
  const totalValue = orders.reduce((s, o) => s + o.total, 0);

  return { orders, totalCount, totalValue };
}

async function getPaymentBreakdown(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<PaymentMethodRow[]> {
  const where = buildPaidOrderScope(tenantId, sessionIds, start, end);

  const rows = await prisma.order.groupBy({
    by: ["paymentMethod"],
    where: { ...where, paymentMethod: { not: null } },
    _count: { id: true },
    _sum: { total: true },
  });

  const grandTotal = rows.reduce((s, r) => s + (r._sum.total ?? 0), 0);

  return rows
    .filter((r) => r.paymentMethod != null)
    .map((r) => ({
      method: r.paymentMethod as PaymentMethod,
      count: r._count.id,
      total: r._sum.total ?? 0,
      percentage:
        grandTotal > 0
          ? Math.round(((r._sum.total ?? 0) / grandTotal) * 10000) / 100
          : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

// ── Main orchestrator ──────────────────────────────────────────────

export async function getOperationalReport(
  tenantId: string,
  query: ReportQueryInput,
  tenantSettings?: TokenTenantSettings | null,
): Promise<OperationalReportResponse> {
  const timezone = tenantSettings?.timezone || "Asia/Karachi";
  const { startDate: startStr, endDate: endStr } = query;
  const { start, end } = resolveReportDates(startStr, endStr, timezone);

  // Get tenant name
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { name: true },
  });

  // Get sessions for scoping
  const sessions = await prisma.businessSession.findMany({
    where: { tenantId, openedAt: { gte: start, lte: end } },
    select: { id: true },
  });
  const sessionIds = sessions.map((s) => s.id);

  // Run all section queries in parallel
  const [
    productSales,
    employees,
    expenses,
    sessionRows,
    cancelledOrders,
    paymentBreakdown,
    revenueAgg,
    expenseAgg,
  ] = await Promise.all([
    getProductSales(tenantId, sessionIds, start, end),
    getEmployeeAttribution(tenantId, sessionIds, start, end),
    getExpenseDetail(tenantId, sessionIds, start, end),
    getSessionSummary(tenantId, start, end),
    getCancelledOrders(tenantId, sessionIds, start, end),
    getPaymentBreakdown(tenantId, sessionIds, start, end),
    prisma.order.aggregate({
      where: buildPaidOrderScope(tenantId, sessionIds, start, end),
      _sum: { total: true },
      _count: { id: true },
    }),
    prisma.expense.aggregate({
      where: buildExpenseScope(tenantId, sessionIds, start, end),
      _sum: { amount: true },
    }),
  ]);

  const totalRevenue = revenueAgg._sum.total ?? 0;
  const totalOrders = revenueAgg._count.id;
  const totalExpenses = expenseAgg._sum.amount ?? 0;
  const netProfitLoss = totalRevenue - totalExpenses;

  // Cash discrepancy from sessions
  const hasCashDiscrepancy = sessionRows.some(
    (s) => s.cashDiscrepancy != null && s.cashDiscrepancy !== 0,
  );
  const cashDiscrepancy = hasCashDiscrepancy
    ? sessionRows.reduce((s, row) => s + (row.cashDiscrepancy ?? 0), 0)
    : null;

  const summary: ReportSummary = {
    periodLabel: buildPeriodLabel(startStr, endStr),
    outletName: tenant?.name ?? "Unknown Outlet",
    totalRevenue,
    totalOrders,
    totalExpenses,
    netProfitLoss,
    cashDiscrepancy,
    hasCashDiscrepancy,
  };

  // Period comparison — shift back by same number of days
  let comparison: PeriodComparison | null = null;
  {
    const prev = getPreviousPeriodDates(startStr, endStr, timezone);
    const prevSessions = await prisma.businessSession.findMany({
      where: { tenantId, openedAt: { gte: prev.start, lte: prev.end } },
      select: { id: true },
    });
    const prevSessionIds = prevSessions.map((s) => s.id);

    const [prevRevAgg, prevExpAgg, prevOrderAgg] = await Promise.all([
      prisma.order.aggregate({
        where: buildPaidOrderScope(
          tenantId,
          prevSessionIds,
          prev.start,
          prev.end,
        ),
        _sum: { total: true },
      }),
      prisma.expense.aggregate({
        where: buildExpenseScope(
          tenantId,
          prevSessionIds,
          prev.start,
          prev.end,
        ),
        _sum: { amount: true },
      }),
      prisma.order.aggregate({
        where: buildPaidOrderScope(
          tenantId,
          prevSessionIds,
          prev.start,
          prev.end,
        ),
        _count: { id: true },
      }),
    ]);

    const prevRevenue = prevRevAgg._sum.total ?? 0;
    const prevExpenses = prevExpAgg._sum.amount ?? 0;
    const prevOrders = prevOrderAgg._count.id;
    const prevNet = prevRevenue - prevExpenses;

    const pctChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : current < 0 ? -100 : 0;
      return Math.round(((current - previous) / Math.abs(previous)) * 100);
    };

    comparison = {
      previousRevenue: prevRevenue,
      previousOrders: prevOrders,
      previousExpenses: prevExpenses,
      previousNet: prevNet,
      revenueChange: pctChange(totalRevenue, prevRevenue),
      ordersChange: pctChange(totalOrders, prevOrders),
      expensesChange: pctChange(totalExpenses, prevExpenses),
      netChange: pctChange(netProfitLoss, prevNet),
    };
  }

  return {
    startDate: startStr,
    endDate: endStr,
    summary,
    productSales,
    employees,
    expenses,
    sessions: sessionRows,
    cancelledOrders,
    paymentBreakdown,
    comparison,
  };
}
