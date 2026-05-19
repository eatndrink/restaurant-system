'use client'

import type { CompleteMediaUploadRequest, MediaEntityType, PreparedMediaUpload } from '@/lib/shared/types'

import { useCallback, useEffect, useRef, useState } from 'react'

import { mediaService } from '@/lib/client/services/media.service'

function extractUploadInfo(result: any): CompleteMediaUploadRequest {
  const info = result?.info ?? result?.event?.info ?? result

  return {
    assetId: info?.asset_id ?? info?.assetId,
    publicId: info?.public_id ?? info?.publicId,
    secureUrl: info?.secure_url ?? info?.secureUrl,
    format: info?.format,
    bytes: typeof info?.bytes === 'number' ? info.bytes : undefined,
    width: typeof info?.width === 'number' ? info.width : undefined,
    height: typeof info?.height === 'number' ? info.height : undefined,
    originalFilename: info?.original_filename ?? info?.originalFilename,
    resourceType: info?.resource_type ?? info?.resourceType,
  }
}

async function deletePendingUpload(uploadId: string | null | undefined) {
  if (!uploadId) return

  try {
    await mediaService.deletePending(uploadId)
  } catch {
    // Best-effort cleanup. If this fails, server-side cleanup will retry later.
  }
}

export function useMediaUploadField({
  entityType,
  initialUrl,
  targetTenantId,
}: {
  entityType: MediaEntityType
  initialUrl?: string | null
  targetTenantId?: string | null
}) {
  const [baseUrl, setBaseUrl] = useState(initialUrl ?? null)
  const [stagedUrl, setStagedUrl] = useState<string | null>(null)
  const [stagedUploadId, setStagedUploadId] = useState<string | null>(null)
  const [preparedUpload, setPreparedUpload] = useState<PreparedMediaUpload | null>(null)
  const [removeExisting, setRemoveExisting] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)

  const previousInitialUrlRef = useRef(initialUrl ?? null)
  const committedRef = useRef(false)
  const preparedUploadIdRef = useRef<string | null>(null)
  const stagedUploadIdRef = useRef<string | null>(null)
  const successfulUploadIdRef = useRef<string | null>(null)

  useEffect(() => {
    preparedUploadIdRef.current = preparedUpload?.uploadId ?? null
  }, [preparedUpload])

  useEffect(() => {
    stagedUploadIdRef.current = stagedUploadId
  }, [stagedUploadId])

  useEffect(() => {
    if (previousInitialUrlRef.current === (initialUrl ?? null)) {
      return
    }

    const idsToCleanup = Array.from(new Set([
      preparedUploadIdRef.current,
      stagedUploadIdRef.current,
    ].filter(Boolean)))

    idsToCleanup.forEach((uploadId) => {
      void deletePendingUpload(uploadId)
    })

    previousInitialUrlRef.current = initialUrl ?? null
    successfulUploadIdRef.current = null
    committedRef.current = false
    setBaseUrl(initialUrl ?? null)
    setStagedUrl(null)
    setStagedUploadId(null)
    setPreparedUpload(null)
    setRemoveExisting(false)
  }, [initialUrl])

  useEffect(() => {
    return () => {
      if (committedRef.current) {
        return
      }

      const idsToCleanup = Array.from(new Set([
        preparedUploadIdRef.current,
        stagedUploadIdRef.current,
      ].filter(Boolean)))

      idsToCleanup.forEach((uploadId) => {
        void deletePendingUpload(uploadId)
      })
    }
  }, [])

  const displayUrl = stagedUrl ?? (removeExisting ? null : baseUrl)

  const discardChanges = useCallback(async (nextBaseUrl?: string | null) => {
    if (!committedRef.current) {
      await deletePendingUpload(preparedUploadIdRef.current)
      await deletePendingUpload(stagedUploadIdRef.current)
    }

    successfulUploadIdRef.current = null
    committedRef.current = false
    previousInitialUrlRef.current = nextBaseUrl ?? baseUrl ?? null
    setPreparedUpload(null)
    setStagedUploadId(null)
    setStagedUrl(null)
    setRemoveExisting(false)

    if (nextBaseUrl !== undefined) {
      setBaseUrl(nextBaseUrl)
    }
  }, [baseUrl])

  const prepareUpload = useCallback(async () => {
    committedRef.current = false
    successfulUploadIdRef.current = null
    setIsPreparing(true)

    try {
      await deletePendingUpload(preparedUploadIdRef.current)
      await deletePendingUpload(stagedUploadIdRef.current)

      setPreparedUpload(null)
      setStagedUploadId(null)
      setStagedUrl(null)
      setRemoveExisting(false)

      const prepared = await mediaService.prepare({ entityType, targetTenantId })
      setPreparedUpload(prepared)
    } finally {
      setIsPreparing(false)
    }
  }, [entityType, targetTenantId])

  const handleUploadSuccess = useCallback(async (result: any) => {
    const currentUploadId = preparedUploadIdRef.current
    if (!currentUploadId) return

    successfulUploadIdRef.current = currentUploadId
    setIsCompleting(true)

    try {
      const completed = await mediaService.complete(currentUploadId, extractUploadInfo(result))
      setPreparedUpload(null)
      setStagedUploadId(completed.id)
      setStagedUrl(completed.secureUrl)
      setRemoveExisting(false)
    } finally {
      setIsCompleting(false)
    }
  }, [])

  const handleWidgetClose = useCallback(async () => {
    const currentPreparedUploadId = preparedUploadIdRef.current

    if (!currentPreparedUploadId) {
      return
    }

    if (successfulUploadIdRef.current === currentPreparedUploadId) {
      return
    }

    await deletePendingUpload(currentPreparedUploadId)
    setPreparedUpload(null)
  }, [])

  const removeImage = useCallback(async () => {
    committedRef.current = false

    if (stagedUploadIdRef.current) {
      await deletePendingUpload(stagedUploadIdRef.current)
      successfulUploadIdRef.current = null
      setStagedUploadId(null)
      setStagedUrl(null)
      setPreparedUpload(null)
      setRemoveExisting(false)
      return
    }

    if (baseUrl) {
      setRemoveExisting((current) => !current)
    }
  }, [baseUrl])

  const markCommitted = useCallback(() => {
    committedRef.current = true
  }, [])

  return {
    displayUrl,
    pendingUploadId: stagedUploadId,
    removeExisting,
    preparedUpload,
    isPreparing,
    isCompleting,
    isBusy: isPreparing || isCompleting,
    hasImage: Boolean(displayUrl),
    prepareUpload,
    handleUploadSuccess,
    handleWidgetClose,
    removeImage,
    markCommitted,
    discardChanges,
  }
}
