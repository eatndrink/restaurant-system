export interface OrderPricingInput {
  subtotal: number
  taxAmount?: number
  serviceCharge?: number
  deliveryCharge?: number
  discount?: number
}

export interface OrderPricingSummary {
  subtotal: number
  taxAmount: number
  serviceCharge: number
  deliveryCharge: number
  preDiscountTotal: number
  discount: number
  total: number
  subtotalCents: number
  taxAmountCents: number
  serviceChargeCents: number
  deliveryChargeCents: number
  preDiscountTotalCents: number
  discountCents: number
  totalCents: number
}

export interface DiscountValidationInput {
  discount?: number
  discountReason?: string | null
  maxDiscount?: number
}

export interface DeliveryChargeValidationInput {
  orderType: string
  deliveryCharge?: number
  required?: boolean
}

export function amountToCents(amount: number): number {
  if (!Number.isFinite(amount)) {
    return 0
  }

  return Math.round(amount * 100)
}

export function centsToAmount(cents: number): number {
  return cents / 100
}

export function normalizeCurrencyAmount(amount: number): number {
  return centsToAmount(amountToCents(amount))
}

export function isCurrencyAmount(amount: number): boolean {
  if (!Number.isFinite(amount)) {
    return false
  }

  return Math.abs(amountToCents(amount) - (amount * 100)) < 0.000001
}

export function normalizeDiscountReason(discountReason?: string | null): string | undefined {
  const trimmedReason = discountReason?.trim()
  return trimmedReason ? trimmedReason : undefined
}

export function calculateOrderPricing(input: OrderPricingInput): OrderPricingSummary {
  const subtotalCents = amountToCents(input.subtotal)
  const taxAmountCents = amountToCents(input.taxAmount ?? 0)
  const serviceChargeCents = amountToCents(input.serviceCharge ?? 0)
  const deliveryChargeCents = Math.max(0, amountToCents(input.deliveryCharge ?? 0))
  const discountCents = Math.max(0, amountToCents(input.discount ?? 0))
  const preDiscountTotalCents = subtotalCents + taxAmountCents + serviceChargeCents + deliveryChargeCents
  const totalCents = Math.max(0, preDiscountTotalCents - discountCents)

  return {
    subtotal: centsToAmount(subtotalCents),
    taxAmount: centsToAmount(taxAmountCents),
    serviceCharge: centsToAmount(serviceChargeCents),
    deliveryCharge: centsToAmount(deliveryChargeCents),
    preDiscountTotal: centsToAmount(preDiscountTotalCents),
    discount: centsToAmount(discountCents),
    total: centsToAmount(totalCents),
    subtotalCents,
    taxAmountCents,
    serviceChargeCents,
    deliveryChargeCents,
    preDiscountTotalCents,
    discountCents,
    totalCents,
  }
}

export function getDiscountValidationError(input: DiscountValidationInput): string | null {
  const discount = input.discount ?? 0
  const maxDiscount = input.maxDiscount ?? Number.POSITIVE_INFINITY
  const normalizedReason = normalizeDiscountReason(input.discountReason)

  if (!Number.isFinite(discount)) {
    return 'Discount amount is invalid'
  }

  if (discount < 0) {
    return 'Discount amount cannot be negative'
  }

  if (!isCurrencyAmount(discount)) {
    return 'Discount amount must use at most 2 decimal places'
  }

  if (discount > maxDiscount) {
    return 'Discount amount cannot exceed the order total'
  }

  if (amountToCents(discount) > 0 && !normalizedReason) {
    return 'Discount reason is required'
  }

  if (amountToCents(discount) === 0 && normalizedReason) {
    return 'Enter a discount amount or remove the reason'
  }

  return null
}

export function getDeliveryChargeValidationError(input: DeliveryChargeValidationInput): string | null {
  const deliveryCharge = input.deliveryCharge ?? 0
  const deliveryChargeCents = amountToCents(deliveryCharge)

  if (!Number.isFinite(deliveryCharge)) {
    return 'Delivery charge is invalid'
  }

  if (deliveryCharge < 0) {
    return 'Delivery charge cannot be negative'
  }

  if (!isCurrencyAmount(deliveryCharge)) {
    return 'Delivery charge must use at most 2 decimal places'
  }

  if (input.orderType !== 'DELIVERY' && deliveryChargeCents > 0) {
    return 'Delivery charge is only available for delivery orders'
  }

  if (input.orderType === 'DELIVERY' && input.required && deliveryChargeCents <= 0) {
    return 'Delivery charge is required for delivery orders'
  }

  return null
}
