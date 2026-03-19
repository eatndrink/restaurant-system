'use client'

import { Card } from '@heroui/card'

interface ChartCardProps {
    title: string
    children: React.ReactNode
    className?: string
    actions?: React.ReactNode
    icon?: React.ReactNode
}

export function ChartCard({ title, children, className, actions, icon }: ChartCardProps) {
    return (
        <Card className={`dark:border-default-100 border border-transparent p-4 ${className ?? ''}`}>
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {icon}
                    <h3 className="text-small text-default-500 font-medium">{title}</h3>
                </div>
                {actions}
            </div>
            {children}
        </Card>
    )
}
