import { m, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Search, Calendar, BookOpen, Shield, BarChart3, Award, ShieldCheck, Clock, Star, Users } from "lucide-react";
import { useRef } from "react";
import heroBg from "@/assets/hero-car-bg.jpg";
import heroDriver from "@/assets/hero-driver.jpg";

const reveal = {
  hidden: { y: "110%", opacity: 0 },
  show: (i: number) => ({
    y: "0%",
    opacity: 1,
    transition: { duration: 0.85, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

const Word = ({ children, i, accent = false }: { children: React.ReactNode; i: number; accent?: boolean }) => (
  <span className="relative mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom">
    <m.span custom={i} variants={reveal} initial="hidden" animate="show" className={`inline-block ${accent ? "italic font-medium text-accent" : ""}`}>
      {children}
    </m.span>
  </span>
);

const HeroSection = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Layered parallax — far layer drifts slowest, mid faster, content fades
  const yFar = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const yMid = useTransform(scrollYProgress, [0, 1], ["0%", "32%"]);
  const yNear = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  const scaleFar = useTransform(scrollYProgress, [0, 1], [1.04, 1.14]);
  const scaleMid = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-background">
      {/* Far parallax layer — wide environment photo */}
      <m.div aria-hidden className="absolute inset-0 -z-30 will-change-transform" style={{ y: yFar, scale: scaleFar }}>
        <img src={heroBg} alt="" className="h-full w-full object-cover object-center" loading="eager" width={1920} height={1280} />
      </m.div>

      {/* Mid parallax layer — driver photo, off-canvas right, masked into a soft column */}
      <m.div aria-hidden className="pointer-events-none absolute inset-0 -z-20 will-change-transform" style={{ y: yMid, scale: scaleMid }}>
        <div className="absolute inset-y-0 right-[-10%] hidden w-[55%] lg:block" style={{ WebkitMaskImage: "linear-gradient(to left, black 35%, transparent 95%)", maskImage: "linear-gradient(to left, black 35%, transparent 95%)" }}>
          <img src={heroDriver} alt="" className="h-full w-full object-cover object-center opacity-40" loading="eager" />
        </div>
      </m.div>

      {/* Readability wash — strong on top/center where copy lives, lighter at edges */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-background/35" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background/55 via-background/30 to-background" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_38%,hsl(var(--background)/0.75)_0%,hsl(var(--background)/0.35)_55%,transparent_85%)]" />

      {/* Floating brand orbs — slow drift via parallax */}
      <m.div aria-hidden style={{ y: yNear }} className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/[0.12] blur-[140px]" />
      <m.div aria-hidden style={{ y: yNear }} className="pointer-events-none absolute -bottom-24 right-[-6rem] -z-10 h-[360px] w-[360px] rounded-full bg-accent/[0.10] blur-[120px]" />


      <m.div style={{ opacity }} className="container relative mx-auto flex min-h-[64vh] flex-col items-center justify-center px-5 pt-8 pb-10 text-center sm:px-6 sm:pt-10 sm:pb-14 lg:min-h-[70vh] lg:px-12 lg:pt-12">
        <div className="mx-auto max-w-3xl">
          <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-4 flex items-center justify-center gap-2 sm:mb-5 sm:gap-3">
            <span className="h-px w-6 bg-primary sm:w-8" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary sm:text-[11px] sm:tracking-[0.32em]">
              Welcome to Visual Drive
            </span>
            <span className="h-px w-6 bg-primary sm:w-8" />
          </m.div>

          <h1 className="text-balance font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[2.75rem] sm:leading-[1.08] lg:text-[3.5rem] xl:text-[4rem]">
            <Word i={0}>Engineered</Word>
            <Word i={1}>to</Word>
            <Word i={2} accent>teach.</Word>
            <Word i={3}>Refined</Word>
            <Word i={4}>to</Word>
            <Word i={5} accent>pass.</Word>
          </h1>

          <m.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.85, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground sm:mt-5 sm:text-[16px]">
            DVSA-verified instructors, real-time bookings and 800+ theory questions —
            built for serious learners and the schools that train them.
          </m.p>

          <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1, ease: [0.22, 1, 0.36, 1] }} className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-7 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <Link to="/find-instructors" className="group relative inline-flex items-center justify-center overflow-hidden bg-primary px-7 py-4 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-all hover:shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.7)] sm:px-9 sm:text-[12px] sm:tracking-[0.18em]">
              <span className="relative z-10">Find Your Instructor</span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </Link>
            <Link to="/register" className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden border border-primary/30 bg-background px-7 py-4 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary transition-all hover:bg-primary/5 sm:px-9 sm:text-[12px] sm:tracking-[0.18em]">
              <span className="relative z-10">Become an Instructor</span>
              <ArrowRight className="relative z-10 h-3.5 w-3.5" />
            </Link>
          </m.div>

          <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.15, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-8 w-full max-w-4xl sm:mt-10">
            <div className="mb-4 flex items-center justify-center gap-3 sm:mb-5">
              <span className="h-px w-10 bg-primary/50" />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.36em] text-primary">Specialisms</span>
              <span className="h-px w-10 bg-primary/50" />
            </div>
            <div className="grid grid-cols-3 gap-x-4 gap-y-4 sm:flex sm:items-center sm:justify-between sm:gap-2">
              {[
                { icon: Search, label: "Find" },
                { icon: Calendar, label: "Book" },
                { icon: BookOpen, label: "Theory" },
                { icon: Award, label: "Mock" },
                { icon: BarChart3, label: "Track" },
                { icon: Shield, label: "Pass" },
              ].map(({ icon: Icon, label }, i) => (
                <m.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 1.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }} className="group flex cursor-default flex-col items-center justify-center gap-2 text-center transition-all duration-500 hover:-translate-y-0.5 sm:flex-row sm:gap-2.5 sm:text-left">
                  <span className="flex flex-shrink-0 items-center justify-center text-primary transition-transform duration-500 group-hover:scale-110">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground/85 transition-colors duration-500 group-hover:text-primary sm:text-[11.5px] sm:tracking-[0.24em]">
                    {label}
                  </span>
                </m.div>
              ))}
            </div>
          </m.div>
        </div>
      </m.div>

      <div className="relative isolate overflow-hidden border-t border-primary/20 bg-gradient-to-br from-primary via-primary to-[hsl(220_90%_28%)]">
        {/* glow orbs */}
        <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
        <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />

        <div className="relative w-full">
          <div className="grid grid-cols-2 divide-y divide-white/10 sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-white/10">
            {[
              { icon: ShieldCheck, value: "DVSA Verified", label: "Every instructor checked" },
              { icon: Clock, value: "60 Seconds", label: "Average booking time" },
              { icon: Users, value: "25,000+", label: "Lessons booked" },
              { icon: Star, value: "4.8 / 5", label: "Across 1,200+ reviews" },
            ].map((item, i) => (
              <m.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group relative flex items-center gap-4 px-4 py-5 transition-colors duration-500 hover:bg-white/[0.04] sm:px-5 sm:py-7 lg:px-8"
              >
                {/* index marker */}
                <span className="absolute left-3 top-3 hidden font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-primary-foreground/40 sm:block">
                  0{i + 1}
                </span>
                {/* hover accent line */}
                <span aria-hidden className="absolute inset-x-4 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />

                <span className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white sm:h-12 sm:w-12">
                  <item.icon className="h-5 w-5" strokeWidth={1.75} />
                  <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
                </span>

                <div className="min-w-0 leading-tight">
                  <p className="truncate font-display text-[14px] font-bold tracking-tight text-primary-foreground sm:text-[17px]">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-primary-foreground/70 sm:text-[10.5px] sm:tracking-[0.2em]">
                    {item.label}
                  </p>
                </div>
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;