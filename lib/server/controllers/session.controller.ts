import type { AuthContext } from '@/lib/server/middleware/auth.middleware'
import type { ListSessionsQueryInput, OpenSessionBodyInput } from '@/lib/server/validations/session.schema'

import { NextResponse } from 'next/server'

import { businessSessionService } from '@/lib/server/services/business-session.service'
import { createApiError, createApiResponse, getErrorStatusCode } from '@/lib/server/utils/api.utils'

export const sessionController = {
  async list(context: AuthContext, params: ListSessionsQueryInput) {
    try {
      if (!context.tenantId) {
        return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
      }

      const timezone = context.tenantSettings?.timezone || 'Asia/Karachi'
      const sessions = await businessSessionService.listSessions(context.tenantId, params, timezone)
      return NextResponse.json(createApiResponse(sessions))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async open(context: AuthContext, payload: OpenSessionBodyInput) {
    try {
      if (!context.tenantId) {
        return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
      }

      const session = await businessSessionService.openSession(context.tenantId, context.userId, payload.openingCash)
      return NextResponse.json(createApiResponse(session, 'Session opened successfully'), { status: 201 })
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async getCurrent(context: AuthContext) {
    try {
      if (!context.tenantId) {
        return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
      }

      const session = await businessSessionService.getCurrentOpenSession(context.tenantId)
      return NextResponse.json(createApiResponse(session))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async getClosePreview(context: AuthContext) {
    try {
      if (!context.tenantId) {
        return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
      }

      const timezone = context.tenantSettings?.timezone || 'Asia/Karachi'
      const preview = await businessSessionService.getClosePreview(context.tenantId, timezone)

      return NextResponse.json(createApiResponse(preview))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },

  async close(context: AuthContext) {
    try {
      if (!context.tenantId) {
        return NextResponse.json(createApiError('Tenant context required'), { status: 400 })
      }

      const timezone = context.tenantSettings?.timezone || 'Asia/Karachi'
      const result = await businessSessionService.closeCurrentSession(context.tenantId, context.userId, timezone)

      return NextResponse.json(createApiResponse(result, 'Session closed successfully'))
    } catch (error) {
      return NextResponse.json(createApiError(error), { status: getErrorStatusCode(error) })
    }
  },
}
