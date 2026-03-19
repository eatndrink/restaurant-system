'use client'

import type { SalesKPIs } from '@/lib/shared/types'

import {
    CurrencyDollarIcon,
    ShoppingCartIcon,
    TrendUpIcon,
    CreditCardIcon,
} from '@phosphor-icons/react'

import { KpiCard, formatCurrency } from '../shared'

import { PAYMENT_METHOD_LABELS } from '@/lib/shared/constants/expense.constants'

interface SalesKPIsProps {
    kpis: SalesKPIs
}

export function SalesKPIs({ kpis }: SalesKPIsProps) {
    return (
        <dl className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
                title="Total Revenue"
                value={formatCurrency(kpis.totalRevenue)}
                icon={<CurrencyDollarIcon size={20} className="text-success" weight="duotone" />}
            />
            <KpiCard
                title="Total Orders"
                value={kpis.totalOrders.toLocaleString()}
                icon={<ShoppingCartIcon size={20} className="text-primary" weight="duotone" />}
            />
            <KpiCard
                title="Avg. Order Value"
                value={formatCurrency(kpis.averageOrderValue)}
                icon={<TrendUpIcon size={20} className="text-warning" weight="duotone" />}
            />
            <KpiCard
                title="Top Payment"
                value={kpis.topPaymentMethod
                    ? `${PAYMENT_METHOD_LABELS[kpis.topPaymentMethod.method] ?? kpis.topPaymentMethod.method}`
                    : 'N/A'}
                icon={<CreditCardIcon size={20} className="text-secondary" weight="duotone" />}
            />
        </dl>
    )
}
