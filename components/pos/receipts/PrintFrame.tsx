"use client"

import type { ReactElement } from 'react'

import { useCallback, useRef } from 'react'
import { createRoot } from 'react-dom/client'

export function usePrintFrame() {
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
    iframe.style.width = '302px'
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

    // Inject print CSS
    const printCssLink = iframeDoc.createElement('link')
    printCssLink.rel = 'stylesheet'
    printCssLink.href = '/print.css'
    iframeDoc.head.appendChild(printCssLink)

    // Create mount point
    const mountDiv = iframeDoc.createElement('div')
    iframeDoc.body.appendChild(mountDiv)

    // Render React component
    const root = createRoot(mountDiv)
    root.render(element)

    // Wait for CSS and images to load, then print
    const handleCssLoad = () => {
      // Give React a tick to finish rendering
      setTimeout(() => {
        const images = Array.from(iframeDoc.querySelectorAll('img'))
        if (images.length === 0) {
          iframe.contentWindow?.print()
          return
        }

        let loaded = 0
        const total = images.length
        const onImageReady = () => {
          loaded++
          if (loaded >= total) {
            iframe.contentWindow?.print()
          }
        }

        for (const img of images) {
          if (img.complete) {
            onImageReady()
          } else {
            img.onload = onImageReady
            img.onerror = onImageReady
          }
        }

        // Fallback: print after 3s even if images haven't loaded
        setTimeout(() => {
          if (loaded < total) {
            iframe.contentWindow?.print()
          }
        }, 3000)
      }, 100)
    }

    printCssLink.onload = handleCssLoad
    // Fallback if CSS loads instantly or fails
    printCssLink.onerror = handleCssLoad

    // Cleanup after print
    iframe.contentWindow!.onafterprint = () => {
      root.unmount()
      cleanup()
    }

    // Fallback cleanup after 60s (in case onafterprint doesn't fire)
    setTimeout(() => {
      if (iframeRef.current) {
        root.unmount()
        cleanup()
      }
    }, 60000)
  }, [cleanup])

  return { printContent }
}
