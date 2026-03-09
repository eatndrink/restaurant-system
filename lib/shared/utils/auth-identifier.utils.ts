const AUTH_CODE_PATTERN = /^[A-Z0-9]{4,12}$/

function alphanumericUpper(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function normalizeAuthCode(value: string) {
  return alphanumericUpper(value.trim())
}

export function isValidAuthCode(value: string) {
  return AUTH_CODE_PATTERN.test(normalizeAuthCode(value))
}

export function generateAuthCode(source: string, fallback: string) {
  const sanitized = alphanumericUpper(source)

  if (sanitized.length >= 4) {
    return sanitized.slice(0, 12)
  }

  const fallbackCode = alphanumericUpper(fallback)
  return `${sanitized}${fallbackCode}`.slice(0, 12).padEnd(4, '0')
}

export const authCodePattern = AUTH_CODE_PATTERN
