export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: 'Cash',
  CARD: 'Card',
  BANK_TRANSFER: 'Bank Transfer',
  DIGITAL_WALLET: 'Digital Wallet',
}

export const PAYMENT_METHOD_COLORS: Record<string, 'success' | 'primary' | 'secondary' | 'warning'> = {
  CASH: 'success',
  CARD: 'primary',
  BANK_TRANSFER: 'secondary',
  DIGITAL_WALLET: 'warning',
}

export const PAYMENT_METHOD_OPTIONS: { key: string; label: string }[] = [
  { key: 'CASH', label: 'Cash' },
  { key: 'CARD', label: 'Card' },
  { key: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { key: 'DIGITAL_WALLET', label: 'Digital Wallet' },
]
