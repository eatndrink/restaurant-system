"use client"

import { ShieldSlashIcon } from "@phosphor-icons/react"
import { Card, CardBody } from "@heroui/card"

interface PermissionDeniedStateProps {
  title?: string
  description?: string
}

export function PermissionDeniedState({
  title = "Access denied",
  description = "You do not have permission to view this section.",
}: PermissionDeniedStateProps) {
  return (
    <Card radius="lg" shadow="sm" className="border border-warning-200 bg-warning-50/40">
      <CardBody className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="rounded-full bg-warning-100 p-3 text-warning-700">
          <ShieldSlashIcon size={28} weight="duotone" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mx-auto max-w-xl text-sm text-default-600">{description}</p>
        </div>
      </CardBody>
    </Card>
  )
}
