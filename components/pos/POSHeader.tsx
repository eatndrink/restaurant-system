"use client"

import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { Bell } from "@phosphor-icons/react"
import { Button } from "@heroui/button"

import { UserMenu } from "./UserMenu"

import { POS_TABS } from "@/lib/shared/constants/navigation"

export function POSHeader() {
  const pathname = usePathname()
  const router = useRouter()

  const handleTabChange = (key: React.Key) => {
    router.push(key.toString())
  }

  return (
    <header className="border-b border-default-200">
      <div className="container flex items-center justify-between py-3">
        <Tabs
          aria-label="POS Navigation"
          selectedKey={pathname}
          onSelectionChange={handleTabChange}
          variant="solid"
          size="sm"
          radius="lg"
          color="primary"
        >
          {POS_TABS.map((tab) => {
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

        <div className="flex items-center gap-4">
          <Button
            isIconOnly
            variant="light"
            size="sm"
            radius="lg"
          >
            <Bell size={20} />
          </Button>
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
