import { getSalesReport } from "./sales.report.service";
import { getProductReport } from "./product.report.service";
import { getFinancialReport } from "./financial.report.service";

export const reportService = {
  getSalesReport,
  getProductReport,
  getFinancialReport,
};
