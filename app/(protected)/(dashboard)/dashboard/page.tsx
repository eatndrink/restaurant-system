"use client"

import type { DashboardRecentOrder } from "@/lib/shared/types"

import Link from "next/link"
import { useCallback, useMemo } from "react"
import { HouseIcon, ReceiptIcon, WalletIcon, MoneyIcon, TableIcon, WarningCircleIcon, ClockCounterClockwiseIcon, ArrowUpIcon } from "@phosphor-icons/react"
import { Spinner } from "@heroui/spinner"
import { Card, CardBody, CardHeader } from "@heroui/card"
import { Chip } from "@heroui/chip"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"

import { useDashboardOverview } from "@/lib/client/queries/dashboard.query"
import { useFinancialVisibility } from "@/lib/client/hooks/useFinancialVisibility"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { AmountVisibilityToggle } from "@/components/pos/ui/AmountVisibilityToggle"
import { PageHeader } from "@/components/pos/ui/PageHeader"
import { ROUTES } from "@/lib/shared/constants/routes"

type MetricCardProps = {
  title: string
  value: string
  note: string
  icon: React.ReactNode
}

function formatCurrency(amount: number) {
  return `₨ ${amount.toLocaleString('en-PK')}`
}

function formatBusinessDate(dateStr: string) {
  const date = new Date(`${dateStr}T12:00:00`)

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatOrderTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getOrderTypeLabel(type: DashboardRecentOrder['type']) {
  switch (type) {
    case 'DINE_IN':
      return 'Dine in'
    case 'TAKEAWAY':
      return 'Takeaway'
    case 'DELIVERY':
      return 'Delivery'
    default:
      return type
  }
}

function getOrderStatusColor(status: DashboardRecentOrder['status']) {
  switch (status) {
    case 'COMPLETED':
      return 'success'
    case 'CANCELLED':
      return 'danger'
    case 'READY':
    case 'SERVED':
      return 'primary'
    case 'PREPARING':
    case 'CONFIRMED':
      return 'warning'
    default:
      return 'default'
  }
}

function MetricCard({ title, value, note, icon }: MetricCardProps) {
  return (
    <Card radius="lg" shadow="sm" className="border border-default-200/70">
      <CardBody className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm text-default-500">{title}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            <p className="text-xs text-default-400">{note}</p>
          </div>
          <div className="rounded-2xl bg-default-100 p-3 text-default-700">
            {icon}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

export default function DashboardPage() {
  const { isAmountVisible } = useFinancialVisibility()
  const { hasPermission } = usePermissions()
  const { data, isLoading, isFetching, error, refetch } = useDashboardOverview()

  const canViewOrders = hasPermission('orders.read')
  const canViewTables = hasPermission('tables.read')
  const canViewCashBook = hasPermission('cashbook.read')
  const canViewInventory = hasPermission('ingredients.read')
  const formatSensitiveCurrency = useCallback((amount: number) => (
    isAmountVisible ? formatCurrency(amount) : '₨ ••••••'
  ), [isAmountVisible])

  const metrics = useMemo(() => {
    if (!data) {
      return []
    }

    const cards: MetricCardProps[] = []
    const orderCount = data.orders?.total ?? data.cashBook?.snapshot.income.orderCount

    if (typeof orderCount === 'number') {
      cards.push({
        title: 'Orders In Scope',
        value: orderCount.toLocaleString('en-PK'),
        note: data.orders
          ? `${data.orders.active} active, ${data.orders.completed} completed`
          : 'Paid orders in the current cash snapshot',
        icon: <ReceiptIcon size={22} weight="duotone" />,
      })
    }

    if (data.cashBook) {
      cards.push(
        {
          title: 'Revenue',
          value: formatSensitiveCurrency(data.cashBook.snapshot.income.totalRevenue),
          note: `${data.cashBook.snapshot.income.orderCount} paid orders`,
          icon: <ArrowUpIcon size={22} weight="bold" />,
        },
        {
          title: 'Cash In Hand',
          value: formatSensitiveCurrency(data.cashBook.snapshot.summary.cashInHand),
          note: `Opening ${formatSensitiveCurrency(data.cashBook.snapshot.summary.openingCash)}`,
          icon: <WalletIcon size={22} weight="duotone" />,
        },
        {
          title: 'Expenses Logged',
          value: formatSensitiveCurrency(data.cashBook.snapshot.expenses.totalExpenses),
          note: `${data.cashBook.expenseEntryCount} entries across ${data.cashBook.distinctExpenseCategoryCount} categories`,
          icon: <MoneyIcon size={22} weight="duotone" />,
        }
      )
    }

    if (data.tables) {
      cards.push({
        title: 'Tables',
        value: `${data.tables.occupied}/${data.tables.total}`,
        note: `${data.tables.available} available, ${data.tables.attention} need attention`,
        icon: <TableIcon size={22} weight="duotone" />,
      })
    }

    if (data.inventory) {
      cards.push({
        title: 'Low Stock',
        value: data.inventory.lowStockCount.toLocaleString('en-PK'),
        note: `${data.inventory.outOfStockCount} completely out`,
        icon: <WarningCircleIcon size={22} weight="duotone" />,
      })
    }

    return cards
  }, [data, formatSensitiveCurrency])

  const quickActions = [
    canViewOrders ? { href: ROUTES.POS.ORDERS, label: 'View orders' } : null,
    canViewCashBook ? { href: ROUTES.POS.CASH_BOOK, label: 'Open cash book' } : null,
    canViewInventory ? { href: ROUTES.POS.INVENTORY_INGREDIENTS, label: 'Check stock' } : null,
    canViewOrders ? { href: ROUTES.POS.HISTORY, label: 'Review history' } : null,
    canViewTables ? { href: ROUTES.POS.TABLES, label: 'Inspect tables' } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <Spinner size="lg" label="Loading dashboard..." variant="wave" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <Card radius="lg" shadow="sm">
        <CardBody className="py-10 text-center text-danger">
          Failed to load the dashboard. Please try again later.
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<HouseIcon size={32} weight="duotone" className="text-foreground" />}
        title="Dashboard"
        onRefresh={() => refetch()}
        isRefreshing={isFetching && !isLoading}
        endContent={<AmountVisibilityToggle />}
      />

      <Card radius="lg" shadow="sm" className="border border-default-200/70 bg-content1">
        <CardBody className="gap-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Chip
                  color={data.scopeMode === 'ACTIVE_SESSION' ? 'success' : 'default'}
                  variant="flat"
                >
                  {data.scopeMode === 'ACTIVE_SESSION' ? 'Active session view' : 'Business day view'}
                </Chip>
                <Chip variant="flat" color="primary">
                  {formatBusinessDate(data.businessDate)}
                </Chip>
              </div>
              <div>
                <h2 className="text-xl font-bold">Manager snapshot</h2>
                <p className="text-sm text-default-500">
                  {data.session
                    ? `Session opened at ${formatOrderTime(data.session.openedAt)}${data.session.openedByName ? ` by ${data.session.openedByName}` : ''}.`
                    : 'No live session is open. Metrics below are grouped by the current business date.'}
                </p>
              </div>
            </div>

            {data.cashBook && (
              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-default-50 p-4 sm:min-w-[320px]">
                <div>
                  <p className="text-xs uppercase tracking-wide text-default-500">Cash in</p>
                  <p className="text-lg font-semibold text-success">
                    {formatSensitiveCurrency(data.cashBook.snapshot.summary.cashIn)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-default-500">Cash out</p>
                  <p className="text-lg font-semibold text-danger">
                    {formatSensitiveCurrency(data.cashBook.snapshot.summary.cashOut)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-default-500">Expense entries</p>
                  <p className="text-lg font-semibold">{data.cashBook.expenseEntryCount}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-default-500">Sessions covered</p>
                  <p className="text-lg font-semibold">{data.cashBook.snapshot.sessionCount ?? 0}</p>
                </div>
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      {metrics.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.title}
              title={metric.title}
              value={metric.value}
              note={metric.note}
              icon={metric.icon}
            />
          ))}
        </div>
      ) : (
        <Card radius="lg" shadow="sm">
          <CardBody className="py-10 text-center text-default-500">
            No dashboard data is available for your role yet.
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr,1fr]">
        {data.orders && (
          <Card radius="lg" shadow="sm" className="border border-default-200/70">
            <CardHeader className="pb-0">
              <div>
                <h3 className="text-lg font-semibold">Order Flow</h3>
                <p className="text-sm text-default-500">Where service is moving right now.</p>
              </div>
            </CardHeader>
            <CardBody className="gap-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="rounded-2xl bg-warning-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-warning-700">Active</p>
                  <p className="text-2xl font-bold">{data.orders.active}</p>
                </div>
                <div className="rounded-2xl bg-success-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-success-700">Completed</p>
                  <p className="text-2xl font-bold">{data.orders.completed}</p>
                </div>
                <div className="rounded-2xl bg-danger-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-danger-700">Cancelled</p>
                  <p className="text-2xl font-bold">{data.orders.cancelled}</p>
                </div>
                <div className="rounded-2xl bg-primary-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-primary-700">Total</p>
                  <p className="text-2xl font-bold">{data.orders.total}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {data.orders.statusBreakdown.map((item) => (
                  <div key={item.status} className="flex items-center justify-between rounded-xl border border-default-200 px-3 py-2">
                    <span className="text-sm text-default-600">{item.status.replaceAll('_', ' ')}</span>
                    <Chip size="sm" variant="flat" color={item.count > 0 ? 'primary' : 'default'}>
                      {item.count}
                    </Chip>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {data.cashBook && (
          <Card radius="lg" shadow="sm" className="border border-default-200/70">
            <CardHeader className="pb-0">
              <div>
                <h3 className="text-lg font-semibold">Cash Movement</h3>
                <p className="text-sm text-default-500">Operational cash view for the current scope.</p>
              </div>
            </CardHeader>
            <CardBody className="gap-4">
              <div className="space-y-3">
                {data.cashBook.paymentBreakdown.length > 0 ? (
                  data.cashBook.paymentBreakdown.map((item) => (
                    <div key={item.paymentMethod} className="flex items-center justify-between rounded-xl bg-default-50 px-3 py-2">
                      <div>
                        <p className="text-sm font-medium">{item.paymentMethod.replaceAll('_', ' ')}</p>
                        <p className="text-xs text-default-500">{item.count} paid orders</p>
                      </div>
                      <p className="font-semibold">{formatSensitiveCurrency(item.total)}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-default-300 px-3 py-6 text-center text-sm text-default-400">
                    No paid orders recorded in this scope.
                  </div>
                )}
              </div>

              <Divider />

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-default-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-default-500">Opening cash</p>
                  <p className="text-lg font-semibold">{formatSensitiveCurrency(data.cashBook.snapshot.summary.openingCash)}</p>
                </div>
                <div className="rounded-2xl bg-default-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-default-500">In register</p>
                  <p className="text-lg font-semibold">{formatSensitiveCurrency(data.cashBook.snapshot.summary.cashInHand)}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr,1fr,1fr]">
        {data.orders && (
          <Card radius="lg" shadow="sm" className="border border-default-200/70">
            <CardHeader className="pb-0">
              <div>
                <h3 className="text-lg font-semibold">Recent Orders</h3>
                <p className="text-sm text-default-500">Latest activity the manager should know about.</p>
              </div>
            </CardHeader>
            <CardBody className="gap-3">
              {data.orders.recentOrders.length > 0 ? (
                data.orders.recentOrders.map((order) => (
                  <div key={order.id} className="rounded-2xl border border-default-200 px-4 py-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{order.orderNumber}</p>
                          <Chip size="sm" variant="flat" color={getOrderStatusColor(order.status)}>
                            {order.status}
                          </Chip>
                        </div>
                        <p className="text-sm text-default-500">
                          {order.customerName || getOrderTypeLabel(order.type)}
                          {order.tableNumber ? ` • Table ${order.tableNumber}` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatSensitiveCurrency(order.total)}</p>
                        <p className="text-xs text-default-400">{formatOrderTime(order.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-default-300 px-3 py-6 text-center text-sm text-default-400">
                  No orders found in this scope.
                </div>
              )}
            </CardBody>
          </Card>
        )}

        {data.inventory && (
          <Card radius="lg" shadow="sm" className="border border-default-200/70">
            <CardHeader className="pb-0">
              <div>
                <h3 className="text-lg font-semibold">Stock Alerts</h3>
                <p className="text-sm text-default-500">Ingredients that need attention.</p>
              </div>
            </CardHeader>
            <CardBody className="gap-3">
              {data.inventory.lowStockItems.length > 0 ? (
                data.inventory.lowStockItems.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-danger-50/60 px-3 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-default-500">
                          Threshold {item.lowStockThreshold} {item.usageUnit}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${item.currentStock <= 0 ? 'text-danger' : 'text-warning-700'}`}>
                          {item.currentStock} {item.usageUnit}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-default-300 px-3 py-6 text-center text-sm text-default-400">
                  No low-stock ingredients right now.
                </div>
              )}
            </CardBody>
          </Card>
        )}

        <Card radius="lg" shadow="sm" className="border border-default-200/70">
          <CardHeader className="pb-0">
            <div>
              <h3 className="text-lg font-semibold">Quick Access</h3>
              <p className="text-sm text-default-500">Jump straight to the next management task.</p>
            </div>
          </CardHeader>
          <CardBody className="gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.href}
                as={Link}
                href={action.href}
                variant="flat"
                radius="lg"
                className="justify-start"
              >
                {action.label}
              </Button>
            ))}

            {quickActions.length === 0 && (
              <div className="rounded-xl border border-dashed border-default-300 px-3 py-6 text-center text-sm text-default-400">
                No linked actions are available for your role.
              </div>
            )}

            {data.cashBook && (
              <>
                <Divider />
                <div className="rounded-2xl bg-default-50 p-4">
                  <div className="flex items-center gap-2">
                    <ClockCounterClockwiseIcon size={18} className="text-default-600" />
                    <p className="font-medium">Expense mix</p>
                  </div>
                  <div className="mt-3 space-y-2">
                    {data.cashBook.snapshot.expenses.items.slice(0, 4).map((item) => (
                      <div key={`${item.categoryName}-${item.paymentMethod}`} className="flex items-center justify-between text-sm">
                        <span className="text-default-600">{item.categoryName}</span>
                        <span className="font-medium">{formatSensitiveCurrency(item.total)}</span>
                      </div>
                    ))}
                    {data.cashBook.snapshot.expenses.items.length === 0 && (
                      <p className="text-sm text-default-400">No expenses logged in this scope.</p>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
