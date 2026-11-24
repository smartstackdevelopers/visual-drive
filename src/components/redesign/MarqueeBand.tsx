import { m } from "framer-motion";
import { Sparkle } from "lucide-react";

const items = [
  "Manual Lessons", "Automatic", "Theory Practice", "Hazard Perception",
  "Mock Tests", "Pass Plus", "Intensive Courses", "PDI Training",
  "Refresher", "School Tools",
];

const MarqueeBand = () => (
  <section aria-label="Disciplines" className="relative isolate overflow-hidden bg-primary py-10 text-primary-foreground sm:py-14">
    <div aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r from-primary to-transparent sm:w-40" />
    <div aria-hidden className="pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-primary to-transparent sm:w-40" />
    <div className="flex overflow-hidden">
      <m.div className="flex shrink-0 items-center gap-10 pr-10 sm:gap-16 sm:pr-16" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 38, ease: "linear", repeat: Infinity }}>
        {[...items, ...items].map((label, i) => (
          <div key={i} className="flex shrink-0 items-center gap-10 sm:gap-16">
            <span className="font-display text-[3vw] font-semibold leading-none tracking-[-0.02em] text-primary-foreground sm:text-[1.5rem] lg:text-[1.875rem]">{label}</span>
            <Sparkle className="h-4 w-4 shrink-0 text-primary-foreground sm:h-6 sm:w-6" strokeWidth={1.4} />
          </div>
        ))}
      </m.div>
    </div>
  </section>
);

export default MarqueeBand;