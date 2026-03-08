"use client"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { Button } from "@heroui/button"
import { PackageIcon, ArrowFatLineUpIcon } from "@phosphor-icons/react"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useIngredients } from "@/lib/client/queries/ingredient.query"
import { useStockIntakeDrawer } from "@/lib/client/hooks/inventory"
import { StockIntakeDrawer } from "@/components/pos/inventory"
import { INVENTORY_TABS, canAccessPOSTab } from "@/lib/shared/constants/navigation"
import { INGREDIENT_PERMISSIONS } from "@/lib/shared/utils/permissions"

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions()

  const visibleTabs = INVENTORY_TABS.filter(tab => {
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

  const canReadIngredients = hasPermission(INGREDIENT_PERMISSIONS.READ)
  const canRestock = canReadIngredients && hasPermission(INGREDIENT_PERMISSIONS.UPDATE)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 -ml-6 pl-6 py-2 pr-4 border border-l-transparent rounded-large bg-content1 rounded-l-none border-default-200">
          <PackageIcon size={32} weight="duotone" className="text-foreground" />
          <h1 className="text-2xl font-bold">Inventory</h1>
        </div>
        {canRestock && <InventoryStockIntakeControl />}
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

function InventoryStockIntakeControl() {
  const {
    isOpen: isStockIntakeOpen,
    onOpen: openStockIntake,
    onOpenChange: onStockIntakeChange,
    handleSubmit: handleStockIntakeSubmit,
    isSubmitting: isStockIntakeSubmitting,
  } = useStockIntakeDrawer()
  const { data: ingredientsData } = useIngredients(undefined, isStockIntakeOpen)

  return (
    <>
      <Button
        size="sm"
        variant="flat"
        color="secondary"
        radius="lg"
        startContent={<ArrowFatLineUpIcon size={16} weight="duotone" />}
        onPress={openStockIntake}
      >
        Stock Intake
      </Button>

      <StockIntakeDrawer
        isOpen={isStockIntakeOpen}
        onOpenChange={onStockIntakeChange}
        availableIngredients={ingredientsData?.ingredients ?? []}
        onSubmit={handleStockIntakeSubmit}
        isLoading={isStockIntakeSubmitting}
      />
    </>
  )
}
