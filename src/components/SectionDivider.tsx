import { cn } from "@/lib/utils";

interface SectionDividerProps {
  label?: string;
  variant?: "default" | "inverse";
  className?: string;
}

/**
 * Premium chapter-style divider used between major page sections.
 * Renders a gold rotated diamond between two hairline rules, with an
 * optional mono eyebrow label to mark a new chapter of content.
 */
const SectionDivider = ({ label, variant = "default", className }: SectionDividerProps) => {
  const lineClass =
    variant === "inverse"
      ? "bg-gradient-to-r from-transparent via-white/25 to-white/15"
      : "bg-gradient-to-r from-transparent via-border to-border/60";
  const lineFlipClass =
    variant === "inverse"
      ? "bg-gradient-to-l from-transparent via-white/25 to-white/15"
      : "bg-gradient-to-l from-transparent via-border to-border/60";
  const labelClass =
    variant === "inverse" ? "text-white/70" : "text-primary";

  return (
    <div
      aria-hidden
      className={cn(
        "container mx-auto px-5 sm:px-6 lg:px-12",
        className,
      )}
    >
      <div className="flex items-center gap-4 py-10 sm:py-14">
        <span className={cn("h-px flex-1", lineClass)} />
        {label ? (
          <span className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rotate-45 bg-[hsl(42_85%_65%)]" />
            <span
              className={cn(
                "font-mono text-[10px] font-semibold uppercase tracking-[0.32em]",
                labelClass,
              )}
            >
              {label}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[hsl(42_85%_65%)]" />
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rotate-45 bg-[hsl(42_85%_65%)]" />
        )}
        <span className={cn("h-px flex-1", lineFlipClass)} />
      </div>
    </div>
  );
};

export default SectionDivider;