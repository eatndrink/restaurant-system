"use client"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { BellIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"

import { UserMenu } from "./UserMenu"
import { SessionStatusControl } from "./SessionStatusControl"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { POS_TABS } from "@/lib/shared/constants/navigation"

export function POSHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission } = usePermissions()

  const handleTabChange = (key: React.Key) => {
    router.push(key.toString())
  }

  const visibleTabs = POS_TABS.filter(tab => {
    if (!tab.permission) return true
    return hasPermission(tab.permission)
  })

  const selectedTab = useMemo(() => {
    const exact = visibleTabs.find(tab => tab.href === pathname)
    if (exact) return exact.href
    const partial = visibleTabs.find(tab => pathname.startsWith(tab.href + '/'))
    return partial?.href ?? pathname
  }, [pathname, visibleTabs])

  return (
    <header className="border-b border-default-200">
      <div className="container flex items-center justify-between py-3">
        <Tabs
          aria-label="POS Navigation"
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
                    <IconComponent size={18} />
                    <span>{tab.label}</span>
                  </div>
                }
              />
            )
          })}
        </Tabs>

        <div className="flex items-center gap-3">
          <SessionStatusControl />
          <Button
            isIconOnly
            variant="light"
            size="sm"
            radius="lg"
          >
            <BellIcon size={20} />
          </Button>
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
