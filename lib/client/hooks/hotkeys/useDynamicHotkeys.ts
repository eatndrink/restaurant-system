import { useMemo } from 'react'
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
    const map = new Map<string, string>()
    for (const item of items) {
      if (item.hotkey) {
        map.set(item.hotkey.toLowerCase(), item.id)
      }
    }
    return map
  }, [items])

  const keys = useMemo(() => {
    const keyList = Array.from(hotkeyMap.keys())
    return keyList.length > 0 ? keyList.join(', ') : ''
  }, [hotkeyMap])

  useHotkeys(keys || 'F19', (event) => {
    const pressed = event.key.toLowerCase()
    const id = hotkeyMap.get(pressed)
    if (id) onSelect(id)
  }, { enabled: enabled && keys.length > 0, enableOnFormTags: false, preventDefault: true }, [hotkeyMap, onSelect])
}
