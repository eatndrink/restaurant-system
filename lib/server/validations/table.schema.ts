import { z } from "zod"

const commonSchemas = {
  id: z.string().uuid('Invalid ID format - must be a valid UUID')
}

export const tableIdParamSchema = z.object({
  id: commonSchemas.id
})

export const updateTableStatusSchema = z.object({
  status: z.enum(["AVAILABLE", "OCCUPIED", "RESERVED", "CLEANING", "OUT_OF_ORDER"])
})

export type TableIdParam = z.infer<typeof tableIdParamSchema>
export type UpdateTableStatusInput = z.infer<typeof updateTableStatusSchema>
