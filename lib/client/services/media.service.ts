import type {
  AttachMediaUploadRequest,
  CleanupMediaRequest,
  CleanupMediaResponse,
  CompleteMediaUploadRequest,
  MediaAsset,
  PrepareMediaUploadRequest,
  PreparedMediaUpload,
} from '@/lib/shared/types'

import apiClient from '@/lib/client/api-client'
import { API_ROUTES } from '@/lib/shared/constants/routes'

export const mediaService = {
  prepare: async (data: PrepareMediaUploadRequest): Promise<PreparedMediaUpload> => {
    const response = await apiClient.post(API_ROUTES.MEDIA.PREPARE, data)
    return response.data
  },

  complete: async (id: string, data: CompleteMediaUploadRequest): Promise<MediaAsset> => {
    const response = await apiClient.post(API_ROUTES.MEDIA.COMPLETE(id), data)
    return response.data
  },

  deletePending: async (id: string): Promise<MediaAsset> => {
    const response = await apiClient.delete(API_ROUTES.MEDIA.BY_ID(id))
    return response.data
  },

  attach: async (id: string, data: AttachMediaUploadRequest): Promise<MediaAsset> => {
    const response = await apiClient.post(API_ROUTES.MEDIA.ATTACH(id), data)
    return response.data
  },

  cleanup: async (data?: CleanupMediaRequest): Promise<CleanupMediaResponse> => {
    const response = await apiClient.post(API_ROUTES.MEDIA.CLEANUP, data ?? {})
    return response.data
  },
}
