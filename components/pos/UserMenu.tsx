"use client"

import { useRouter } from "next/navigation"
import { Avatar } from "@heroui/avatar"
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/dropdown"
import { SignOut } from "@phosphor-icons/react"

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
        <div className="flex items-center gap-3 cursor-pointer">
          <Avatar
            src={user?.avatar || ""}
            name={userName}
            size="sm"
            showFallback
            fallback={avatarFallback}
            radius="lg"
          />
          <div className="flex flex-col items-start">
            <span className="text-sm font-medium">{userName}</span>
            <span className="text-xs text-default-500">{userRole}</span>
          </div>
        </div>
      </DropdownTrigger>
      <DropdownMenu aria-label="User menu actions">
        <DropdownItem
          key="logout"
          color="danger"
          startContent={<SignOut size={18} />}
          onPress={handleLogout}
        >
          Logout
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  )
}
