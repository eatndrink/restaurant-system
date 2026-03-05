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

export const createTableSchema = z.object({
  number: z.string().min(1, 'Table number is required'),
  name: z.string().optional(),
  hotkey: z.string().max(1).optional(),
  capacity: z.number().int().positive('Capacity must be a positive number'),
})

export const updateTableSchema = z.object({
  number: z.string().min(1).optional(),
  name: z.string().nullable().optional(),
  hotkey: z.string().max(1).nullable().optional(),
  capacity: z.number().int().positive().optional(),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'OUT_OF_ORDER']).optional(),
})

export type TableIdParam = z.infer<typeof tableIdParamSchema>
export type UpdateTableStatusInput = z.infer<typeof updateTableStatusSchema>
