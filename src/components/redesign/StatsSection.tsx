import { m, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { Users, GraduationCap, Star, Percent, ShieldCheck, type LucideIcon } from "lucide-react";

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
  {
    num: "01",
    icon: GraduationCap,
    value: 25000,
    suffix: "+",
    label: "Lessons Booked",
    sub: "Completed across England, Scotland, and Wales",
    format: (n) => Math.round(n).toLocaleString(),
  },
  {
    num: "02",
    icon: Users,
    value: 3200,
    suffix: "+",
    label: "Verified Instructors",
    sub: "Every ADI rigorously DVSA & DBS background checked",
    format: (n) => Math.round(n).toLocaleString(),
  },
  {
    num: "03",
    icon: Star,
    value: 4.8,
    suffix: "/5",
    label: "Learner Rating",
    sub: "Independently verified from 1,200+ pupil reviews",
    format: (n) => n.toFixed(1),
  },
  {
    num: "04",
    icon: Percent,
    value: 0,
    suffix: "%",
    label: "Pupil Booking Fee",
    sub: "Always 100% free for learners with zero markups",
  },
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
    {/* Soft Emerald Glow Flares */}
    <div
      aria-hidden
      className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-accent/15 blur-[140px]"
    />
    <div
      aria-hidden
      className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-primary/15 blur-[120px]"
    />

    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      {/* Section Header */}
      <div className="mb-10 grid gap-4 sm:gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="mb-2.5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <span className="h-0.5 w-6 rounded-full bg-primary" />
            Verified Platform Statistics
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight tracking-tight text-foreground">
            Measured in Real Lessons.{" "}
            <span className="text-primary underline decoration-accent/40 underline-offset-4">
              Proven by Results.
            </span>
          </h2>
        </div>
        <div className="lg:col-span-5 lg:text-right">
          <p className="text-sm sm:text-base leading-relaxed text-foreground/80 lg:max-w-sm lg:ml-auto">
            A transparent picture of how VisualDrive is empowering learners and instructors across the UK.
          </p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-primary">
            <ShieldCheck className="h-4 w-4" />
            Live Verified Data · Updated Q2 2026
          </p>
        </div>
      </div>

      {/* 4 Clean, Bright, Luminous White Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
        {stats.map((s, i) => (
          <m.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "100px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="group relative flex flex-col justify-between rounded-3xl border border-primary/20 bg-card/95 p-6 sm:p-7 shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_20px_40px_-10px_hsl(var(--primary)/0.25),0_0_25px_hsl(var(--accent)/0.15)] backdrop-blur-md"
          >
            {/* Top glowing line */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 rounded-t-3xl bg-gradient-to-r from-accent via-primary to-emerald-400 transition-transform duration-500 group-hover:scale-x-100"
            />

            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-xl border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-xs font-bold text-primary">
                  {s.num}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_15px_hsl(var(--accent)/0.4)]">
                  <s.icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
              </div>

              <div className="mt-6 flex items-baseline font-display font-extrabold leading-none tracking-tight text-foreground">
                <Counter to={s.value} format={s.format} className="text-4xl sm:text-5xl tabular-nums text-foreground" />
                <span className="ml-1 text-2xl sm:text-3xl font-bold text-primary">{s.suffix}</span>
              </div>

              <h3 className="mt-4 font-display text-base sm:text-lg font-bold text-foreground">
                {s.label}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                {s.sub}
              </p>
            </div>
          </m.div>
        ))}
      </div>

      <p className="mt-8 text-center text-xs font-medium text-muted-foreground">
        Source: VisualDrive platform analytics and DVSA-verified student database.
      </p>
    </div>
  </section>
);

export default StatsSection;
