"use client"

import { useState } from "react"
import { Input } from "@heroui/input"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { StockLogsTab } from "@/components/pos/inventory"

export default function StockLogsPage() {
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
