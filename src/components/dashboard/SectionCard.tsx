import { ReactNode } from "react";

interface SectionCardProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Removes inner padding so content can manage its own (e.g. tables). */
  flush?: boolean;
}

export default function SectionCard({
  title,
  description,
  actions,
  children,
  className = "",
  flush,
}: SectionCardProps) {
  return (
    <section
      className={`rounded-2xl border border-border/60 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}
    >
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 px-5 py-4 border-b border-border/60">
          <div className="min-w-0">
            {title && (
              <h3 className="font-display text-base font-semibold tracking-tight text-foreground">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-0.5 text-[12px] text-muted-foreground">{description}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}