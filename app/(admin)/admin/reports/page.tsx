'use client'

import type { RangeValue } from '@react-types/shared'
import type { DateValue } from '@internationalized/date'
import type { ReportPeriod } from '@/lib/shared/types'

import { useState, useEffect } from 'react'
import { Tab, Tabs } from '@heroui/tabs'
import { Select, SelectItem } from '@heroui/select'
import {
  ChartBarIcon,
  ShoppingBagIcon,
  CurrencyDollarIcon,
  StorefrontIcon,
} from '@phosphor-icons/react'

import { useAuthStore } from '@/lib/client/stores/auth.store'
import { useTenants } from '@/lib/client/queries/tenant.query'
import { useSalesReport, useProductReport, useFinancialReport } from '@/lib/client/queries/report.query'
import { ReportDateFilter, getPresetRange } from '@/components/admin/reports/ReportDateFilter'
import { SalesReport } from '@/components/admin/reports/SalesReport'
import { ProductReport } from '@/components/admin/reports/ProductReport'
import { FinancialReport } from '@/components/admin/reports/FinancialReport'

function dateValueToString(dv: DateValue): string {
  return dv.toString()
}

export default function ReportsPage() {
  const { isSuperAdmin, currentTenant } = useAuthStore()
  const isSuper = isSuperAdmin()

  // Tenant selector state (super admins only)
  const [selectedTenantId, setSelectedTenantId] = useState<string>('')
  const tenantsQuery = useTenants({ isActive: true, limit: 100 }, isSuper)

  // Auto-select first tenant for super admin or use currentTenant
  useEffect(() => {
    if (isSuper && tenantsQuery.data?.tenants?.length && !selectedTenantId) {
      setSelectedTenantId(tenantsQuery.data.tenants[0].id)
    } else if (!isSuper && currentTenant?.id && !selectedTenantId) {
      setSelectedTenantId(currentTenant.id)
    }
  }, [isSuper, tenantsQuery.data, currentTenant, selectedTenantId])

  const [activeTab, setActiveTab] = useState('sales')
  const [period, setPeriod] = useState<ReportPeriod>('this_month')
  const [dateRange, setDateRange] = useState<RangeValue<DateValue>>(() => getPresetRange('this_month'))

  const startDate = dateValueToString(dateRange.start)
  const endDate = dateValueToString(dateRange.end)

  const resolvedTenantId = isSuper ? selectedTenantId : undefined

  const salesQuery = useSalesReport(
    {
      period,
      startDate: period === 'custom' ? startDate : undefined,
      endDate: period === 'custom' ? endDate : undefined,
      ...(resolvedTenantId ? { tenantId: resolvedTenantId } : {}),
    },
    activeTab === 'sales' && (isSuper ? !!selectedTenantId : true)
  )

  const productQuery = useProductReport(
    {
      period,
      startDate: period === 'custom' ? startDate : undefined,
      endDate: period === 'custom' ? endDate : undefined,
      ...(resolvedTenantId ? { tenantId: resolvedTenantId } : {}),
    },
    activeTab === 'products' && (isSuper ? !!selectedTenantId : true)
  )

  const financialQuery = useFinancialReport(
    {
      period,
      startDate: period === 'custom' ? startDate : undefined,
      endDate: period === 'custom' ? endDate : undefined,
      ...(resolvedTenantId ? { tenantId: resolvedTenantId } : {}),
    },
    activeTab === 'financial' && (isSuper ? !!selectedTenantId : true)
  )

  return (
    <div className="space-y-3">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="mt-1 text-default-500">
            Insights and performance metrics
          </p>
        </div>

        {/* Tenant selector for super admins */}
        {isSuper && (
          <Select
            aria-label="Select outlet"
            placeholder="Select outlet"
            size="sm"
            radius="lg"
            variant="flat"
            selectedKeys={selectedTenantId ? [selectedTenantId] : []}
            onSelectionChange={(keys) => {
              const key = Array.from(keys)[0] as string
              if (key) setSelectedTenantId(key)
            }}
            isLoading={tenantsQuery.isLoading}
            startContent={<StorefrontIcon size={16} weight="duotone" className="text-default-400" />}
            className="w-56"
            classNames={{ trigger: 'dark:border-default-100 border border-transparent' }}
          >
            {(tenantsQuery.data?.tenants ?? []).map((tenant) => (
              <SelectItem key={tenant.id}>{tenant.name}</SelectItem>
            ))}
          </Select>
        )}
      </div>

      {/* Date Filter */}
      <ReportDateFilter
        period={period}
        dateRange={dateRange}
        onPeriodChange={setPeriod}
        onDateRangeChange={setDateRange}
      />

      {/* Report Tabs */}
      <Tabs
        aria-label="Report sections"
        selectedKey={activeTab}
        onSelectionChange={(key) => setActiveTab(key as string)}
        color="primary"
        variant="solid"
      >
        <Tab
          key="sales"
          title={
            <div className="flex items-center gap-2">
              <ChartBarIcon size={18} weight="duotone" />
              <span>Sales & Revenue</span>
            </div>
          }
        >
          <div className="pt-4">
            <SalesReport
              data={salesQuery.data}
              isLoading={salesQuery.isLoading}
            />
          </div>
        </Tab>

        <Tab
          key="products"
          title={
            <div className="flex items-center gap-2">
              <ShoppingBagIcon size={18} weight="duotone" />
              <span>Product Performance</span>
            </div>
          }
        >
          <div className="pt-4">
            <ProductReport
              data={productQuery.data}
              isLoading={productQuery.isLoading}
            />
          </div>
        </Tab>

        <Tab
          key="financial"
          title={
            <div className="flex items-center gap-2">
              <CurrencyDollarIcon size={18} weight="duotone" />
              <span>Financial Summary</span>
            </div>
          }
        >
          <div className="pt-4">
            <FinancialReport
              data={financialQuery.data}
              isLoading={financialQuery.isLoading}
              period={period}
            />
          </div>
        </Tab>
      </Tabs>
    </div>
  )
}
