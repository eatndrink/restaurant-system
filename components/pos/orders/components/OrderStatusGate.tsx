"use client"

import type { OrderStatus, PaymentStatus } from "@/lib/shared/types"

import { ReactNode } from "react"

interface OrderStatusGateProps {
    children: ReactNode

    // Order status to check against
    status: OrderStatus

    // Payment status to check against (optional)
    paymentStatus?: PaymentStatus

    // Show children only when status is in this list
    allowedStatuses?: OrderStatus[]

    // Hide children when status is in this list
    blockedStatuses?: OrderStatus[]

    // Show children only when payment status is in this list
    allowedPaymentStatuses?: PaymentStatus[]

    // Hide children when payment status is in this list
    blockedPaymentStatuses?: PaymentStatus[]

    // Shorthand: hide for completed/cancelled orders (common use case)
    hideWhenFinalized?: boolean

    // Shorthand: show only for editable orders
    onlyWhenEditable?: boolean

    // Optional override for which statuses are editable
    editableStatuses?: OrderStatus[]

    // Shorthand: show only for unpaid orders
    onlyWhenUnpaid?: boolean

    // Fallback content when condition not met
    fallback?: ReactNode
}

// Finalized statuses where orders cannot be modified
const FINALIZED_STATUSES: OrderStatus[] = ["COMPLETED", "CANCELLED"]

// Unpaid payment statuses
const UNPAID_STATUSES: PaymentStatus[] = ["PENDING", "PARTIAL"]

export function OrderStatusGate({
    children,
    status,
    paymentStatus,
    allowedStatuses,
    blockedStatuses,
    allowedPaymentStatuses,
    blockedPaymentStatuses,
    hideWhenFinalized = false,
    onlyWhenEditable = false,
    editableStatuses,
    onlyWhenUnpaid = false,
    fallback = null
}: OrderStatusGateProps) {
    // Check hideWhenFinalized shorthand
    if (hideWhenFinalized && FINALIZED_STATUSES.includes(status)) {
        return <>{fallback}</>
    }

    // Check onlyWhenEditable shorthand
    if (onlyWhenEditable && editableStatuses && !editableStatuses.includes(status)) {
        return <>{fallback}</>
    }

    if (onlyWhenEditable && !editableStatuses && FINALIZED_STATUSES.includes(status)) {
        return <>{fallback}</>
    }

    // Check onlyWhenUnpaid shorthand
    if (onlyWhenUnpaid && paymentStatus && !UNPAID_STATUSES.includes(paymentStatus)) {
        return <>{fallback}</>
    }

    // Check allowedStatuses
    if (allowedStatuses && allowedStatuses.length > 0 && !allowedStatuses.includes(status)) {
        return <>{fallback}</>
    }

    // Check blockedStatuses
    if (blockedStatuses && blockedStatuses.length > 0 && blockedStatuses.includes(status)) {
        return <>{fallback}</>
    }

    // Check allowedPaymentStatuses
    if (
        allowedPaymentStatuses &&
        allowedPaymentStatuses.length > 0 &&
        paymentStatus &&
        !allowedPaymentStatuses.includes(paymentStatus)
    ) {
        return <>{fallback}</>
    }

    // Check blockedPaymentStatuses
    if (
        blockedPaymentStatuses &&
        blockedPaymentStatuses.length > 0 &&
        paymentStatus &&
        blockedPaymentStatuses.includes(paymentStatus)
    ) {
        return <>{fallback}</>
    }

    // All checks passed, render children
    return <>{children}</>
}
