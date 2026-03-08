'use client'
/* eslint-disable @next/next/no-img-element */

import type { PreparedMediaUpload } from '@/lib/shared/types'

import { useEffect, useRef } from 'react'
import { CldUploadWidget } from 'next-cloudinary'
import { Button } from '@heroui/button'

import { API_ROUTES } from '@/lib/shared/constants/routes'

function buildWidgetContext(context: string) {
  return context.split('|').reduce<Record<string, string>>((acc, pair) => {
    const [rawKey, ...rawValue] = pair.split('=')
    if (!rawKey) return acc
    acc[rawKey] = rawValue.join('=')
    return acc
  }, {})
}

function UploadWidgetAutoOpen({
  isLoading,
  open,
}: {
  isLoading?: boolean
  open: (...args: any[]) => void
}) {
  const hasOpenedRef = useRef(false)

  useEffect(() => {
    if (!isLoading && !hasOpenedRef.current) {
      hasOpenedRef.current = true
      open()
    }
  }, [isLoading, open])

  return null
}

export function ManagedImageUploadField({
  label,
  description,
  alt,
  layout = 'default',
  disabled,
  displayUrl,
  preparedUpload,
  isPreparing,
  isCompleting,
  onPrepareUpload,
  onUploadSuccess,
  onWidgetClose,
  onRemoveImage,
  removeExisting,
}: {
  label: string
  description?: string
  alt: string
  layout?: 'default' | 'compact'
  disabled?: boolean
  displayUrl: string | null
  preparedUpload: PreparedMediaUpload | null
  isPreparing: boolean
  isCompleting: boolean
  onPrepareUpload: () => Promise<void>
  onUploadSuccess: (result: any) => Promise<void>
  onWidgetClose: () => Promise<void>
  onRemoveImage: () => Promise<void>
  removeExisting: boolean
}) {
  const isBusy = disabled || isPreparing || isCompleting
  const isCompact = layout === 'compact'

  return (
    <div className={isCompact ? 'space-y-2' : 'space-y-3'}>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-tiny text-default-500">{description}</p>
        )}
      </div>

      <div
        className={
          isCompact
            ? 'flex items-center gap-3 rounded-lg border border-default-200 bg-default-50 p-3'
            : 'flex items-start gap-4 rounded-xl border border-default-200 bg-default-50 p-4'
        }
      >
        <div
          className={
            isCompact
              ? 'h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-default-100'
              : 'h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-default-100'
          }
        >
          {displayUrl ? (
            <img
              src={displayUrl}
              alt={alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-default-400">
              {isCompact ? 'No avatar' : 'No image'}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className={isCompact ? 'flex flex-wrap gap-2' : 'flex flex-col gap-2'}>
            <Button
              color="primary"
              variant="flat"
              size={isCompact ? 'sm' : 'md'}
              onPress={() => {
                void onPrepareUpload()
              }}
              isLoading={isPreparing}
              isDisabled={Boolean(isBusy)}
            >
              {displayUrl ? 'Replace Image' : 'Upload Image'}
            </Button>

            <Button
              variant={isCompact ? 'flat' : 'light'}
              size={isCompact ? 'sm' : 'md'}
              color={removeExisting ? 'success' : 'danger'}
              onPress={() => {
                void onRemoveImage()
              }}
              isDisabled={Boolean(isBusy) || (!displayUrl && !removeExisting)}
            >
              {removeExisting ? 'Restore Image' : 'Remove Image'}
            </Button>
          </div>
          <p className="text-tiny text-default-500">
            {isCompact
              ? 'Signed Cloudinary upload with automatic cleanup for unsaved changes.'
              : 'Signed Cloudinary upload. Unsaved uploads are cleaned up automatically.'}
          </p>
        </div>
      </div>

      {preparedUpload && (
        <CldUploadWidget
          key={preparedUpload.uploadId}
          signatureEndpoint={`/api${API_ROUTES.MEDIA.SIGN}`}
          options={{
            multiple: false,
            maxFiles: 1,
            resourceType: 'image',
            clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
            sources: ['local', 'camera', 'url'],
            folder: preparedUpload.folder,
            tags: preparedUpload.tags,
            context: buildWidgetContext(preparedUpload.context),
          }}
          onSuccess={(result) => {
            void onUploadSuccess(result)
          }}
          onClose={() => {
            void onWidgetClose()
          }}
        >
          {({ open, isLoading }) => (
            <UploadWidgetAutoOpen
              isLoading={isLoading}
              open={open}
            />
          )}
        </CldUploadWidget>
      )}
    </div>
  )
}
