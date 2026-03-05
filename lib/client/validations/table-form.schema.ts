import { z } from 'zod'

export const createTableFormSchema = z.object({
  number: z.string().min(1, 'Table number is required'),
  name: z.string().optional(),
  hotkey: z.string().max(1).optional().or(z.literal('')),
  capacity: z.number().int().min(1, 'Capacity must be at least 1'),
})

export const updateTableFormSchema = z.object({
  number: z.string().min(1, 'Table number is required'),
  name: z.string().optional(),
  hotkey: z.string().max(1).optional().or(z.literal('')),
  capacity: z.number().int().min(1, 'Capacity must be at least 1'),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'OUT_OF_ORDER']),
})

export type CreateTableFormData = z.infer<typeof createTableFormSchema>
export type UpdateTableFormData = z.infer<typeof updateTableFormSchema>
