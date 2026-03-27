"use client"

import { useCallback, useRef } from "react"
import { useHotkeys } from "react-hotkeys-hook"

interface UseFormStepKeyboardOptions {
  onContinue: () => void
  continueButtonRef?: React.RefObject<HTMLButtonElement | null>
  enabled?: boolean
}

export function useFormStepKeyboard({ onContinue, continueButtonRef, enabled = true }: UseFormStepKeyboardOptions) {
  const isFieldFocusedRef = useRef(false)

  useHotkeys('enter', () => {
    if (!isFieldFocusedRef.current) {
      onContinue()
    }
  }, { enableOnFormTags: true, enabled })

  const fieldKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      ;(e.target as HTMLElement).blur()
      setTimeout(() => continueButtonRef?.current?.focus(), 0)
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      ;(e.target as HTMLElement).blur()
      setTimeout(() => continueButtonRef?.current?.focus(), 0)
    }
  }, [continueButtonRef])

  const containerProps = {
    onFocus: useCallback((e: React.FocusEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        isFieldFocusedRef.current = true
      }
    }, []),
    onBlur: useCallback(() => {
      requestAnimationFrame(() => {
        const active = document.activeElement
        const tag = active?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          isFieldFocusedRef.current = false
        }
      })
    }, []),
  }

  return { fieldKeyDown, containerProps, isFieldFocused: isFieldFocusedRef }
}
