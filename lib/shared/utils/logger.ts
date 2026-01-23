/**
 * Environment-based logger utility
 *
 * Logs to console in development, suppressed in production
 * Use this instead of direct console.log/console.error calls
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug'

const isDevelopment = process.env.NODE_ENV === 'development'

const shouldLog = (level: LogLevel): boolean => {
  // Always log errors, even in production
  if (level === 'error') return true

  // Other logs only in development
  return isDevelopment
}

export const logger = {
  info: (...args: any[]) => {
    if (shouldLog('info')) {
      console.log(...args)
    }
  },

  warn: (...args: any[]) => {
    if (shouldLog('warn')) {
      console.warn(...args)
    }
  },

  error: (...args: any[]) => {
    if (shouldLog('error')) {
      console.error(...args)
    }
  },

  debug: (...args: any[]) => {
    if (shouldLog('debug')) {
      console.debug(...args)
    }
  },

  /**
   * Performance timing - only in development
   */
  time: (label: string) => {
    if (isDevelopment) {
      console.time(label)
    }
  },

  timeEnd: (label: string) => {
    if (isDevelopment) {
      console.timeEnd(label)
    }
  },

  /**
   * Grouped logs - only in development
   */
  group: (label: string) => {
    if (isDevelopment) {
      console.group(label)
    }
  },

  groupEnd: () => {
    if (isDevelopment) {
      console.groupEnd()
    }
  }
}
