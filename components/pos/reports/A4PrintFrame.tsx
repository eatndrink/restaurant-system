"use client"

import type { ReactElement } from 'react'

import { useCallback, useRef } from 'react'
import { createRoot } from 'react-dom/client'

export function useA4PrintFrame() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null)

  const cleanup = useCallback(() => {
    if (iframeRef.current) {
      document.body.removeChild(iframeRef.current)
      iframeRef.current = null
    }
  }, [])

  const printContent = useCallback((element: ReactElement) => {
    cleanup()

    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.left = '-9999px'
    iframe.style.top = '-9999px'
    iframe.style.width = '794px'
    iframe.style.height = '0'
    iframe.style.border = 'none'
    iframeRef.current = iframe

    document.body.appendChild(iframe)

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
    if (!iframeDoc) {
      cleanup()
      return
    }

    iframeDoc.documentElement.style.margin = '0'
    iframeDoc.documentElement.style.padding = '0'
    iframeDoc.body.style.margin = '0'
    iframeDoc.body.style.padding = '0'

    const printCssLink = iframeDoc.createElement('link')
    printCssLink.rel = 'stylesheet'
    printCssLink.href = '/print-a4.css'
    iframeDoc.head.appendChild(printCssLink)

    const mountDiv = iframeDoc.createElement('div')
    iframeDoc.body.appendChild(mountDiv)

    const root = createRoot(mountDiv)
    root.render(element)

    const handleCssLoad = () => {
      setTimeout(() => {
        iframe.contentWindow?.print()
      }, 100)
    }

    printCssLink.onload = handleCssLoad
    printCssLink.onerror = handleCssLoad

    iframe.contentWindow!.onafterprint = () => {
      root.unmount()
      cleanup()
    }

    setTimeout(() => {
      if (iframeRef.current) {
        root.unmount()
        cleanup()
      }
    }, 60000)
  }, [cleanup])

  return { printContent }
}
