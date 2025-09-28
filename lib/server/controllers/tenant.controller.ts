import { NextResponse } from 'next/server'

import {
  CreateTenantRequest,
  UpdateTenantRequest,
  type TenantQuery,
  UpdateTenantSettingsRequest
} from '@/lib/server/validations/tenant.schema'
import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { TenantService } from '@/lib/server/services/tenant.service'

export const tenantController = {
  async getTenants(queryData: TenantQuery) {
    try {
      const result = await TenantService.getTenants(queryData)
      return NextResponse.json(createApiResponse(result, 'Tenants retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting tenants:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve tenants', error.message),
        { status: 500 }
      )
    }
  },

  async createTenant(validatedData: CreateTenantRequest) {
    try {
      const tenant = await TenantService.createTenant(validatedData)
      return NextResponse.json(
        createApiResponse(tenant, 'Outlet created successfully'),
        { status: 201 }
      )
    } catch (error: any) {
      console.error('Error creating tenant:', error)
      return NextResponse.json(
        createApiError('Failed to create outlet', error.message),
        { status: 400 }
      )
    }
  },

  async getTenantById(id: string) {
    try {
      const tenant = await TenantService.getTenantById(id)
      if (!tenant) {
        return NextResponse.json(
          createApiError('Outlet not found'),
          { status: 404 }
        )
      }
      return NextResponse.json(createApiResponse(tenant, 'Outlet retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting tenant:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve outlet', error.message),
        { status: 500 }
      )
    }
  },

  async updateTenant(id: string, validatedData: UpdateTenantRequest) {
    try {
      const tenant = await TenantService.updateTenant(id, validatedData)
      return NextResponse.json(createApiResponse(tenant, 'Outlet updated successfully'))
    } catch (error: any) {
      console.error('Error updating tenant:', error)
      return NextResponse.json(
        createApiError('Failed to update outlet', error.message),
        { status: 400 }
      )
    }
  },

  async disableTenant(id: string) {
    try {
      await TenantService.disableTenant(id)
      return NextResponse.json(createApiResponse(null, 'Outlet disabled successfully'))
    } catch (error: any) {
      console.error('Error disabling tenant:', error)
      return NextResponse.json(
        createApiError('Failed to disable outlet', error.message),
        { status: 400 }
      )
    }
  },

  async updateTenantSettings(tenantId: string, validatedData: UpdateTenantSettingsRequest) {
    try {
      const settings = await TenantService.updateTenantSettings(tenantId, validatedData)
      return NextResponse.json(createApiResponse(settings, 'Outlet settings updated successfully'))
    } catch (error: any) {
      console.error('Error updating tenant settings:', error)
      return NextResponse.json(
        createApiError('Failed to update outlet settings', error.message),
        { status: 400 }
      )
    }
  }
}
