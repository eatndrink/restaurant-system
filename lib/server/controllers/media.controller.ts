import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type {
  AttachMediaUploadRequest,
  CleanupMediaRequest,
  CompleteMediaUploadRequest,
  PrepareMediaUploadRequest,
} from '@/lib/shared/types'

import { NextResponse } from 'next/server'

import { mediaService } from '@/lib/server/services/media.service'
import { createApiError, createApiResponse, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const mediaController = {
  async prepareUpload(data: PrepareMediaUploadRequest, context: AuthContext) {
    try {
      const prepared = await mediaService.prepareUpload(data, context)
      return NextResponse.json(createApiResponse(prepared, 'Upload prepared'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async signUpload(paramsToSign: Record<string, any>, context: AuthContext) {
    try {
      const signature = await mediaService.signUpload(paramsToSign, context)
      return NextResponse.json(signature)
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async completeUpload(id: string, data: CompleteMediaUploadRequest, context: AuthContext) {
    try {
      const media = await mediaService.completeUpload(id, data, context)
      return NextResponse.json(createApiResponse(media, 'Upload completed'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async deletePendingUpload(id: string, context: AuthContext) {
    try {
      const media = await mediaService.cancelPendingUpload(id, context)
      return NextResponse.json(createApiResponse(media, 'Pending upload deleted'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async attachUpload(id: string, data: AttachMediaUploadRequest, context: AuthContext) {
    try {
      const media = await mediaService.attachUploadedMedia(id, data, context)
      return NextResponse.json(createApiResponse(media, 'Upload attached'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async cleanup(data: CleanupMediaRequest, _context: AuthContext) {
    try {
      const result = await mediaService.runOpportunisticCleanup(data.limit)
      return NextResponse.json(createApiResponse(result, 'Media cleanup complete'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
