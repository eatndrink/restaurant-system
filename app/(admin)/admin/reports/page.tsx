'use client'

import { Tab, Tabs } from '@heroui/tabs'
import { Select, SelectItem } from '@heroui/select'
import {
  ChartBarIcon,
  ShoppingBagIcon,
  CurrencyDollarIcon,
  StorefrontIcon,
} from '@phosphor-icons/react'

import { useReportsPage, useProductReport } from '@/lib/client/hooks/reports'
import { ReportDateFilter } from '@/components/admin/reports/ReportDateFilter'
import { SalesReport } from '@/components/admin/reports/sales'
import { ProductReport } from '@/components/admin/reports/product'
import { FinancialReport } from '@/components/admin/reports/financial'

export default function ReportsPage() {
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
  } = useReportsPage()

  const { rankMode, setRankMode } = useProductReport()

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

      <ReportDateFilter
        period={period}
        dateRange={dateRange}
        onPeriodChange={setPeriod}
        onDateRangeChange={setDateRange}
      />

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
