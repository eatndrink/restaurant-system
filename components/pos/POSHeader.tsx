"use client"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { BellIcon, ListIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"
import { Drawer, DrawerContent, DrawerBody } from "@heroui/drawer"
import { useDisclosure } from "@heroui/use-disclosure"

import { UserMenu } from "./UserMenu"
import { SessionStatusControl } from "./SessionStatusControl"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { POS_TABS } from "@/lib/shared/constants/navigation"

export function POSHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission } = usePermissions()
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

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
        {/* Mobile: Hamburger button */}
        <Button
          isIconOnly
          variant="light"
          size="sm"
          radius="lg"
          className="md:hidden"
          onPress={onOpen}
        >
          <ListIcon size={22} />
        </Button>

        {/* Desktop: Tabs navigation */}
        <div className="hidden md:block">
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
        </div>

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

      {/* Mobile navigation drawer */}
      <Drawer
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement="left"
        size="xs"
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody className="px-2 py-4">
              <nav className="flex flex-col gap-1">
                {visibleTabs.map((tab) => {
                  const IconComponent = tab.icon
                  const isActive = selectedTab === tab.href
                  return (
                    <button
                      key={tab.href}
                      onClick={() => {
                        router.push(tab.href)
                        onClose()
                      }}
                      className={`flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground font-medium"
                          : "text-foreground hover:bg-default-100"
                      }`}
                    >
                      <IconComponent size={20} />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </nav>
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </header>
  )
}
