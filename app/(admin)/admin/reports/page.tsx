'use client'

import { Card, CardBody } from '@heroui/card'
import { NotepadIcon } from '@phosphor-icons/react'

export default function ReportsPage() {
  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="mt-1 text-default-500">
          Detailed operational reports for daily auditing
        </p>
      </div>

      <Card shadow="sm" radius="lg">
        <CardBody className="flex flex-col items-center justify-center gap-4 py-20">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 dark:bg-primary-100/10">
            <NotepadIcon size={40} className="text-primary" weight="duotone" />
          </div>
          <div className="text-center space-y-2 max-w-md">
            <h2 className="text-xl font-semibold">Coming Soon</h2>
            <p className="text-default-500">
              Detailed daily, weekly, and monthly operational reports with
              product-level sales breakdown, employee attribution, expense
              tracking, and session reconciliation.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
