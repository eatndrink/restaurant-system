export interface Tenant {
  id: string
  name: string
  slug: string
  loginCode: string
  address: string
  phone: string
  email: string | null
  logo: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface TenantSettings {
  id: string
  tenantId: string
  currency: string
  timezone: string
  taxRate: number
  serviceCharge: number
  autoCloseOrder: boolean
  allowDiscount: boolean
  maxDiscountPercent: number
  workflowTemplate: "SIMPLE" | "STANDARD" | "DELIVERY_FOCUSED" | "CUSTOM" | "SELF_SERVICE"
  orderLockStatus: "CONFIRMED" | "PREPARING" | "READY" | "SERVED" | "COMPLETED"
  receiptHeader: string | null
  receiptFooter: string | null
  receiptLogoUrl: string | null
  enableRealtimeOrders: boolean
  enablePWAPrompt: boolean
  enableTableManagement: boolean
  enableExpenseTracking: boolean
  enableSelfServiceDisplay: boolean
  displayPin?: string | null
  defaultPrepTime: number
  queueIncrement: number
  maxQueueAdd: number
  maxWaitTime: number
}

export interface CreateTenantRequest {
  name: string
  slug: string
  loginCode: string
  address: string
  phone: string
  currency: string
  taxRate: number
  email?: string
  logo?: string
}

export interface UpdateTenantRequest extends Partial<CreateTenantRequest> {
  isActive?: boolean
}
