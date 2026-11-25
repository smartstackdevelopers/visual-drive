import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { Search, Calendar, Car, Trophy, ArrowRight, CheckCircle2 } from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";

const steps = [
  {
    num: "01",
    icon: Search,
    title: "1. Search Instructors",
    desc: "Enter your postcode to compare DVSA-verified instructors by price, reviews, and transmission (Manual or Automatic).",
    badge: "Takes 30 seconds",
  },
  {
    num: "02",
    icon: Calendar,
    title: "2. Instant Booking",
    desc: "Select an available date and time slot that fits your schedule. Confirm instantly with zero student booking fees.",
    badge: "Live Calendar Sync",
  },
  {
    num: "03",
    icon: Car,
    title: "3. Learn with Confidence",
    desc: "Practice with dual-controlled cars. Track your syllabus skills, lesson ratings, and personal instructor notes in your dashboard.",
    badge: "27-Skill Tracker",
  },
  {
    num: "04",
    icon: Trophy,
    title: "4. Pass Your Test",
    desc: "Use our free 800+ DVSA theory questions, hazard perception clips, and mock test gauge to know exactly when you're test-ready.",
    badge: "93.4% Pass Rate",
  },
];

const ProcessSection = () => (
  <section className="relative isolate overflow-hidden border-t border-border/60 bg-background py-16 sm:py-24">
    {/* Emerald Glow Flares */}
    <div
      aria-hidden
      className="pointer-events-none absolute left-10 top-1/3 -z-10 h-80 w-80 rounded-full bg-accent/15 blur-[140px]"
    />
    <div
      aria-hidden
      className="pointer-events-none absolute right-10 bottom-10 -z-10 h-80 w-80 rounded-full bg-primary/15 blur-[130px]"
    />

    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <SectionHeader
        label="Simple 4-Step Journey"
        index="How It Works"
        title="From First Lesson to Passing Your Test."
        titleAccent="Crystal Clear."
        description="A transparent, hassle-free path to getting your full UK driving licence."
      />

      {/* 4 Clean, Bright White Step Cards */}
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <m.div
            key={s.num}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "100px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="group relative flex flex-col justify-between rounded-3xl border border-primary/20 bg-card/95 p-6 sm:p-7 shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_20px_45px_-10px_hsl(var(--primary)/0.25),0_0_25px_hsl(var(--accent)/0.18)] backdrop-blur-md"
          >
            {/* Top glowing accent line */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 rounded-t-3xl bg-gradient-to-r from-accent via-primary to-emerald-400 transition-transform duration-500 group-hover:scale-x-100"
            />

            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-xs font-bold text-primary">
                  Step {s.num}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.4)]">
                  <s.icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
              </div>

              <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {s.desc}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-accent">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                {s.badge}
              </span>
            </div>
          </m.div>
        ))}
      </div>

      {/* Callout Action Banner */}
      <div className="mt-14 rounded-3xl border border-primary/30 bg-gradient-to-r from-primary/[0.08] via-card to-accent/[0.08] p-6 sm:p-8 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h4 className="font-display text-xl font-bold text-foreground">
              Ready to find the perfect driving instructor?
            </h4>
            <p className="mt-1 text-sm text-muted-foreground">
              Search by your UK postcode and book your first lesson in under 60 seconds.
            </p>
          </div>
          <Link
            to="/find-instructors"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary via-emerald-600 to-accent px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_25px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_14px_35px_hsl(var(--primary)/0.7)] transition-all duration-300 hover:scale-[1.02]"
          >
            <span>Find Instructors Near You</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default ProcessSection;
