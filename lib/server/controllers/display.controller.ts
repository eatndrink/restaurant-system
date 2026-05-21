import type { DisplayLoginInput } from '@/lib/server/validations/display.schema'
import type { DisplayContext } from '@/lib/shared/types'

import { NextResponse } from 'next/server'

import { displayService } from '@/lib/server/services/display.service'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { logger } from '@/lib/shared/utils/logger'

const DISPLAY_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 // 30 days in seconds

export const displayController = {
  async login(data: DisplayLoginInput) {
    try {
      const result = await displayService.validateDisplayLogin(data)

      if (!result) {
        return NextResponse.json(
          createApiError('Invalid outlet code or display PIN'),
          { status: 401 }
        )
      }

      const { token, expiresAt } = displayService.generateDisplayToken(
        result.tenantId,
        result.tenantName
      )

      const response = NextResponse.json(
        createApiResponse({
          token,
          tenantId: result.tenantId,
          tenantName: result.tenantName,
          expiresAt: expiresAt.toISOString(),
        }, 'Display authenticated')
      )

      response.cookies.set('display-token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: DISPLAY_COOKIE_MAX_AGE,
        path: '/',
      })

      return response
    } catch (error) {
      logger.error('Display login error:', error)
      return NextResponse.json(
        createApiError('Display login failed'),
        { status: 500 }
      )
    }
  },

  async getOrders(context: DisplayContext) {
    try {
      const orders = await displayService.getActiveOrdersForDisplay(context.tenantId)

      return NextResponse.json(
        createApiResponse({
          orders,
          tenantName: context.tenantName,
        })
      )
    } catch (error) {
      logger.error('Display get orders error:', error)
      return NextResponse.json(
        createApiError('Failed to fetch display orders'),
        { status: 500 }
      )
    }
  },

  async verify(context: DisplayContext) {
    return NextResponse.json(
      createApiResponse({
        tenantId: context.tenantId,
        tenantName: context.tenantName,
      }, 'Display token valid')
    )
  },
}
