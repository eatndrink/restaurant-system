import { z } from 'zod'

export const listSessionsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format').optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format').optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format').optional(),
  status: z.enum(['OPEN', 'CLOSED']).optional(),
})

export const openSessionBodySchema = z.object({
  openingCash: z.coerce.number().min(0, 'Opening cash cannot be negative').default(0),
})

export type ListSessionsQueryInput = z.infer<typeof listSessionsQuerySchema>
export type OpenSessionBodyInput = z.infer<typeof openSessionBodySchema>
