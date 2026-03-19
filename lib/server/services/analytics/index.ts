import { getSalesAnalytics } from "./sales.analytics.service";
import { getProductAnalytics } from "./product.analytics.service";
import { getFinancialAnalytics } from "./financial.analytics.service";

export const analyticsService = {
  getSalesAnalytics,
  getProductAnalytics,
  getFinancialAnalytics,
};
