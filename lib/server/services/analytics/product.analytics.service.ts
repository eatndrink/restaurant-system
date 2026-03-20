import type { TokenTenantSettings } from "@/lib/shared/types";
import type {
  ProductAnalyticsResponse,
  ProductKPIs,
  TopSellerItem,
  BottomSellerItem,
  CategoryRevenue,
  AnalyticsDateRange,
} from "@/lib/shared/types/analytics.types";
import type { AnalyticsQueryInput } from "@/lib/server/validations/analytics.schema";

import { resolveDateRange, resolveGranularity } from "./analytics.utils";

import { prisma } from "@/lib/server/prisma";

// ── Product analytics orchestrator ────────────────────────────────────

export async function getProductAnalytics(
  tenantId: string,
  query: AnalyticsQueryInput,
  tenantSettings?: TokenTenantSettings | null,
): Promise<ProductAnalyticsResponse> {
  const timezone = tenantSettings?.timezone || "Asia/Karachi";
  const { start, end, periodLabel, startStr, endStr } = resolveDateRange(
    query.period,
    timezone,
    query.startDate,
    query.endDate,
  );
  const granularity = resolveGranularity(query.period, query.granularity);

  const sessions = await prisma.businessSession.findMany({
    where: { tenantId, openedAt: { gte: start, lte: end } },
    select: { id: true },
  });
  const sessionIds = sessions.map((s) => s.id);

  const [topSellers, bottomSellers, categoryBreakdown, productKpiData] =
    await Promise.all([
      getTopSellers(tenantId, sessionIds, start, end, 10),
      getBottomSellers(tenantId, sessionIds, start, end, 5),
      getCategoryBreakdown(tenantId, sessionIds, start, end),
      getProductKpiData(tenantId, sessionIds, start, end),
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
            (productKpiData.totalItemsSold / productKpiData.totalOrders) * 100,
          ) / 100
        : 0,
    topCategory,
  };

  const period: AnalyticsDateRange = {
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
}

// ── Query helpers ──────────────────────────────────────────────────

interface ProductKpiDataResult {
  totalItemsSold: number;
  uniqueProductsSold: number;
  totalOrders: number;
}

async function getProductKpiData(
  tenantId: string,
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<ProductKpiDataResult> {
  const sessionFilter =
    sessionIds.length > 0
      ? `AND (o."sessionId" = ANY($4::text[]) OR (o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3))`
      : `AND o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3`;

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
       AND o.status != 'CANCELLED'
       ${sessionFilter}`,
    tenantId,
    start,
    end,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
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
  sessionIds: string[],
  start: Date,
  end: Date,
  limit: number,
): Promise<TopSellerItem[]> {
  const sessionFilter =
    sessionIds.length > 0
      ? `AND (o."sessionId" = ANY($5::text[]) OR (o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3))`
      : `AND o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3`;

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
       AND o.status != 'CANCELLED'
       ${sessionFilter}
     GROUP BY oi."productName", oi."variantName", pv."costPrice", p.image
     ORDER BY quantity DESC
     LIMIT $4`,
    tenantId,
    start,
    end,
    limit,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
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
  sessionIds: string[],
  start: Date,
  end: Date,
  limit: number,
): Promise<BottomSellerItem[]> {
  const sessionFilter =
    sessionIds.length > 0
      ? `AND (o."sessionId" = ANY($5::text[]) OR (o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3))`
      : `AND o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3`;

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
       AND o.status != 'CANCELLED'
       ${sessionFilter}
     GROUP BY oi."productName", oi."variantName"
     HAVING SUM(oi.quantity) > 0
     ORDER BY quantity ASC
     LIMIT $4`,
    tenantId,
    start,
    end,
    limit,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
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
  sessionIds: string[],
  start: Date,
  end: Date,
): Promise<CategoryRevenue[]> {
  const sessionFilter =
    sessionIds.length > 0
      ? `AND (o."sessionId" = ANY($4::text[]) OR (o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3))`
      : `AND o."sessionId" IS NULL AND o."createdAt" >= $2 AND o."createdAt" <= $3`;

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
       AND o.status != 'CANCELLED'
       ${sessionFilter}
     GROUP BY c.name
     ORDER BY revenue DESC`,
    tenantId,
    start,
    end,
    ...(sessionIds.length > 0 ? [sessionIds] : []),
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
