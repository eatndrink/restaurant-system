import type { OrderType, PaymentMethod } from "./order.types";

// ── Date range / period types ──────────────────────────────────────

export type ReportPeriod =
  | "today"
  | "this_week"
  | "this_month"
  | "this_year"
  | "custom";
export type ReportGranularity = "daily" | "weekly" | "monthly" | "yearly";

export interface ReportDateRange {
  startDate: string;
  endDate: string;
  period: ReportPeriod;
  granularity: ReportGranularity;
}

// ── Sales & Revenue report ─────────────────────────────────────────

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

export interface SalesReportResponse {
  period: ReportDateRange;
  kpis: SalesKPIs;
  revenueTrend: RevenueTrendPoint[];
  ordersByType: OrderTypeBreakdown[];
  paymentBreakdown: PaymentMethodBreakdown[];
  peakHours: PeakHourData[];
}

// ── Product Performance report (Phase 2) ───────────────────────────

export interface TopSellerItem {
  productName: string;
  variantName: string | null;
  quantity: number;
  revenue: number;
  rank: number;
}

export interface CategoryRevenue {
  categoryName: string;
  revenue: number;
  orderCount: number;
  percentage: number;
}

export interface ProductReportResponse {
  period: ReportDateRange;
  topSellers: TopSellerItem[];
  categoryBreakdown: CategoryRevenue[];
}

// ── Financial Summary report (Phase 3) ─────────────────────────────

export interface PLSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfitLoss: number;
  profitMargin: number;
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

export interface FinancialReportResponse {
  period: ReportDateRange;
  summary: PLSummary;
  trend: PLTrendPoint[];
  expenseBreakdown: ExpenseCategoryBreakdown[];
  dailyCashFlow: DailyCashFlowEntry[];
}
