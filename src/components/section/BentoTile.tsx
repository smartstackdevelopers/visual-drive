import { type ReactNode, forwardRef } from "react";
import { m } from "framer-motion";

interface BentoTileProps {
  index?: number;
  total?: number;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  featured?: boolean;
}

const BentoTile = forwardRef<HTMLDivElement, BentoTileProps>(
  ({ index, total, eyebrow, children, className = "", featured = false }, ref) => {
    const featuredCls = featured
      ? "border-primary/30 bg-gradient-to-br from-primary/[0.06] via-card/60 to-card/40 shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.4)]"
      : "border-border/70 bg-card/40 hover:border-primary/30 hover:bg-card/70 hover:shadow-[0_24px_60px_-30px_hsl(var(--primary)/0.35)]";
    return (
      <m.div
        ref={ref}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "120px" }}
        transition={{ duration: 0.5, delay: (index ?? 0) * 0.06 }}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border ${featuredCls} p-6 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 sm:p-8 ${className}`}
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-primary to-transparent transition-transform duration-700 group-hover:scale-x-100" />
        {(eyebrow || index !== undefined) && (
          <div className="mb-5 flex items-center justify-between gap-3">
            {index !== undefined && total !== undefined && (
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-accent/80">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            )}
            {eyebrow && (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">{eyebrow}</span>
            )}
          </div>
        )}
        {children}
      </m.div>
    );
  },
);
BentoTile.displayName = "BentoTile";

export default BentoTile;
