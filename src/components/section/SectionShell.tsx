import { type ReactNode } from "react";

interface SectionShellProps {
  id?: string;
  children: ReactNode;
  variant?: "default" | "muted" | "inverse";
  tight?: boolean;
  className?: string;
  bordered?: boolean;
}

const SectionShell = ({ id, children, variant = "default", tight = false, className = "", bordered = true }: SectionShellProps) => {
  const bg =
    variant === "muted"
      ? "bg-secondary/40"
      : variant === "inverse"
        ? "bg-gradient-to-br from-[hsl(230_70%_18%)] via-primary to-[hsl(220_90%_28%)] text-primary-foreground"
        : "bg-background";
  const border = bordered ? "border-y border-border/60" : "";
  const pad = tight ? "py-8 sm:py-16" : "py-10 sm:py-24";
  return (
    <section id={id} className={`relative isolate overflow-hidden ${border} ${bg} ${pad} ${className}`}>
      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">{children}</div>
    </section>
  );
};

export default SectionShell;
