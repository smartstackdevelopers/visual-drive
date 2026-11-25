import { useEffect } from "react";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { Link } from "react-router-dom";
import { Star, Quote, ShieldCheck, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeFAQ from "@/components/HomeFAQ";
import { useSEO } from "@/hooks/useSEO";
import { trackEvent } from "@/lib/conversion-tracker";

import AnnouncementBar from "@/components/redesign/AnnouncementBar";
import HeroSection from "@/components/redesign/HeroSection";
import StatsSection from "@/components/redesign/StatsSection";
import MarqueeBand from "@/components/redesign/MarqueeBand";
import ServicesSection from "@/components/redesign/ServicesSection";
import ModuleExplorer from "@/components/redesign/ModuleExplorer";
import InteractiveShowcase from "@/components/redesign/InteractiveShowcase";
import ProcessSection from "@/components/redesign/ProcessSection";
import WhyUsSection from "@/components/redesign/WhyUsSection";
import VideoPromoSection from "@/components/redesign/VideoPromoSection";
import SectionHeader from "@/components/redesign/SectionHeader";
import testimonialBg from "@/assets/testimonial-bg.jpg";
import ctaBg from "@/assets/cta-bg.jpg";

const SectionDivider = () => (
  <div aria-hidden className="relative h-px w-full">
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />
  </div>
);

const reviews = [
  { name: "James Thornton", car: "Manual · BMW", location: "Birmingham", service: "Passed first time", date: "March 2026", text: "Booked through Visual Drive in under a minute. My instructor was DVSA-verified, professional and patient. Passed first time with 2 minors." },
  { name: "Sarah Mitchell", car: "Automatic · Toyota", location: "Manchester", service: "Mock + theory", date: "February 2026", text: "The free theory practice and mock tests are gold. The progress tracker showed exactly where I needed to improve before test day." },
  { name: "David Okafor", car: "Intensive · Ford", location: "London", service: "5-day intensive", date: "January 2026", text: "Found an intensive course in Leeds in minutes. Instant booking, real-time chat with the instructor and a clear path to test day. Brilliant." },
];

const initials = (name: string) => name.split(" ").map((n) => n[0]).slice(0, 2).join("");

const TestimonialsSection = () => (
  <section className="relative isolate overflow-hidden border-y border-border/60 bg-background py-16 sm:py-24">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05]">
      <img src={testimonialBg} alt="" className="h-full w-full object-cover" loading="lazy" />
    </div>
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background/90 via-background/95 to-background" />
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/[0.05] blur-[160px]" />
    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <div className="mb-10 grid gap-8 sm:mb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="mb-4 inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.34em] text-primary">
            <span className="h-px w-10 bg-primary/60" />
            Learner testimonials
          </p>
          <h2 className="font-display text-[1.875rem] font-semibold leading-[1.05] tracking-[-0.025em] text-foreground sm:text-[2.5rem] lg:text-[3rem]">
            Trusted by learners. <span className="italic font-medium text-accent">Reviewed by thousands.</span>
          </h2>
        </div>
        <div className="lg:col-span-5">
          <div className="relative flex items-center gap-6 rounded-2xl border border-border/60 bg-card/50 p-6 backdrop-blur-sm lg:ml-auto lg:max-w-md">
            <div aria-hidden className="absolute left-6 top-0 h-px w-12 bg-accent" />
            <div>
              <span className="font-display text-5xl font-semibold tabular-nums leading-none text-foreground">4.8</span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.28em] text-foreground/70">Out of 5</span>
            </div>
            <div className="h-14 w-px bg-border/60" />
            <div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-primary text-primary" strokeWidth={1.5} />)}
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">1,200+ verified reviews</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.22em] text-foreground/65">Sourced from learners</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:gap-6 md:grid-cols-3">
        {reviews.map((r, i) => (
          <m.figure key={r.name} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/40 p-6 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 hover:border-primary/30 hover:bg-card/70 hover:shadow-[0_24px_60px_-30px_hsl(var(--primary)/0.35)] sm:p-8" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.55, delay: i * 0.08 }}>
            <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-primary to-transparent transition-transform duration-700 group-hover:scale-x-100" />
            <div className="flex items-start justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-foreground/55">{String(i + 1).padStart(2, "0")} / 03</span>
              <Quote className="h-7 w-7 -scale-x-100 text-primary/70" strokeWidth={1.4} />
            </div>
            <div className="mt-6 flex items-center gap-1">
              {[...Array(5)].map((_, idx) => <Star key={idx} className="h-3.5 w-3.5 fill-accent text-accent" strokeWidth={1.5} />)}
              <span className="ml-2 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-foreground/55">{r.date}</span>
            </div>
            <blockquote className="mt-5 flex-1 font-display text-[14.5px] leading-[1.7] text-foreground/95 sm:text-[1rem]">&ldquo;{r.text}&rdquo;</blockquote>
            <p className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.05] px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-primary">
              <span className="h-1 w-1 rounded-full bg-accent" />
              {r.service}
            </p>
            <figcaption className="mt-6 flex items-center gap-4 border-t border-border/60 pt-5">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[hsl(165_75%_12%)] font-display text-xs font-bold uppercase tracking-[0.14em] text-primary-foreground ring-1 ring-inset ring-white/10">{initials(r.name)}</span>
              <div className="min-w-0">
                <p className="font-display text-base font-semibold tracking-[-0.01em] text-foreground">{r.name}</p>
                <p className="mt-0.5 text-[12px] text-foreground/70">{r.car} · {r.location}</p>
              </div>
            </figcaption>
          </m.figure>
        ))}
      </div>
    </div>
  </section>
);

const CTABanner = () => (
  <section className="relative isolate overflow-hidden border-t border-border/60 bg-background py-14 sm:py-24">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <img src={ctaBg} alt="" className="h-full w-full object-cover opacity-[0.10]" loading="lazy" />
    </div>
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/85 to-background/70" />
    <div aria-hidden className="pointer-events-none absolute -left-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-3xl" />
    <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-accent/[0.08] blur-3xl" />
    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <div className="mx-auto grid max-w-6xl items-stretch gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-primary/70" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-primary">Get started</span>
          </div>
          <h2 className="font-display text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.025em] text-foreground sm:text-[2.5rem] lg:text-[3rem]">
            Book with confidence. <span className="italic text-accent">Drive with certainty.</span>
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-[1.7] text-foreground/80 sm:text-[16px]">
            Free for learners. 7-day trial for instructors. Zero commission, ever. Just an honest platform built for the UK driving industry.
          </p>
          <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
            {["DVSA-verified instructors only", "Free theory & mock tests for learners", "7-day instructor trial — no card", "Zero commission — keep 100%"].map((b) => (
              <div key={b} className="flex items-start gap-2.5 text-[14px] text-foreground/90">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                <span>{b}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <Link to="/find-instructors" className="group inline-flex items-center justify-center gap-2 bg-primary px-7 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.5)] sm:px-9 sm:py-4 sm:text-[12px] sm:tracking-[0.2em]">
              Find your instructor <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link to="/register" className="inline-flex items-center justify-center gap-2 px-2 py-3 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-foreground/85 transition-colors hover:text-primary sm:py-4 sm:text-[12px] sm:tracking-[0.2em]">
              Start instructor trial
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative isolate h-full overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-7 text-primary-foreground shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:p-9">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-accent/30 blur-[80px]" />
            <div aria-hidden className="pointer-events-none absolute -left-20 -bottom-20 -z-10 h-56 w-56 rounded-full bg-accent/20 blur-[80px]" />
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.34em] text-primary-foreground/70">Our promise</span>
            <h3 className="mt-4 font-display text-[1.5rem] font-semibold leading-[1.1] tracking-[-0.02em] text-primary-foreground sm:text-[1.875rem]">
              Three guarantees, <span className="italic text-accent">every booking.</span>
            </h3>
            <div className="mt-7 space-y-3">
              {[
                { icon: ShieldCheck, label: "DVSA Verified", sub: "Every instructor manually checked" },
                { icon: Clock, label: "Real-Time Booking", sub: "Confirm in seconds, not days" },
                { icon: CheckCircle2, label: "Zero Commission", sub: "Instructors keep 100%" },
              ].map((g, i) => (
                <div key={g.label} className="group flex items-start gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/45">{String(i + 1).padStart(2, "0")}</span>
                  <span className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                    <g.icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div className="leading-snug">
                    <p className="text-[12.5px] font-bold uppercase tracking-[0.16em] text-primary-foreground">{g.label}</p>
                    <p className="mt-1 text-[12.5px] text-primary-foreground/70">{g.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Index = () => {
  useSEO({
    title: "Visual Drive — Student & Driving Instructor Platform | Book Lessons Online UK",
    description: "Compare DVSA-verified driving instructors by price, reviews & availability. Book automatic or manual lessons online in seconds. Free theory test practice with 800+ questions.",
    path: "/",
    ogImage: "https://visualdrive.co.uk/og/og-home.jpg",
  });

  useEffect(() => { trackEvent("page_visit", { page: "homepage" }); }, []);

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-background overflow-x-hidden">
        <AnnouncementBar />
        <Navbar />
        <main>
          <HeroSection />
          <SectionDivider />
          <StatsSection />
          <MarqueeBand />
          <SectionDivider />
          <ServicesSection />
          <SectionDivider />
          <ModuleExplorer />
          <SectionDivider />
          <InteractiveShowcase />
          <SectionDivider />
          <ProcessSection />
          <SectionDivider />
          <WhyUsSection />
          <SectionDivider />
          <VideoPromoSection />
          <SectionDivider />
          <TestimonialsSection />
          <SectionDivider />
          <HomeFAQ />
          <SectionDivider />
          <CTABanner />
        </main>
        <Footer />
      </div>
    </LazyMotion>
  );
};

export default Index;
