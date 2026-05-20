"use client"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { BookOpenIcon } from "@phosphor-icons/react"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useAuthStore } from "@/lib/client/stores/auth.store"
import { CASH_BOOK_TABS, canAccessPOSTab } from "@/lib/shared/constants/navigation"

export default function CashBookLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions()
  const { tenantSettings } = useAuthStore()

  const visibleTabs = CASH_BOOK_TABS.filter(tab => {
    if ((tab.key === 'expenses' || tab.key === 'expense-categories') && tenantSettings?.enableExpenseTracking === false) return false

    return canAccessPOSTab(tab, {
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
    })
  })

  const selectedTab = useMemo(() => {
    const exact = visibleTabs.find(tab => tab.href === pathname)
    if (exact) return exact.href
    const partial = visibleTabs.find(tab => pathname.startsWith(tab.href + '/'))
    return partial?.href ?? pathname
  }, [pathname, visibleTabs])

  const handleTabChange = (key: React.Key) => {
    router.push(key.toString())
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 -ml-6 pl-6 py-2 pr-4 border border-l-transparent rounded-large bg-content1 rounded-l-none border-default-200">
        <BookOpenIcon size={32} weight="duotone" className="text-foreground" />
        <h1 className="text-2xl font-bold">Cash Book</h1>
      </div>

      <div className="overflow-x-auto scrollbar-hide">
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
      </div>

      {children}
    </div>
  )
}
