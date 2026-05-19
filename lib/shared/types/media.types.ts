export type MediaEntityType = 'PRODUCT' | 'USER' | 'TENANT_LOGO'

export type MediaAssetStatus =
  | 'PENDING'
  | 'ATTACHED'
  | 'DELETE_PENDING'
  | 'DELETED'
  | 'DELETE_FAILED'

export interface MediaAsset {
  id: string
  tenantId: string | null
  uploadedById: string | null
  entityType: MediaEntityType
  entityId: string | null
  status: MediaAssetStatus
  assetId: string | null
  publicId: string | null
  secureUrl: string | null
  format: string | null
  bytes: number | null
  width: number | null
  height: number | null
  originalFilename: string | null
  resourceType: string
  attachedAt: string | null
  expiresAt: string | null
  deletedAt: string | null
  deleteError: string | null
  createdAt: string
  updatedAt: string
}

export interface PrepareMediaUploadRequest {
  entityType: MediaEntityType
  targetTenantId?: string | null
}

export interface PreparedMediaUpload {
  uploadId: string
  entityType: MediaEntityType
  folder: string
  tags: string[]
  context: string
}

export interface CompleteMediaUploadRequest {
  assetId: string
  publicId: string
  secureUrl: string
  format?: string
  bytes?: number
  width?: number
  height?: number
  originalFilename?: string
  resourceType?: string
}

export interface AttachMediaUploadRequest {
  entityType: MediaEntityType
  entityId: string
  targetTenantId?: string | null
}

export interface CleanupMediaRequest {
  limit?: number
}

export interface CleanupMediaResponse {
  expiredPendingCount: number
  retriedDeleteCount: number
}
