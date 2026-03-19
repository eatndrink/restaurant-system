'use client'

import type { ProductAnalyticsResponse } from '@/lib/shared/types'

import { Spinner } from '@heroui/spinner'
import { ShoppingBagIcon } from '@phosphor-icons/react'

import { ProductKPIs } from './ProductKPIs'
import { TopSellersChart } from './TopSellersChart'
import { CategoryBreakdownChart } from './CategoryBreakdownChart'
import { BottomSellersChart } from './BottomSellersChart'

type RankMode = 'quantity' | 'revenue'

interface ProductAnalyticsProps {
    data?: ProductAnalyticsResponse
    isLoading: boolean
    rankMode: RankMode
    onRankModeChange: (mode: RankMode) => void
}

export function ProductAnalytics({ data, isLoading, rankMode, onRankModeChange }: ProductAnalyticsProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="lg" label="Loading product data..." variant="wave" />
            </div>
        )
    }

    if (!data || (data.topSellers.length === 0 && data.categoryBreakdown.length === 0)) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-default-100">
                    <ShoppingBagIcon size={32} className="text-default-400" weight="duotone" />
                </div>
                <div className="text-center">
                    <p className="text-default-700 font-medium">No product data available</p>
                    <p className="text-default-400 text-small">
                        There are no orders with product data for the selected period.
                    </p>
                </div>
            </div>
        )
    }

    const { kpis, topSellers, bottomSellers, categoryBreakdown } = data

    return (
        <div className="space-y-5">
            <ProductKPIs kpis={kpis} />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <TopSellersChart
                    data={topSellers}
                    rankMode={rankMode}
                    onRankModeChange={onRankModeChange}
                />
                <CategoryBreakdownChart data={categoryBreakdown} />
            </div>

            <BottomSellersChart
                bottomSellers={bottomSellers}
                categoryBreakdown={categoryBreakdown}
            />
        </div>
    )
}
