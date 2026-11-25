import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { Search, Calendar, Car, Trophy, ArrowRight } from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";
import processBg from "@/assets/testimonial-bg.jpg";

const steps = [
  { num: "01", icon: Search, title: "Search", desc: "Filter DVSA-verified instructors by postcode, price, transmission and live availability.", meta: "≈ 30 seconds" },
  { num: "02", icon: Calendar, title: "Book", desc: "Pick an open slot and confirm in seconds. Calendar sync, reminders and rescheduling built in.", meta: "Same-tab checkout" },
  { num: "03", icon: Car, title: "Learn", desc: "Track every lesson with per-skill ratings, notes and a clear path from beginner to test-ready.", meta: "Live progress" },
  { num: "04", icon: Trophy, title: "Pass", desc: "Mock tests, hazard perception and a test-readiness gauge that tells you when you're ready.", meta: "800+ DVSA questions" },
];

const ProcessSection = () => (
  <section className="relative isolate overflow-hidden border-t border-border/60 bg-card/40 py-14 sm:py-24">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05]">
      <img src={processBg} alt="" className="h-full w-full object-cover" loading="lazy" />
    </div>
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-card/60 via-background/85 to-background" />
    <div aria-hidden className="pointer-events-none absolute right-[-10%] top-1/4 h-[400px] w-[400px] rounded-full bg-primary/[0.06] blur-[140px]" />
    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <SectionHeader label="How it works" index="04 steps" title="Four steps." titleAccent="Zero surprises." description="A transparent, predictable journey — from your first search to your test pass." />

      <ol className="relative isolate mt-12 grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:mt-16 sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
        {/* glow orbs inside the box */}
        <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
        <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />

        {steps.map((s, i) => (
          <m.li key={s.num} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{s.num}</span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                <s.icon className="h-5 w-5" strokeWidth={1.75} />
                <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
              </span>
            </div>
            <h3 className="mt-5 font-display text-[1.5rem] font-semibold leading-none tracking-[-0.035em] text-primary-foreground sm:mt-6 sm:text-[1.75rem]">{s.title}</h3>
            <div className="mt-5 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
            <p className="mt-4 text-[12.5px] leading-[1.55] text-primary-foreground/70">{s.desc}</p>
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/85">{s.meta}</p>
          </m.li>
        ))}
      </ol>

      <div className="mt-14 flex flex-col items-start justify-between gap-5 border-t border-border/60 pt-8 sm:mt-20 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] text-foreground sm:text-[1.25rem]">Ready to begin?</p>
          <p className="mt-1 text-[13px] text-foreground/75 sm:text-[13.5px]">Find a verified instructor near you in under a minute.</p>
        </div>
        <Link to="/find-instructors" className="group inline-flex items-center justify-center gap-2 bg-primary px-7 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.5)] sm:px-8 sm:py-4 sm:text-[12px] sm:tracking-[0.2em]">
          Find your instructor <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  </section>
);

export default ProcessSection;