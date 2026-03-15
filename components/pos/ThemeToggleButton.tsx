"use client"

import { useEffect, useState } from "react"
import { Button } from "@heroui/button"
import { MoonIcon, SunIcon } from "@phosphor-icons/react"
import { useTheme } from "next-themes"

export function ThemeToggleButton() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted ? resolvedTheme === "dark" : true
  const nextTheme = isDark ? "light" : "dark"

  return (
    <Button
      isIconOnly
      variant="light"
      size="sm"
      radius="lg"
      aria-label={mounted ? `Switch to ${nextTheme} mode` : "Toggle theme"}
      title={mounted ? `Switch to ${nextTheme} mode` : "Toggle theme"}
      isDisabled={!mounted}
      onPress={() => setTheme(nextTheme)}
    >
      {isDark ? <SunIcon size={20} /> : <MoonIcon size={20} />}
    </Button>
  )
}
