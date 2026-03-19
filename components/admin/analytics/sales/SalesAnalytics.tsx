'use client'

import type { SalesAnalyticsResponse } from '@/lib/shared/types'

import { Spinner } from '@heroui/spinner'
import { ChartBarIcon } from '@phosphor-icons/react'

import { SalesKPIs } from './SalesKPIs'
import { RevenueTrendChart } from './RevenueTrendChart'
import { OrdersByTypeChart } from './OrdersByTypeChart'
import { PaymentBreakdownChart } from './PaymentBreakdownChart'
import { PeakHoursChart } from './PeakHoursChart'

interface SalesAnalyticsProps {
    data?: SalesAnalyticsResponse
    isLoading: boolean
}

export function SalesAnalytics({ data, isLoading }: SalesAnalyticsProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="lg" label="Loading sales data..." variant="wave" />
            </div>
        )
    }

    if (!data || data.kpis.totalOrders === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-default-100">
                    <ChartBarIcon size={32} className="text-default-400" weight="duotone" />
                </div>
                <div className="text-center">
                    <p className="text-default-700 font-medium">No data available</p>
                    <p className="text-default-400 text-small">
                        There are no orders for the selected period.
                    </p>
                </div>
            </div>
        )
    }

    const { kpis, revenueTrend, ordersByType, paymentBreakdown, peakHours } = data

    return (
        <div className="space-y-5">
            <SalesKPIs kpis={kpis} />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <RevenueTrendChart data={revenueTrend} />
                <OrdersByTypeChart data={ordersByType} />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <PaymentBreakdownChart data={paymentBreakdown} />
                <PeakHoursChart data={peakHours} />
            </div>
        </div>
    )
}
