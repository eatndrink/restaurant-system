import { logger } from '@/lib/shared/utils/logger'

const DEFAULT_TIMEZONE = 'Asia/Karachi'

function resolveTimezone(timezone: string): string {
  if (!timezone) {
    logger.warn('Empty timezone provided, falling back to', DEFAULT_TIMEZONE)
    return DEFAULT_TIMEZONE
  }
  return timezone
}

function getOffsetMinutes(date: Date, timezone: string): number {
  const utcFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  })
  const tzFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  })

  const utcParts = Object.fromEntries(
    utcFormatter.formatToParts(date)
      .filter(p => p.type !== 'literal')
      .map(p => [p.type, parseInt(p.value)])
  )
  const tzParts = Object.fromEntries(
    tzFormatter.formatToParts(date)
      .filter(p => p.type !== 'literal')
      .map(p => [p.type, parseInt(p.value)])
  )

  // Both utcTimeAsMs and tzTimeAsMs represent the same wall-clock time interpreted in UTC and the target timezone, respectively.
  const utcTimeAsMs = Date.UTC(utcParts.year, utcParts.month - 1, utcParts.day, utcParts.hour, utcParts.minute, utcParts.second)
  const tzTimeAsMs = Date.UTC(tzParts.year, tzParts.month - 1, tzParts.day, tzParts.hour, tzParts.minute, tzParts.second)

  return (tzTimeAsMs - utcTimeAsMs) / 60_000
}

export function getBusinessDateStr(timezone: string): string {
  return getDateStrInTimezone(new Date(), timezone)
}

export function getDateStrInTimezone(date: Date, timezone: string): string {
  const tz = resolveTimezone(timezone)
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date)
  } catch {
    logger.error('Invalid timezone:', tz)
    return date.toISOString().split('T')[0]
  }
}

export function getStartOfBusinessDay(timezone: string): Date {
  return getBusinessDayRange(getBusinessDateStr(timezone), timezone).start
}

export function getBusinessDayRange(dateStr: string, timezone: string): { start: Date; end: Date } {
  const tz = resolveTimezone(timezone)
  try {
    const [year, month, day] = dateStr.split('-').map(Number)

    // Create a Date near the target date to get the correct offset for THAT date
    // (handles DST transitions correctly)
    const probe = new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
    const offsetMin = getOffsetMinutes(probe, tz)

    const startUtcMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) - offsetMin * 60_000
    const endUtcMs = Date.UTC(year, month - 1, day, 23, 59, 59, 999) - offsetMin * 60_000

    return {
      start: new Date(startUtcMs),
      end: new Date(endUtcMs)
    }
  } catch {
    logger.error('Invalid date or timezone:', dateStr, tz)
    return {
      start: new Date(`${dateStr}T00:00:00.000Z`),
      end: new Date(`${dateStr}T23:59:59.999Z`)
    }
  }
}

export function formatOrderNumber(orderCount: number, timezone: string): string {
  const dateStr = getBusinessDateStr(timezone).replace(/-/g, '')
  return `ORD-${dateStr}-${(orderCount + 1).toString().padStart(3, '0')}`
}
