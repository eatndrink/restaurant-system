import { NextRequest, NextResponse } from 'next/server'

import { validateRequest, createApiError } from '@/lib/server/utils/api.utils'
import { activeEmployeesQuerySchema } from '@/lib/server/validations'
import { employeeController } from '@/lib/server/controllers/employee.controller'

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    const queryParams = Object.fromEntries(searchParams.entries())
    
    const validation = validateRequest(activeEmployeesQuerySchema, queryParams)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid query parameters', validation.errors),
        { status: 400 }
      )
    }

    // Delegate to controller with validated data
    return employeeController.getActiveEmployees(request)

  } catch (error: any) {
    console.error('❌ Active employees route error:', error)
    return NextResponse.json(
      createApiError('Internal server error'),
      { status: 500 }
    )
  }
}
