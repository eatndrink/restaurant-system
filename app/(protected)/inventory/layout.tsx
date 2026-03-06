"use client"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { PackageIcon } from "@phosphor-icons/react"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { INVENTORY_TABS } from "@/lib/shared/constants/navigation"

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission } = usePermissions()

  const visibleTabs = INVENTORY_TABS.filter(tab => {
    if (!tab.permission) return true
    return hasPermission(tab.permission)
  })

  const selectedTab = useMemo(() => {
    const exact = visibleTabs.find(tab => tab.href === pathname)
    if (exact) return exact.href
    return visibleTabs[0]?.href ?? pathname
  }, [pathname, visibleTabs])

  const handleTabChange = (key: React.Key) => {
    router.push(key.toString())
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 -ml-6 pl-6 py-2 pr-4 border border-l-transparent rounded-large bg-content1 rounded-l-none border-default-200">
        <PackageIcon size={32} weight="duotone" className="text-foreground" />
        <h1 className="text-2xl font-bold">Inventory</h1>
      </div>

      <Tabs
        selectedKey={selectedTab}
        onSelectionChange={handleTabChange}
        variant="solid"
        size="sm"
        radius="lg"
        color="primary"
      >
        {visibleTabs.map((tab) => {
          const IconComponent = tab.icon
          return (
            <Tab
              key={tab.href}
              title={
                <div className="flex items-center gap-2">
                  <IconComponent size={16} />
                  <span>{tab.label}</span>
                </div>
              }
            />
          )
        })}
      </Tabs>

      {children}
    </div>
  )
}
