import { z } from 'zod'

export const activeEmployeesQuerySchema = z.object({
  tenantId: z.string().optional(),
  includeGlobal: z.coerce.boolean().default(false),
})

export type ActiveEmployeesQuery = z.infer<typeof activeEmployeesQuerySchema>
