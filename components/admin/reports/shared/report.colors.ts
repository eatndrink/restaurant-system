// ── Chart colors using HeroUI design tokens ────────────────────────

export const ORDER_TYPE_COLORS = [
  "hsl(var(--heroui-primary))",
  "hsl(var(--heroui-secondary))",
  "hsl(var(--heroui-warning))",
];

export const PAYMENT_COLORS: Record<string, string> = {
  CASH: "hsl(var(--heroui-success))",
  CARD: "hsl(var(--heroui-primary))",
  BANK_TRANSFER: "hsl(var(--heroui-secondary))",
  DIGITAL_WALLET: "hsl(var(--heroui-warning))",
};

export const CATEGORY_COLORS = [
  "hsl(var(--heroui-primary))",
  "hsl(var(--heroui-secondary))",
  "hsl(var(--heroui-success))",
  "hsl(var(--heroui-warning))",
  "hsl(var(--heroui-danger))",
  "hsl(212, 72%, 59%)",
  "hsl(280, 65%, 60%)",
  "hsl(160, 60%, 45%)",
  "hsl(35, 85%, 55%)",
  "hsl(340, 70%, 55%)",
];

export const INCOME_COLOR = "hsl(var(--heroui-success))";
export const EXPENSE_COLOR = "hsl(var(--heroui-danger))";
export const NET_COLOR = "hsl(var(--heroui-primary))";
