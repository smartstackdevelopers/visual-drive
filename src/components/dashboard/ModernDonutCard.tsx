import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LucideIcon, ChevronRight } from "lucide-react";

export interface DonutDataItem {
  name: string;
  value: number;
  color: string;
  subtext?: string;
  icon?: LucideIcon;
}

interface ModernDonutCardProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "outline" | "destructive";
  centerValue: string | number;
  centerLabel: string;
  data: DonutDataItem[];
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function ModernDonutCard({
  title,
  subtitle,
  icon: Icon,
  badge,
  badgeVariant = "secondary",
  centerValue,
  centerLabel,
  data,
  actionLabel,
  onAction,
  className = "",
}: ModernDonutCardProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Filter items with value > 0
  const validData = data.filter((d) => d.value > 0);
  const totalValue = validData.reduce((acc, curr) => acc + curr.value, 0);

  // Custom sleek tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as DonutDataItem;
      const percentage = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : 0;
      return (
        <div className="rounded-xl border border-border/80 bg-card/98 px-3.5 py-2.5 shadow-xl backdrop-blur-md text-xs">
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="font-semibold text-foreground">{item.name}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4 font-mono">
            <span className="text-muted-foreground">Volume:</span>
            <span className="font-bold text-foreground">
              {typeof item.value === "number" && item.value >= 1000 ? item.value.toLocaleString() : item.value}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4 text-[11px] text-muted-foreground mt-0.5">
            <span>Share:</span>
            <span className="font-semibold text-primary">{percentage}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={`rounded-3xl border border-border/70 bg-card/95 shadow-card hover:shadow-card-hover transition-all duration-300 relative overflow-hidden backdrop-blur-sm ${className}`}>
      {/* Decorative ambient corner glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-primary/10 blur-2xl"
      />

      <CardHeader className="pb-2 pt-5 px-5 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 shadow-xs ring-1 ring-primary/20">
                <Icon className="h-4.5 w-4.5" />
              </div>
            )}
            <div className="min-w-0">
              <CardTitle className="font-display text-base font-bold text-foreground tracking-tight truncate">
                {title}
              </CardTitle>
              {subtitle && (
                <CardDescription className="text-xs text-muted-foreground truncate mt-0.5">
                  {subtitle}
                </CardDescription>
              )}
            </div>
          </div>
          {badge && (
            <Badge variant={badgeVariant} className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 shrink-0">
              {badge}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-5 sm:px-6 pb-5 pt-2">
        <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
          {/* Donut Chart with Center Display */}
          <div className="relative h-44 w-44 shrink-0 flex items-center justify-center">
            {validData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie
                    data={validData}
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={76}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={2}
                    stroke="hsl(var(--card))"
                    onMouseEnter={(_, index) => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    {validData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        opacity={activeIndex === null || activeIndex === index ? 1 : 0.6}
                        className="transition-all duration-200 cursor-pointer"
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-full border-4 border-dashed border-border flex items-center justify-center">
                <span className="text-xs text-muted-foreground">No data</span>
              </div>
            )}

            {/* Central KPI readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="font-display text-xl sm:text-2xl font-black text-foreground tracking-tight leading-none tabular-nums">
                {centerValue}
              </span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground max-w-[80px] truncate leading-tight">
                {centerLabel}
              </span>
            </div>
          </div>

          {/* Breakdown Legend List */}
          <div className="flex-1 w-full space-y-2 min-w-0">
            {validData.map((item, idx) => {
              const ItemIcon = item.icon;
              const percentage = totalValue > 0 ? Math.round((item.value / totalValue) * 100) : 0;
              const isHovered = activeIndex === idx;

              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`group/row flex items-center justify-between gap-3 p-2 rounded-xl transition-all duration-200 cursor-pointer ${
                    isHovered ? "bg-secondary shadow-xs scale-[1.01]" : "hover:bg-secondary/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0 shadow-xs transition-transform duration-200 group-hover/row:scale-125"
                      style={{ backgroundColor: item.color }}
                    />
                    {ItemIcon && <ItemIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate leading-tight">
                        {item.name}
                      </p>
                      {item.subtext && (
                        <p className="text-[10px] text-muted-foreground truncate">{item.subtext}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0 leading-tight">
                    <span className="font-mono text-xs font-bold text-foreground">
                      {typeof item.value === "number" && item.value >= 1000 ? item.value.toLocaleString() : item.value}
                    </span>
                    <span className="ml-1.5 text-[10px] font-semibold text-muted-foreground tabular-nums">
                      ({percentage}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Action Button Footer */}
        {actionLabel && onAction && (
          <div className="mt-4 pt-3 border-t border-border/60 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={onAction}
              className="h-8 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10 gap-1 rounded-xl"
            >
              <span>{actionLabel}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
