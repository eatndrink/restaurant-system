"use client"

import type { Icon } from "@phosphor-icons/react"

import { useMemo } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Tabs, Tab } from "@heroui/tabs"
import { Button, ButtonGroup } from "@heroui/button"
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown"
import { PackageIcon, ArrowFatLineUpIcon, SlidersHorizontalIcon, TrashIcon, CaretDownIcon } from "@phosphor-icons/react"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useIngredients } from "@/lib/client/queries/ingredient.query"
import { useStockIntakeDrawer, useStockAdjustDrawer, useWasteRecordDrawer } from "@/lib/client/hooks/inventory"
import { StockIntakeDrawer, StockAdjustDrawer, WasteRecordDrawer } from "@/components/pos/inventory"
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 -ml-6 pl-6 py-2 pr-4 border border-l-transparent rounded-large bg-content1 rounded-l-none border-default-200">
          <PackageIcon size={32} weight="duotone" className="text-foreground" />
          <h1 className="text-2xl font-bold">Inventory</h1>
        </div>
        <InventoryStockActions />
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

interface StockAction {
  key: string
  label: string
  icon: Icon
  onPress: () => void
}

function InventoryStockActions() {
  const { hasPermission } = usePermissions()

  const canReadIngredients = hasPermission(INGREDIENT_PERMISSIONS.READ)
  const canRestock = canReadIngredients && hasPermission(INGREDIENT_PERMISSIONS.UPDATE)
  const canAdjust = canReadIngredients && hasPermission(INGREDIENT_PERMISSIONS.ADJUST)
  const canRecordWaste = canReadIngredients && hasPermission(INGREDIENT_PERMISSIONS.WASTE)

  const stockIntake = useStockIntakeDrawer()
  const stockAdjust = useStockAdjustDrawer()
  const wasteRecord = useWasteRecordDrawer()

  const anyOpen = stockIntake.isOpen || stockAdjust.isOpen || wasteRecord.isOpen
  const { data: ingredientsData } = useIngredients(undefined, anyOpen)
  const ingredients = ingredientsData?.ingredients ?? []

  const actions: StockAction[] = [
    ...(canRestock ? [{ key: "intake", label: "Stock Intake", icon: ArrowFatLineUpIcon, onPress: stockIntake.onOpen }] : []),
    ...(canAdjust ? [{ key: "adjust", label: "Adjust Stock", icon: SlidersHorizontalIcon, onPress: stockAdjust.onOpen }] : []),
    ...(canRecordWaste ? [{ key: "waste", label: "Record Waste", icon: TrashIcon, onPress: wasteRecord.onOpen }] : []),
  ]

  if (actions.length === 0) return null

  const [primary, ...rest] = actions
  const PrimaryIcon = primary.icon

  return (
    <>
      {rest.length === 0 ? (
        <Button
          size="sm"
          variant="flat"
          color="secondary"
          radius="lg"
          startContent={<PrimaryIcon size={16} weight="duotone" />}
          onPress={primary.onPress}
        >
          {primary.label}
        </Button>
      ) : (
        <ButtonGroup variant="flat" radius="lg" size="sm">
          <Button
            color="secondary"
            startContent={<PrimaryIcon size={16} weight="duotone" />}
            onPress={primary.onPress}
          >
            {primary.label}
          </Button>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Button isIconOnly color="secondary">
                <CaretDownIcon size={16} weight="bold" />
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Stock actions">
              {rest.map((action) => {
                const ActionIcon = action.icon
                return (
                  <DropdownItem
                    key={action.key}
                    startContent={<ActionIcon size={16} />}
                    onPress={action.onPress}
                  >
                    {action.label}
                  </DropdownItem>
                )
              })}
            </DropdownMenu>
          </Dropdown>
        </ButtonGroup>
      )}

      <StockIntakeDrawer
        isOpen={stockIntake.isOpen}
        onOpenChange={stockIntake.onOpenChange}
        availableIngredients={ingredients}
        onSubmit={stockIntake.handleSubmit}
        isLoading={stockIntake.isSubmitting}
      />

      <StockAdjustDrawer
        isOpen={stockAdjust.isOpen}
        onOpenChange={stockAdjust.onOpenChange}
        availableIngredients={ingredients}
        onSubmit={stockAdjust.handleSubmit}
        isLoading={stockAdjust.isSubmitting}
      />

      <WasteRecordDrawer
        isOpen={wasteRecord.isOpen}
        onOpenChange={wasteRecord.onOpenChange}
        availableIngredients={ingredients}
        onSubmit={wasteRecord.handleSubmit}
        isLoading={wasteRecord.isSubmitting}
      />
    </>
  )
}
