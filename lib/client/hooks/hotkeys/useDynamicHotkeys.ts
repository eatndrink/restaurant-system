import { useMemo, useRef } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

interface HotkeyItem {
  hotkey: string | null
  id: string
}

interface UseDynamicHotkeysOptions {
  items: HotkeyItem[]
  onSelect: (id: string) => void
  enabled?: boolean
}

export function useDynamicHotkeys({
  items,
  onSelect,
  enabled = true,
}: UseDynamicHotkeysOptions) {
  const hotkeyMap = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const item of items) {
      if (item.hotkey) {
        const key = item.hotkey.toLowerCase()
        const existing = map.get(key) || []
        existing.push(item.id)
        map.set(key, existing)
      }
    }
    return map
  }, [items])

  const cycleIndexRef = useRef(new Map<string, number>())

  const keys = useMemo(() => {
    const keyList = Array.from(hotkeyMap.keys())
    return keyList.length > 0 ? keyList.join(', ') : ''
  }, [hotkeyMap])

  useHotkeys(keys || 'F19', (event) => {
    const pressed = event.key.toLowerCase()
    const ids = hotkeyMap.get(pressed)
    if (ids && ids.length > 0) {
      const currentIndex = cycleIndexRef.current.get(pressed) ?? -1
      const nextIndex = (currentIndex + 1) % ids.length
      cycleIndexRef.current.set(pressed, nextIndex)
      onSelect(ids[nextIndex])
    }
  }, { enabled: enabled && keys.length > 0, enableOnFormTags: false, preventDefault: true }, [hotkeyMap, onSelect])
}
