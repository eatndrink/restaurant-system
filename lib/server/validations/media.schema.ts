import { z } from 'zod'

export const mediaIdParamSchema = z.object({
  id: z.string().uuid('Invalid media upload ID'),
})

export const mediaEntityTypeSchema = z.enum(['PRODUCT', 'USER', 'TENANT_LOGO'])

export const prepareMediaUploadSchema = z.object({
  entityType: mediaEntityTypeSchema,
  targetTenantId: z.string().uuid('Invalid tenant ID').nullable().optional(),
})

export const mediaSignatureSchema = z.object({
  paramsToSign: z.record(z.string(), z.any()),
})

export const completeMediaUploadSchema = z.object({
  assetId: z.string().min(1, 'assetId is required'),
  publicId: z.string().min(1, 'publicId is required'),
  secureUrl: z.string().url('secureUrl must be a valid URL'),
  format: z.string().optional(),
  bytes: z.number().int().nonnegative().optional(),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  originalFilename: z.string().optional(),
  resourceType: z.string().optional(),
})

export const attachMediaUploadSchema = z.object({
  entityType: mediaEntityTypeSchema,
  entityId: z.string().uuid('Invalid entity ID'),
  targetTenantId: z.string().uuid('Invalid tenant ID').nullable().optional(),
})

export const cleanupMediaSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20).optional(),
})

export type MediaIdParam = z.infer<typeof mediaIdParamSchema>
export type PrepareMediaUploadInput = z.infer<typeof prepareMediaUploadSchema>
export type MediaSignatureInput = z.infer<typeof mediaSignatureSchema>
export type CompleteMediaUploadInput = z.infer<typeof completeMediaUploadSchema>
export type AttachMediaUploadInput = z.infer<typeof attachMediaUploadSchema>
export type CleanupMediaInput = z.infer<typeof cleanupMediaSchema>
