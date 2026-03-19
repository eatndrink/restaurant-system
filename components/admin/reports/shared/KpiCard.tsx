'use client'

import { Card } from '@heroui/card'

interface KpiCardProps {
    title: string
    value: string
    icon: React.ReactNode
}

export function KpiCard({ title, value, icon }: KpiCardProps) {
    return (
        <Card className="dark:border-default-100 border border-transparent">
            <div className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-default-100">
                    {icon}
                </div>
                <div className="flex flex-col gap-y-1">
                    <dt className="text-small text-default-500 font-medium">{title}</dt>
                    <dd className="text-default-700 text-2xl font-semibold">{value}</dd>
                </div>
            </div>
        </Card>
    )
}
