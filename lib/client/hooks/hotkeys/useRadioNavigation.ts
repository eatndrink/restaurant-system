import { useHotkeys } from 'react-hotkeys-hook'

interface UseRadioNavigationOptions<T extends string> {
  options: T[]
  currentValue: T | undefined
  onValueChange: (value: T) => void
  enabled?: boolean
  disabledOptions?: T[]
}

export function useRadioNavigation<T extends string>({
  options,
  currentValue,
  onValueChange,
  enabled = true,
  disabledOptions = [],
}: UseRadioNavigationOptions<T>) {
  const availableOptions = options.filter(o => !disabledOptions.includes(o))

  useHotkeys('down', () => {
    if (availableOptions.length === 0) return
    const currentIndex = currentValue ? availableOptions.indexOf(currentValue) : -1
    const nextIndex = currentIndex + 1 < availableOptions.length ? currentIndex + 1 : 0
    onValueChange(availableOptions[nextIndex])
  }, { enabled: enabled && availableOptions.length > 0, enableOnFormTags: false, preventDefault: true }, [currentValue, availableOptions, onValueChange])

  useHotkeys('up', () => {
    if (availableOptions.length === 0) return
    const currentIndex = currentValue ? availableOptions.indexOf(currentValue) : -1
    const nextIndex = currentIndex - 1 >= 0 ? currentIndex - 1 : availableOptions.length - 1
    onValueChange(availableOptions[nextIndex])
  }, { enabled: enabled && availableOptions.length > 0, enableOnFormTags: false, preventDefault: true }, [currentValue, availableOptions, onValueChange])
}
