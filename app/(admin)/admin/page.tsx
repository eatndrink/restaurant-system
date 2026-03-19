'use client'

import { Tab, Tabs } from '@heroui/tabs'
import { Select, SelectItem } from '@heroui/select'
import {
  ChartBarIcon,
  ShoppingBagIcon,
  CurrencyDollarIcon,
  StorefrontIcon,
} from '@phosphor-icons/react'

import { useAuthStore } from '@/lib/client/stores/auth.store'
import { useAnalyticsPage, useProductAnalytics } from '@/lib/client/hooks/analytics'
import { AnalyticsDateFilter } from '@/components/admin/analytics/AnalyticsDateFilter'
import { SalesAnalytics } from '@/components/admin/analytics/sales'
import { ProductAnalytics } from '@/components/admin/analytics/product'
import { FinancialAnalytics } from '@/components/admin/analytics/financial'

export default function AdminDashboard() {
  const { user, isSuperAdmin } = useAuthStore()

  const {
    isSuper,
    selectedTenantId,
    setSelectedTenantId,
    tenantsQuery,
    activeTab,
    setActiveTab,
    period,
    setPeriod,
    dateRange,
    setDateRange,
    salesQuery,
    productQuery,
    financialQuery,
  } = useAnalyticsPage()

  const { rankMode, setRankMode } = useProductAnalytics()

  return (
    <div className="space-y-3">
      {/* Welcome Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-1 text-default-500">
            {isSuperAdmin() ?
              'Super Administrator Dashboard' :
              `${user?.roles?.[0]?.name || 'User'} Dashboard`
            }
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isSuperAdmin() && (
            <div className="px-3 py-1 text-sm font-medium rounded-full bg-warning-100 text-warning-800">
              Super Admin
            </div>
          )}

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
      </div>

      <AnalyticsDateFilter
        period={period}
        dateRange={dateRange}
        onPeriodChange={setPeriod}
        onDateRangeChange={setDateRange}
      />

      <Tabs
        aria-label="Analytics sections"
        selectedKey={activeTab}
        onSelectionChange={(key) => setActiveTab(key as string)}
        color="primary"
        variant="solid"
        radius='lg'
        size='sm'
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
            <SalesAnalytics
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
            <ProductAnalytics
              data={productQuery.data}
              isLoading={productQuery.isLoading}
              rankMode={rankMode}
              onRankModeChange={setRankMode}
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
            <FinancialAnalytics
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
