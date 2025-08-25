import { z } from 'zod'

// Role form validation schema
export const roleFormSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50, 'Role name too long'),
  description: z.string().max(255, 'Description too long').optional(),
  permissionIds: z.array(z.string()).min(1, 'At least one permission is required')
})

export type RoleFormData = z.infer<typeof roleFormSchema>
