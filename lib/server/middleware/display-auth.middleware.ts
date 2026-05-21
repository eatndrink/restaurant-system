import type { NextRequest } from 'next/server'
import type { DisplayContext } from '@/lib/shared/types'

import { displayService } from '@/lib/server/services/display.service'

export function withDisplayAuth(
  handler: (request: NextRequest, context: DisplayContext) => Promise<Response>
) {
  return async (request: NextRequest): Promise<Response> => {
    const token =
      request.cookies.get('display-token')?.value ||
      request.headers.get('authorization')?.substring(7)

    if (!token) {
      return new Response(
        JSON.stringify({ success: false, error: 'Display authentication required' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const payload = displayService.verifyDisplayToken(token)

    if (!payload) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid or expired display token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return handler(request, {
      tenantId: payload.tenantId,
      tenantName: payload.tenantName,
    })
  }
}
