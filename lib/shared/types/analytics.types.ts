import type { OrderType, PaymentMethod } from "./order.types";

// ── Date range / period types ──────────────────────────────────────

export type AnalyticsPeriod =
  | "today"
  | "this_week"
  | "this_month"
  | "this_year"
  | "custom";
export type AnalyticsGranularity = "daily" | "weekly" | "monthly" | "yearly";

export interface AnalyticsDateRange {
  startDate: string;
  endDate: string;
  period: AnalyticsPeriod;
  granularity: AnalyticsGranularity;
}

// ── Sales & Revenue analytics ──────────────────────────────────────

export interface SalesKPIs {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  topPaymentMethod: {
    method: PaymentMethod;
    percentage: number;
  } | null;
}

export interface RevenueTrendPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface OrderTypeBreakdown {
  type: OrderType;
  count: number;
  revenue: number;
}

export interface PaymentMethodBreakdown {
  method: PaymentMethod;
  total: number;
  count: number;
  percentage: number;
}

export interface PeakHourData {
  hour: number;
  orders: number;
  revenue: number;
}

export interface SalesAnalyticsResponse {
  period: AnalyticsDateRange;
  kpis: SalesKPIs;
  revenueTrend: RevenueTrendPoint[];
  ordersByType: OrderTypeBreakdown[];
  paymentBreakdown: PaymentMethodBreakdown[];
  peakHours: PeakHourData[];
}

// ── Product Performance analytics ──────────────────────────────────

export interface ProductKPIs {
  totalItemsSold: number;
  uniqueProductsSold: number;
  avgItemsPerOrder: number;
  topCategory: {
    name: string;
    revenue: number;
  } | null;
}

export interface TopSellerItem {
  productName: string;
  variantName: string | null;
  quantity: number;
  revenue: number;
  rank: number;
  marginPercent: number | null;
  image: string | null;
}

export interface BottomSellerItem {
  productName: string;
  variantName: string | null;
  quantity: number;
  revenue: number;
}

export interface CategoryRevenue {
  categoryName: string;
  revenue: number;
  orderCount: number;
  percentage: number;
}

export interface ProductAnalyticsResponse {
  period: AnalyticsDateRange;
  kpis: ProductKPIs;
  topSellers: TopSellerItem[];
  bottomSellers: BottomSellerItem[];
  categoryBreakdown: CategoryRevenue[];
}

// ── Financial Summary analytics ────────────────────────────────────

export interface SparkDataPoint {
  label: string;
  value: number;
}

export interface PLSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfitLoss: number;
  profitMargin: number;
  dailyIncomeSpark: SparkDataPoint[];
  dailyExpenseSpark: SparkDataPoint[];
}

export interface PLComparison {
  incomeChange: number;
  expenseChange: number;
  netChange: number;
  profitMarginChange: number;
}

export interface PLTrendPoint {
  date: string;
  income: number;
  expenses: number;
  net: number;
}

export interface ExpenseCategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

export interface DailyCashFlowEntry {
  date: string;
  income: number;
  expenses: number;
  net: number;
  cumulativeNet: number;
}

export interface FinancialAnalyticsResponse {
  period: AnalyticsDateRange;
  summary: PLSummary;
  comparison: PLComparison;
  trend: PLTrendPoint[];
  expenseBreakdown: ExpenseCategoryBreakdown[];
  dailyCashFlow: DailyCashFlowEntry[];
}
