import { ReactNode } from "react";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  /** Delta string like "+12%" or "-3" */
  delta?: string;
  /** Direction for delta arrow */
  trend?: "up" | "down" | "flat";
  /** Optional supporting text under value */
  hint?: string;
  /** Optional content rendered at the bottom (e.g. mini progress bar) */
  footer?: ReactNode;
  /** Optional accent color class for the icon background */
  accent?: "primary" | "emerald" | "amber" | "rose" | "violet";
}

const accentMap: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  trend = "flat",
  hint,
  footer,
  accent = "primary",
}: StatCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor =
    trend === "up"
      ? "text-emerald-600 dark:text-emerald-400"
      : trend === "down"
      ? "text-rose-600 dark:text-rose-400"
      : "text-muted-foreground";

  return (
    <div className="group rounded-2xl border border-border/60 bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_12px_28px_-10px_rgba(10,85,184,0.18)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-foreground tabular-nums leading-none">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-[12px] text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${accentMap[accent]}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {delta && (
        <div className={`mt-3 inline-flex items-center gap-1 text-[12px] font-semibold ${trendColor}`}>
          <TrendIcon className="h-3.5 w-3.5" />
          {delta}
        </div>
      )}
      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}