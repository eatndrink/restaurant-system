import { ClipboardText, ForkKnife, UserList, ListChecks, CreditCard } from "@phosphor-icons/react"

export interface OrderStepConfig {
    key: string
    label: string
    logicalName: string
    icon: React.ReactNode
}

export const ORDER_STEP_CONFIGS: Record<string, OrderStepConfig> = {
    ORDER_TYPE: {
        key: 'order-type',
        label: 'Type',
        logicalName: 'ORDER_TYPE',
        icon: <ClipboardText size={18} weight="fill" />
    },
    MENU_SELECTION: {
        key: 'menu-selection',
        label: 'Menu',
        logicalName: 'MENU_SELECTION',
        icon: <ForkKnife size={18} weight="fill" />
    },
    CUSTOMER_DETAILS: {
        key: 'customer-details',
        label: 'Details',
        logicalName: 'CUSTOMER_DETAILS',
        icon: <UserList size={18} weight="fill" />
    },
    SUMMARY: {
        key: 'summary',
        label: 'Summary',
        logicalName: 'SUMMARY',
        icon: <ListChecks size={18} weight="fill" />
    },
    PAYMENT: {
        key: 'payment',
        label: 'Payment',
        logicalName: 'PAYMENT',
        icon: <CreditCard size={18} weight="fill" />
    },
}

export const ALL_ORDER_STEPS: OrderStepConfig[] = [
    ORDER_STEP_CONFIGS.ORDER_TYPE,
    ORDER_STEP_CONFIGS.MENU_SELECTION,
    ORDER_STEP_CONFIGS.CUSTOMER_DETAILS,
    ORDER_STEP_CONFIGS.SUMMARY,
    ORDER_STEP_CONFIGS.PAYMENT,
]
