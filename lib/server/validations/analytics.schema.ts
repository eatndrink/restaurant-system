import { z } from "zod";

const analyticsPeriodSchema = z.enum([
  "today",
  "this_week",
  "this_month",
  "this_year",
  "custom",
]);
const analyticsGranularitySchema = z.enum([
  "daily",
  "weekly",
  "monthly",
  "yearly",
]);

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

export const analyticsQuerySchema = z
  .object({
    period: analyticsPeriodSchema.default("this_month"),
    startDate: dateStringSchema.optional(),
    endDate: dateStringSchema.optional(),
    granularity: analyticsGranularitySchema.optional(),
    tenantId: z.string().uuid().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.period === "custom") {
      if (!data.startDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Start date is required for custom period",
          path: ["startDate"],
        });
      }
      if (!data.endDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "End date is required for custom period",
          path: ["endDate"],
        });
      }
      if (data.startDate && data.endDate && data.startDate > data.endDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Start date must be before end date",
          path: ["startDate"],
        });
      }
    }
  });

export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
