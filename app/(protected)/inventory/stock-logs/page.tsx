"use client"

import { useState } from "react"
import { Input } from "@heroui/input"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { PermissionGate } from "@/components/auth/PermissionGate"
import { PermissionDeniedState } from "@/components/auth/PermissionDeniedState"
import { StockLogsTab } from "@/components/pos/inventory"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function StockLogsPage() {
  return (
    <PermissionGate
      permission={INGREDIENT_PERMISSIONS.READ}
      fallback={
        <PermissionDeniedState
          title="Stock logs unavailable"
          description="You need ingredient read access to review stock movement logs."
        />
      }
    >
      <StockLogsPageContent />
    </PermissionGate>
  )
}

function StockLogsPageContent() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search logs..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            startContent={<MagnifyingGlassIcon size={20} className="text-default-400" />}
            radius="lg"
            classNames={{
              input: "text-sm",
              inputWrapper: "bg-default-100"
            }}
          />
        </div>
      </div>

      <StockLogsTab searchQuery={searchQuery} />
    </div>
  )
}
