import type { PaymentMethod, OrderType } from "./order.types";
import type { DailyCashBook, Expense } from "./expense.types";
import type { DailyInventoryItem } from "./inventory-log.types";

// ── Section A: Summary Header ──────────────────────────────────────

export interface ReportSummary {
  periodLabel: string;
  outletName: string;
  totalRevenue: number;
  totalOrders: number;
  totalExpenses: number;
  netProfitLoss: number;
  cashDiscrepancy: number | null;
  hasCashDiscrepancy: boolean;
}

// ── Section B: Product Sales Breakdown ─────────────────────────────

export interface ProductSalesRow {
  productName: string;
  variantName: string | null;
  categoryName: string | null;
  quantity: number;
  revenue: number;
  costTotal: number | null;
  profit: number | null;
  marginPercent: number | null;
}

export interface ProductSalesSection {
  items: ProductSalesRow[];
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number | null;
  totalProfit: number | null;
}

// ── Section C: Employee Attribution ────────────────────────────────

export interface EmployeeRow {
  employeeId: string;
  employeeName: string;
  ordersCreated: number;
  totalRevenue: number;
}

// ── Section D: Expense Detail ──────────────────────────────────────

export interface ExpenseRow {
  id: string;
  description: string | null;
  categoryName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  recordedBy: string;
  date: string;
  time: string;
}

export interface ExpenseCategoryTotal {
  categoryName: string;
  total: number;
}

export interface ExpenseSection {
  items: ExpenseRow[];
  categoryTotals: ExpenseCategoryTotal[];
  grandTotal: number;
}

// ── Section E: Session Summary ─────────────────────────────────────

export interface SessionRow {
  id: string;
  openedBy: string;
  closedBy: string | null;
  openedAt: string;
  closedAt: string | null;
  openingCash: number;
  expectedClosingCash: number | null;
  actualClosingCash: number | null;
  cashDiscrepancy: number | null;
  totalOrders: number;
  durationMinutes: number | null;
}

// ── Section F: Cancelled Orders ────────────────────────────────────

export interface CancelledOrderItem {
  productName: string;
  variantName: string | null;
  quantity: number;
  unitPrice: number;
}

export interface CancelledOrderRow {
  orderNumber: string;
  items: CancelledOrderItem[];
  total: number;
  cancelledAt: string;
  type: OrderType;
}

export interface CancelledOrdersSection {
  orders: CancelledOrderRow[];
  totalCount: number;
  totalValue: number;
}

// ── Section G: Payment Method Breakdown ────────────────────────────

export interface PaymentMethodRow {
  method: PaymentMethod;
  count: number;
  total: number;
  percentage: number;
}

// ── Period Comparison (Weekly/Monthly) ─────────────────────────────

export interface PeriodComparison {
  previousRevenue: number;
  previousOrders: number;
  previousExpenses: number;
  previousNet: number;
  revenueChange: number;
  ordersChange: number;
  expensesChange: number;
  netChange: number;
}

// ── Full Report Response ───────────────────────────────────────────

export interface OperationalReportResponse {
  startDate: string;
  endDate: string;
  summary: ReportSummary;
  productSales: ProductSalesSection;
  employees: EmployeeRow[];
  expenses: ExpenseSection;
  sessions: SessionRow[];
  cancelledOrders: CancelledOrdersSection;
  paymentBreakdown: PaymentMethodRow[];
  comparison: PeriodComparison | null;
}

// ── Print Report Types ───────────────────────────────────────────

export interface CashBookPrintData {
  tenantName: string;
  date: string;
  sessionInfo: string;
  income: DailyCashBook["income"];
  expenses: Expense[];
  expenseTotals: DailyCashBook["expenses"];
  summary: DailyCashBook["summary"];
}

export interface IngredientReportPrintData {
  tenantName: string;
  date: string;
  sessionInfo: string;
  categories: Array<{
    name: string;
    items: DailyInventoryItem[];
  }>;
}
