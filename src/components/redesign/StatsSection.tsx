import { m, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { Users, GraduationCap, Star, Percent, type LucideIcon } from "lucide-react";

type Stat = {
  num: string;
  icon: LucideIcon;
  value: number;
  suffix: string;
  label: string;
  sub: string;
  format?: (n: number) => string;
};

const stats: Stat[] = [
  { num: "01", icon: GraduationCap, value: 25000, suffix: "+", label: "Lessons booked", sub: "Across England, Scotland and Wales", format: (n) => Math.round(n).toLocaleString() },
  { num: "02", icon: Users, value: 3200, suffix: "+", label: "Verified instructors", sub: "Every one DVSA & DBS-checked", format: (n) => Math.round(n).toLocaleString() },
  { num: "03", icon: Star, value: 4.8, suffix: "/5", label: "Average rating", sub: "From 1,200+ verified reviews", format: (n) => n.toFixed(1) },
  { num: "04", icon: Percent, value: 0, suffix: "%", label: "Commission taken", sub: "Instructors keep 100% of earnings" },
];

const Counter = ({ to, format, className }: { to: number; format?: (n: number) => string; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "120px" });
  const count = useMotionValue(0);
  const display = useTransform(count, (latest) => (format ? format(latest) : Math.round(latest).toString()));

  useEffect(() => {
    if (inView) {
      const controls = animate(count, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1] });
      return controls.stop;
    }
  }, [inView, to, count]);

  return <m.span ref={ref} className={className}>{display}</m.span>;
};

const StatsSection = () => (
  <section className="relative isolate overflow-hidden border-y border-border/60 bg-background py-14 sm:py-20">
    <div aria-hidden className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-primary/[0.06] blur-[140px]" />
    <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-primary/[0.05] blur-[120px]" />

    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <div className="mb-8 grid gap-4 sm:mb-10 sm:gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="mb-3 inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary sm:tracking-[0.32em]">
            <span className="h-px w-6 bg-primary/60 sm:w-8" />
            By the numbers
          </p>
          <h2 className="font-display text-[1.625rem] font-semibold leading-[1.15] tracking-tight text-foreground sm:text-3xl lg:text-[2.25rem]">
            Measured in lessons. <span className="italic font-medium text-accent">Not promises.</span>
          </h2>
        </div>
        <div className="lg:col-span-5 lg:text-right">
          <p className="text-[13px] leading-6 text-foreground/80 lg:max-w-xs lg:ml-auto">
            A transparent picture of how Visual Drive is helping the UK pass — refreshed every quarter.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/85 sm:tracking-[0.28em]">
            <span className="h-1 w-1 rounded-full bg-primary" />
            Verified · Updated Q2 2026
          </p>
        </div>
      </div>

      <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
        {/* glow orbs inside the box */}
        <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
        <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />

        {stats.map((s, i) => (
          <m.div key={s.label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{s.num}</span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                <s.icon className="h-5 w-5" strokeWidth={1.75} />
                <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
              </span>
            </div>
            <p className="mt-5 flex items-baseline font-display font-semibold leading-none tracking-[-0.035em] text-primary-foreground sm:mt-6">
              <Counter to={s.value} format={s.format} className="text-[2rem] tabular-nums sm:text-[2.75rem]" />
              <span className="ml-1 text-[1.125rem] italic font-medium text-accent sm:text-[1.5rem]">{s.suffix}</span>
            </p>
            <div className="mt-5 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">{s.label}</p>
            <p className="mt-1.5 text-[12.5px] leading-[1.55] text-primary-foreground/70">{s.sub}</p>
          </m.div>
        ))}
      </div>

      <p className="mt-6 text-[10.5px] font-medium uppercase tracking-[0.24em] text-foreground/70">
        Source: Visual Drive platform analytics &amp; verified review data.
      </p>
    </div>
  </section>
);

export default StatsSection;