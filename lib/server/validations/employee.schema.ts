import { z } from 'zod'

export const activeEmployeesQuerySchema = z.object({
  tenantId: z.string().optional(),
  includeGlobal: z.coerce.boolean().default(false),
  onlyGlobal: z.coerce.boolean().default(false), // For Super Admin login - only show global users
})

export type ActiveEmployeesQuery = z.infer<typeof activeEmployeesQuerySchema>
