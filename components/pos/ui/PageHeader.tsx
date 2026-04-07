"use client"

import { Input } from "@heroui/input"
import { Button } from "@heroui/button"
import { Tooltip } from "@heroui/tooltip"
import { MagnifyingGlass, ArrowsClockwiseIcon } from "@phosphor-icons/react"

interface PageHeaderProps {
  icon: React.ReactNode
  title: string
  searchPlaceholder?: string
  searchQuery?: string
  onSearchChange?: (query: string) => void
  endContent?: React.ReactNode
  actionLabel?: React.ReactNode
  onAction?: () => void
  actionIcon?: React.ReactNode
  actionEndContent?: React.ReactNode
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function PageHeader({
  icon,
  title,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  endContent,
  actionLabel,
  onAction,
  actionIcon,
  actionEndContent,
  onRefresh,
  isRefreshing,
}: PageHeaderProps) {
  const showSearch = searchPlaceholder && onSearchChange

  return (
    <div className="flex items-center justify-between gap-4 mb-4">
      <div className="flex items-center gap-3 -ml-6 pl-6 py-2 pr-4 border border-l-transparent rounded-large bg-content1 rounded-l-none border-default-200">
        {icon}
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      <div className="flex items-center gap-4 flex-1 justify-end">
        {showSearch && (
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery ?? ""}
              onValueChange={onSearchChange}
              startContent={<MagnifyingGlass size={20} className="text-default-400" />}
              radius="lg"
              classNames={{
                input: "text-sm",
                inputWrapper: "bg-default-100"
              }}
            />
          </div>
        )}

        {onRefresh && (
          <Tooltip content="Refresh data" delay={500}>
            <Button
              isIconOnly
              variant="light"
              size="sm"
              radius="lg"
              isLoading={isRefreshing}
              onPress={onRefresh}
            >
              <ArrowsClockwiseIcon
                size={20}
                className={isRefreshing ? "animate-spin" : ""}
              />
            </Button>
          </Tooltip>
        )}

        {endContent}

        {actionLabel && onAction && (
          <Button
            color="primary"
            radius="lg"
            className="font-semibold"
            startContent={actionIcon}
            endContent={actionEndContent}
            onPress={onAction}
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  )
}
