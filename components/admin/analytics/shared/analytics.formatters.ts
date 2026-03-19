// ── Currency & number formatters ───────────────────────────────────

export const formatCurrency = (value: number) =>
  `₨ ${value.toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;

export const formatCompact = (value: number) => {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}₨ ${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}₨ ${(abs / 1_000).toFixed(1)}K`;
  return `${sign}₨ ${abs}`;
};

export const formatHour = (hour: number) => {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
};

export const formatDate = (val: string) => {
  const d = new Date(val + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
