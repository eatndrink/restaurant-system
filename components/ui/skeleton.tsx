'use client'

import { Skeleton as HeroUISkeleton } from '@heroui/skeleton'
import { Card, CardBody, CardHeader } from '@heroui/card'
import clsx from 'clsx'

interface SkeletonProps {
  className?: string
  isLoaded?: boolean
  children?: React.ReactNode
}

// Base skeleton wrapper
export function Skeleton({ className, isLoaded = false, children }: SkeletonProps) {
  return (
    <HeroUISkeleton isLoaded={isLoaded} className={clsx("rounded-lg", className)}>
      {children}
    </HeroUISkeleton>
  )
}

// Common skeleton patterns
export function SkeletonCard({ 
  className, 
  headerHeight = 'h-6', 
  bodyLines = 3,
  isLoaded = false 
}: {
  className?: string
  headerHeight?: string
  bodyLines?: number
  isLoaded?: boolean
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <Skeleton isLoaded={isLoaded} className={clsx("w-3/4", headerHeight)} />
      </CardHeader>
      <CardBody className="space-y-3">
        {Array.from({ length: bodyLines }).map((_, i) => (
          <Skeleton
            key={i}
            isLoaded={isLoaded}
            className={clsx(
              "h-4",
              i === bodyLines - 1 ? "w-2/3" : "w-full"
            )}
          />
        ))}
      </CardBody>
    </Card>
  )
}

export function SkeletonTable({ 
  rows = 5, 
  columns = 4,
  isLoaded = false,
  className 
}: {
  rows?: number
  columns?: number
  isLoaded?: boolean
  className?: string
}) {
  return (
    <div className={clsx("space-y-4", className)}>
      {/* Table header */}
      <div className="flex space-x-4">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton
            key={`header-${i}`}
            isLoaded={isLoaded}
            className="h-6 flex-1"
          />
        ))}
      </div>
      
      {/* Table rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={`cell-${rowIndex}-${colIndex}`}
              isLoaded={isLoaded}
              className="h-8 flex-1"
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SkeletonAvatar({ 
  size = 'md',
  isLoaded = false,
  className 
}: {
  size?: 'sm' | 'md' | 'lg'
  isLoaded?: boolean
  className?: string
}) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10', 
    lg: 'w-12 h-12'
  }
  
  return (
    <Skeleton
      isLoaded={isLoaded}
      className={clsx("rounded-full", sizeClasses[size], className)}
    />
  )
}

export function SkeletonButton({ 
  size = 'md',
  isLoaded = false,
  className 
}: {
  size?: 'sm' | 'md' | 'lg'
  isLoaded?: boolean
  className?: string
}) {
  const sizeClasses = {
    sm: 'h-8 w-16',
    md: 'h-10 w-20',
    lg: 'h-12 w-24'
  }
  
  return (
    <Skeleton
      isLoaded={isLoaded}
      className={clsx("rounded-lg", sizeClasses[size], className)}
    />
  )
}
