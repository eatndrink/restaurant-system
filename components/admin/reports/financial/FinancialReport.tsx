'use client'

import type { FinancialReportResponse, ReportPeriod } from '@/lib/shared/types'

import { Spinner } from '@heroui/spinner'
import { CurrencyDollarIcon } from '@phosphor-icons/react'

import { FinancialKPIs } from './FinancialKPIs'
import { IncomeExpensesChart } from './IncomeExpensesChart'
import { ExpenseBreakdownChart } from './ExpenseBreakdownChart'
import { CashFlowChart } from './CashFlowChart'

interface FinancialReportProps {
    data?: FinancialReportResponse
    isLoading: boolean
    period?: ReportPeriod
}

export function FinancialReport({ data, isLoading, period }: FinancialReportProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spinner size="lg" label="Loading financial data..." variant="wave" />
            </div>
        )
    }

    if (!data || (data.summary.totalIncome === 0 && data.summary.totalExpenses === 0)) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-default-100">
                    <CurrencyDollarIcon size={32} className="text-default-400" weight="duotone" />
                </div>
                <div className="text-center">
                    <p className="text-default-700 font-medium">No financial data available</p>
                    <p className="text-default-400 text-small">
                        There is no income or expense data for the selected period.
                    </p>
                </div>
            </div>
        )
    }

    const { summary, comparison, trend, expenseBreakdown, dailyCashFlow } = data
    const showSpark = period === 'this_week' && summary.dailyIncomeSpark.length >= 2

    return (
        <div className="space-y-5">
            <FinancialKPIs summary={summary} comparison={comparison} showSpark={showSpark} />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                <IncomeExpensesChart data={trend} />
                <ExpenseBreakdownChart data={expenseBreakdown} />
            </div>

            <CashFlowChart data={dailyCashFlow} />
        </div>
    )
}
