import { useState, useCallback } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

interface UseGridNavigationOptions {
  totalItems: number
  columns: number
  enabled?: boolean
  onSelect?: (index: number) => void
}

export function useGridNavigation({
  totalItems,
  columns,
  enabled = true,
  onSelect,
}: UseGridNavigationOptions) {
  const [focusedIndex, setFocusedIndex] = useState(-1)

  const isActive = enabled && totalItems > 0

  useHotkeys('right', () => {
    setFocusedIndex(prev => {
      if (prev === -1) return 0
      return prev + 1 < totalItems ? prev + 1 : prev
    })
  }, { enabled: isActive, enableOnFormTags: false, preventDefault: true })

  useHotkeys('left', () => {
    setFocusedIndex(prev => {
      if (prev === -1) return 0
      return prev - 1 >= 0 ? prev - 1 : prev
    })
  }, { enabled: isActive, enableOnFormTags: false, preventDefault: true })

  useHotkeys('down', () => {
    setFocusedIndex(prev => {
      if (prev === -1) return 0
      const next = prev + columns
      return next < totalItems ? next : prev
    })
  }, { enabled: isActive, enableOnFormTags: false, preventDefault: true })

  useHotkeys('up', () => {
    setFocusedIndex(prev => {
      if (prev === -1) return 0
      const next = prev - columns
      return next >= 0 ? next : prev
    })
  }, { enabled: isActive, enableOnFormTags: false, preventDefault: true })

  useHotkeys('enter, space', () => {
    if (focusedIndex >= 0 && focusedIndex < totalItems) {
      onSelect?.(focusedIndex)
    }
  }, { enabled: isActive && focusedIndex >= 0, enableOnFormTags: false, preventDefault: true }, [focusedIndex, totalItems, onSelect])

  const resetFocus = useCallback(() => setFocusedIndex(-1), [])

  return { focusedIndex, setFocusedIndex, resetFocus }
}
