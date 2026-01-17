import { NextRequest, NextResponse } from 'next/server'

import { activeEmployeesQuerySchema } from '@/lib/server/validations/employee.schema'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { employeeService } from '@/lib/server/services/employee.service'

export const employeeController = {
  async getActiveEmployees(request: NextRequest) {
    try {
      const { searchParams } = new URL(request.url)
      const queryParams = Object.fromEntries(searchParams.entries())
      
      // Parse and validate query parameters
      const validatedParams = activeEmployeesQuerySchema.parse(queryParams)
      
      // Use service to get active employees
      const employees = await employeeService.getActiveEmployees(validatedParams)
      
      return NextResponse.json(createApiResponse(employees, 'Active employees retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting active employees:', error)
      return NextResponse.json(
        createApiError('Failed to fetch active employees', error.message),
        { status: 500 }
      )
    }
  }
}
