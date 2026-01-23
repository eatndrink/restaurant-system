import { ClipboardText, Armchair, ForkKnife, ListChecks, CreditCard } from "@phosphor-icons/react"

export interface OrderStepConfig {
    key: string
    label: string
    logicalName: string
    icon: React.ReactNode
}

export const ORDER_STEP_CONFIGS: Record<string, OrderStepConfig> = {
    ORDER_INFO: {
        key: 'order-info',
        label: 'Order',
        logicalName: 'ORDER_INFO',
        icon: <ClipboardText size={18} weight="fill" />
    },
    TABLE_SELECTION: {
        key: 'table-selection',
        label: 'Table',
        logicalName: 'TABLE_SELECTION',
        icon: <Armchair size={18} weight="fill" />
    },
    MENU_SELECTION: {
        key: 'menu-selection',
        label: 'Menu',
        logicalName: 'MENU_SELECTION',
        icon: <ForkKnife size={18} weight="fill" />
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
    ORDER_STEP_CONFIGS.ORDER_INFO,
    ORDER_STEP_CONFIGS.TABLE_SELECTION,
    ORDER_STEP_CONFIGS.MENU_SELECTION,
    ORDER_STEP_CONFIGS.SUMMARY,
    ORDER_STEP_CONFIGS.PAYMENT,
]
