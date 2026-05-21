export function formatTokenNumber(sessionSequence: number | null | undefined): string {
  return String(sessionSequence ?? 0).padStart(3, '0')
}
