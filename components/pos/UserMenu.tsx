"use client"

import { useRouter } from "next/navigation"
import { Avatar } from "@heroui/avatar"
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, DropdownSection } from "@heroui/dropdown"
import { GearIcon, SignOutIcon } from "@phosphor-icons/react"

import { useAuthStore } from "@/lib/client/stores"
import { ROUTES } from "@/lib/shared/constants/routes"

export function UserMenu() {
  const router = useRouter()
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    await logout()
    router.push(ROUTES.AUTH.LOGIN)
  }

  const userName = user?.name || "User"
  const userRole = user?.roles?.[0]?.name || "Employee"
  const avatarFallback = userName.slice(0, 2).toUpperCase()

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
            startContent={<GearIcon size={18} />}
            onPress={() => router.push(ROUTES.POS.SETTINGS)}
          >
            Settings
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
