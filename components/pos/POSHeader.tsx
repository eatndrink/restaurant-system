"use client"

import { useMemo, useCallback, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { SpeakerHighIcon, SpeakerSlashIcon, ListIcon, ArrowLeftIcon, BuildingsIcon } from "@phosphor-icons/react"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Drawer, DrawerContent, DrawerBody } from "@heroui/drawer"
import { useDisclosure } from "@heroui/use-disclosure"
import { Tooltip } from "@heroui/tooltip"

import { UserMenu } from "./UserMenu"
import { ThemeToggleButton } from "./ThemeToggleButton"
import { SessionStatusControl } from "./SessionStatusControl"

import { useAuthStore } from "@/lib/client/stores"
import { useSoundPreferences } from "@/lib/client/stores/sound-preferences.store"
import { playNotificationSound } from "@/lib/client/utils/sound"
import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { POS_TABS, canAccessPOSTab } from "@/lib/shared/constants/navigation"
import { ROUTES } from "@/lib/shared/constants/routes"
import { toast } from "@/lib/client/toast"

export function POSHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission, hasAnyPermission, hasAllPermissions, isSuperAdmin } = usePermissions()
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const { currentTenant, isAssumedTenant, revertTenant } = useAuthStore()
  const soundPrefs = useSoundPreferences()
  const [isReverting, setIsReverting] = useState(false)

  const showAdminReturn = isSuperAdmin() && isAssumedTenant

  const handleReturnToAdmin = useCallback(async () => {
    setIsReverting(true)
    try {
      await revertTenant()
      toast.success('Returned to Admin', 'Tenant context cleared')
      router.push(ROUTES.ADMIN.DASHBOARD)
    } catch {
      toast.error('Error', 'Failed to return to admin panel')
      setIsReverting(false)
    }
  }, [revertTenant, router])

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
    <>
      {showAdminReturn && (
        <div className="bg-warning-50 dark:bg-warning-50/10 border-b border-warning-200 dark:border-warning-200/20">
          <div className="container flex items-center justify-between py-2">
            <div className="flex items-center gap-2 text-sm">
              <BuildingsIcon size={16} className="text-warning-600" />
              <span className="text-warning-700 dark:text-warning-500 font-medium">
                Operating as {currentTenant?.name}
              </span>
              <Chip size="sm" variant="flat" color="warning">Super Admin</Chip>
            </div>
            <Button
              size="sm"
              variant="flat"
              color="warning"
              startContent={<ArrowLeftIcon size={14} />}
              onPress={handleReturnToAdmin}
              isLoading={isReverting}
            >
              Back to Admin
            </Button>
          </div>
        </div>
      )}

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
            <Tooltip
              content={soundPrefs.enabled ? "Notifications: ON" : "Notifications: OFF"}
              delay={500}
            >
              <Button
                isIconOnly
                variant="light"
                size="sm"
                radius="lg"
                onPress={() => {
                  soundPrefs.toggleEnabled()
                  if (!soundPrefs.enabled) {
                    playNotificationSound()
                  }
                }}
              >
                {soundPrefs.enabled
                  ? <SpeakerHighIcon size={20} />
                  : <SpeakerSlashIcon size={20} className="text-default-400" />
                }
              </Button>
            </Tooltip>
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
                  {showAdminReturn && (
                    <button
                      onClick={() => {
                        onClose()
                        handleReturnToAdmin()
                      }}
                      className="flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors text-warning-600 hover:bg-warning-50 mb-2 border border-warning-200"
                    >
                      <ArrowLeftIcon size={20} />
                      <span>Back to Admin</span>
                    </button>
                  )}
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
    </>
  )
}
