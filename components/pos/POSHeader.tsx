"use client"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { BellIcon, ListIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"
import { Drawer, DrawerContent, DrawerBody } from "@heroui/drawer"
import { useDisclosure } from "@heroui/use-disclosure"

import { UserMenu } from "./UserMenu"
import { ThemeToggleButton } from "./ThemeToggleButton"
import { SessionStatusControl } from "./SessionStatusControl"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { POS_TABS, canAccessPOSTab } from "@/lib/shared/constants/navigation"
import { ROUTES } from "@/lib/shared/constants/routes"

export function POSHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions()
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const visibleTabs = POS_TABS.filter(tab => {
    return canAccessPOSTab(tab, {
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
    })
  }).map((tab) => {
    if (
      tab.key === 'inventory' &&
      !hasPermission('products.read') &&
      hasPermission('ingredients.read')
    ) {
      return {
        ...tab,
        navigateTo: ROUTES.POS.INVENTORY_INGREDIENTS,
      }
    }

    return {
      ...tab,
      navigateTo: tab.href,
    }
  })

  const handleTabChange = (key: React.Key) => {
    const selectedTab = visibleTabs.find((tab) => tab.key === key)
    if (selectedTab) {
      router.push(selectedTab.navigateTo)
    }
  }

  const selectedTab = useMemo(() => {
    const exact = visibleTabs.find(tab => tab.href === pathname || tab.navigateTo === pathname)
    if (exact) return exact.key
    const partial = visibleTabs.find(tab => pathname.startsWith(tab.href + '/'))
    return partial?.key ?? pathname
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
                  key={tab.key}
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
          <ThemeToggleButton />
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
                  const isActive = selectedTab === tab.key
                  return (
                    <button
                      key={tab.key}
                      onClick={() => {
                        router.push(tab.navigateTo)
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
