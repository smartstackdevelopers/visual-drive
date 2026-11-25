import { m } from "framer-motion";
import { Award, Clock, BadgeCheck, MessageSquare, Users, ThumbsUp, Check, ShieldCheck } from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";
import aboutHero from "@/assets/about-hero.jpg";
import featuresBg from "@/assets/features-bg.jpg";

const features = [
  {
    icon: Award,
    title: "DVSA-Verified Instructors",
    desc: "Every driving instructor is manually verified and DBS background-checked before joining.",
  },
  {
    icon: Clock,
    title: "Real-Time Online Booking",
    desc: "See live calendar availability and book your driving lessons in under 60 seconds.",
  },
  {
    icon: BadgeCheck,
    title: "Zero Commission Fees",
    desc: "Instructors keep 100% of their hourly rates, meaning better prices for learners.",
  },
  {
    icon: MessageSquare,
    title: "In-App Direct Messaging",
    desc: "Chat directly with your instructor, coordinate pickup locations, and update lesson times.",
  },
  {
    icon: Users,
    title: "25,000+ Completed Lessons",
    desc: "A trusted platform backed by thousands of 5-star learner passes across the UK.",
  },
  {
    icon: ThumbsUp,
    title: "Free for Every Learner",
    desc: "800+ DVSA theory questions, hazard perception, and mock exams — always 100% free.",
  },
];

const guarantees = [
  "100% DVSA & DBS verified driving instructors",
  "Zero booking fees or hidden charges for pupils",
  "Free theory practice and test-readiness tracking",
  "Free 7-day instructor trial with zero commission",
];

const WhyUsSection = () => (
  <section className="relative isolate overflow-hidden border-t border-border/60 bg-background py-16 sm:py-24">
    {/* Ambient Glows */}
    <div
      aria-hidden
      className="pointer-events-none absolute -left-32 top-1/4 -z-10 h-80 w-80 rounded-full bg-accent/15 blur-[140px]"
    />
    <div
      aria-hidden
      className="pointer-events-none absolute -right-32 bottom-10 -z-10 h-80 w-80 rounded-full bg-primary/15 blur-[140px]"
    />

    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <SectionHeader
        label="Why Choose VisualDrive"
        index="Trusted UK Platform"
        title="Professional throughout."
        titleAccent="Trusted by Thousands."
        description="Built for serious learners, independent ADIs, and driving schools who value quality, speed, and transparency."
      />

      <div className="mb-14 grid items-center gap-10 sm:mb-20 lg:grid-cols-12 lg:gap-16">
        <div className="relative lg:col-span-7">
          <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl border border-primary/25 bg-primary/5 shadow-md">
            <img
              src={aboutHero}
              alt="UK driving lesson in progress"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-primary/30 bg-background/90 px-4 py-2.5 backdrop-blur-md shadow-sm">
              <ShieldCheck className="h-5 w-5 text-primary" strokeWidth={2} />
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                DVSA-Aligned Standard
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2">
            <span>VisualDrive UK Network</span>
            <span>Est. 2024</span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-0.5 w-6 rounded-full bg-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Our Commitment</span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-foreground">
            A Platform Built Around{" "}
            <span className="text-primary underline decoration-accent/40 underline-offset-4">
              Trust &amp; Transparency
            </span>
          </h3>
          <p className="mt-4 text-base leading-relaxed text-foreground/80">
            Every instructor on VisualDrive is rigorously DVSA-verified and DBS-checked. Every booking is confirmed instantly, and every learner gets free access to the complete 800+ DVSA theory revision suite.
          </p>
          <ul className="mt-6 space-y-3.5 border-t border-border/60 pt-6">
            {guarantees.map((g) => (
              <li key={g} className="flex items-center gap-3 text-sm font-medium text-foreground">
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="h-3.5 w-3.5 text-primary" strokeWidth={3} />
                </span>
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 6 Clean, Modern, Bright White Feature Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <m.div
            key={f.title}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "100px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="group relative flex flex-col justify-between rounded-3xl border border-primary/20 bg-card/95 p-6 sm:p-7 shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_20px_45px_-10px_hsl(var(--primary)/0.25),0_0_25px_hsl(var(--accent)/0.18)] backdrop-blur-md"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 rounded-t-3xl bg-gradient-to-r from-accent via-primary to-emerald-400 transition-transform duration-500 group-hover:scale-x-100"
            />

            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-xs font-bold text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.4)]">
                  <f.icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
              </div>

              <h4 className="mt-5 font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                {f.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {f.desc}
              </p>
            </div>
          </m.div>
        ))}
      </div>
    </div>
  </section>
);

export default WhyUsSection;
