'use client'

import type { ProductKPIs as ProductKPIsType } from '@/lib/shared/types'

import {
    PackageIcon,
    GridFourIcon,
    StackIcon,
    TagIcon,
} from '@phosphor-icons/react'

import { KpiCard } from '../shared'

interface ProductKPIsProps {
    kpis: ProductKPIsType
}

export function ProductKPIs({ kpis }: ProductKPIsProps) {
    return (
        <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
                title="Total Items Sold"
                value={kpis.totalItemsSold.toLocaleString()}
                icon={<PackageIcon size={20} className="text-primary" weight="duotone" />}
            />
            <KpiCard
                title="Unique Products"
                value={kpis.uniqueProductsSold.toLocaleString()}
                icon={<GridFourIcon size={20} className="text-secondary" weight="duotone" />}
            />
            <KpiCard
                title="Avg Items / Order"
                value={kpis.avgItemsPerOrder.toFixed(1)}
                icon={<StackIcon size={20} className="text-warning" weight="duotone" />}
            />
            <KpiCard
                title="Top Category"
                value={kpis.topCategory?.name ?? 'N/A'}
                icon={<TagIcon size={20} className="text-success" weight="duotone" />}
            />
        </dl>
    )
}
