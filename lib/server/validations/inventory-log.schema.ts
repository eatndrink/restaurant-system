import { z } from 'zod'

export const inventoryLogsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format').optional(),
  type: z.enum(['RESTOCK', 'USAGE', 'ADJUSTMENT', 'WASTE']).optional(),
  ingredientId: z.string().uuid('Invalid ingredient ID').optional(),
  sessionId: z.string().uuid('Invalid session ID').optional(),
})

export const dailyReportQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format').optional(),
  sessionId: z.string().uuid('Invalid session ID').optional(),
})

export const closeDaySchema = z.object({
  businessDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
})

export type InventoryLogsQueryInput = z.infer<typeof inventoryLogsQuerySchema>
export type DailyReportQueryInput = z.infer<typeof dailyReportQuerySchema>
export type CloseDayInput = z.infer<typeof closeDaySchema>
