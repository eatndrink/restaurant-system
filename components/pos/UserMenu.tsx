"use client"

import { useRouter } from "next/navigation"
import { Avatar } from "@heroui/avatar"
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, DropdownSection } from "@heroui/dropdown"
import { ArrowSquareOutIcon, KeyIcon, SignOutIcon } from "@phosphor-icons/react"

import { useAuthStore } from "@/lib/client/stores"
import { toast } from "@/lib/client/toast"
import { ROUTES } from "@/lib/shared/constants/routes"

export function UserMenu() {
  const router = useRouter()
  const { user, logout, isSuperAdmin, isAssumedTenant, revertTenant } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    router.push(ROUTES.AUTH.LOGIN)
  }

  const userName = user?.name || "User"
  const userRole = user?.roles?.[0]?.name || "Employee"
  const avatarFallback = userName.slice(0, 2).toUpperCase()
  const isAdminUser = isSuperAdmin()
  const settingsLabel = isAdminUser ? "Admin Settings" : "PIN Settings"
  const settingsIcon = isAdminUser ? <ArrowSquareOutIcon size={18} /> : <KeyIcon size={18} />

  const handleSettingsPress = async () => {
    if (!isAdminUser) {
      router.push(ROUTES.POS.SETTINGS)
      return
    }

    try {
      if (isAssumedTenant) {
        await revertTenant()
      }
      router.push(ROUTES.ADMIN.SETTINGS)
    } catch {
      toast.error("Navigation Failed", "Could not return to the admin portal right now.")
    }
  }

  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <Avatar
          src={user?.avatar || ""}
          name={userName}
          size="sm"
          showFallback
          fallback={avatarFallback}
          radius="lg"
          className="cursor-pointer"
          isBordered
        />
      </DropdownTrigger>
      <DropdownMenu aria-label="User menu actions">
        <DropdownSection showDivider>
          <DropdownItem key="profile" isReadOnly className="cursor-default opacity-100">
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs text-default-500">{userRole}</p>
          </DropdownItem>
        </DropdownSection>
        <DropdownSection>
          <DropdownItem
            key="settings"
            startContent={settingsIcon}
            onPress={handleSettingsPress}
          >
            {settingsLabel}
          </DropdownItem>
          <DropdownItem
            key="logout"
            color="danger"
            startContent={<SignOutIcon size={18} />}
            onPress={handleLogout}
          >
            Logout
          </DropdownItem>
        </DropdownSection>
      </DropdownMenu>
    </Dropdown>
  )
}
