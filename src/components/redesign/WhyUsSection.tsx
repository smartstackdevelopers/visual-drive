import { m } from "framer-motion";
import { Award, Clock, BadgeCheck, Headphones, Users, ThumbsUp, Check } from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";
import aboutHero from "@/assets/about-hero.jpg";
import featuresBg from "@/assets/features-bg.jpg";

const features = [
  { icon: Award, title: "DVSA verified", desc: "Every instructor manually checked before going live." },
  { icon: Clock, title: "Real-time booking", desc: "See open slots and confirm in seconds." },
  { icon: BadgeCheck, title: "Zero commission", desc: "Instructors keep 100% of what they earn." },
  { icon: Headphones, title: "In-app messaging", desc: "WhatsApp-style chat with instructors and parents." },
  { icon: Users, title: "25,000+ learners", desc: "Trusted by drivers across the UK." },
  { icon: ThumbsUp, title: "Free for students", desc: "Theory, mocks and progress tracking — all free." },
];

const guarantees = [
  "DVSA & DBS background-checked instructors",
  "Free 7-day instructor trial — no card required",
  "School white-labelling and analytics built-in",
];

const WhyUsSection = () => (
  <section className="relative isolate overflow-hidden border-t border-border/60 bg-background py-14 sm:py-24">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06]">
      <img src={featuresBg} alt="" className="h-full w-full object-cover" loading="lazy" />
    </div>
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background via-background/90 to-background" />
    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <SectionHeader label="Why Visual Drive" index="Since 2024" title="Professional throughout." titleAccent="Trusted from day one." description="Built for serious learners and the schools that train them — with the speed and polish of modern professional software." />

      <div className="mb-14 grid items-center gap-10 sm:mb-20 lg:grid-cols-12 lg:gap-16">
        <div className="relative lg:col-span-7">
          <div className="group relative aspect-[16/10] overflow-hidden border border-border/60 bg-primary/5">
            <img src={aboutHero} alt="UK driving lesson in progress" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-105" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-primary/5 to-transparent mix-blend-multiply" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 flex items-center gap-3 border border-primary/40 bg-background/90 px-3 py-2 backdrop-blur-md">
              <Award className="h-4 w-4 text-primary" strokeWidth={1.75} />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/85">DVSA-aligned</span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.28em] text-foreground/65">
            <span>The Platform · United Kingdom</span>
            <span className="tabular-nums">Est. 2024</span>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-primary/70" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-primary">Our commitment</span>
          </div>
          <h3 className="font-display text-[1.5rem] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[1.875rem]">
            A platform built around <span className="italic text-accent">trust &amp; precision</span>
          </h3>
          <p className="mt-5 text-[15px] leading-[1.7] text-foreground/80">
            Every instructor on Visual Drive is DVSA-verified and DBS-checked.
            Every payment is transparent. Every learner gets a clear path to test day —
            no hidden fees, no upsell, no jargon.
          </p>
          <ul className="mt-8 space-y-4 border-t border-border/60 pt-6">
            {guarantees.map((g) => (
              <li key={g} className="flex items-center gap-3 text-[14px] text-foreground">
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary/15">
                  <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                </span>
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(odd)]:border-l-0 sm:[&>*:nth-child(even)]:border-l sm:[&>*:nth-child(even)]:border-white/10 sm:[&>*:nth-child(n+3)]:border-t sm:[&>*:nth-child(n+3)]:border-white/10 lg:grid-cols-3 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:nth-child(3n+1)]:border-l-0 lg:[&>*:nth-child(n+4)]:border-t lg:[&>*:nth-child(n+4)]:border-white/10">
        {/* glow orbs inside the box */}
        <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
        <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />

        {features.map((f, i) => (
          <m.div key={f.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{String(i + 1).padStart(2, "0")}</span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                <f.icon className="h-5 w-5" strokeWidth={1.75} />
                <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
              </span>
            </div>
            <h3 className="mt-5 font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] text-primary-foreground sm:mt-6 sm:text-[1.375rem]">{f.title}</h3>
            <div className="mt-4 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
            <p className="mt-4 text-[12.5px] leading-[1.6] text-primary-foreground/70">{f.desc}</p>
          </m.div>
        ))}
      </div>
    </div>
  </section>
);

export default WhyUsSection;