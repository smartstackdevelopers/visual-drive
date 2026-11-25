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
          <p className="mb-2.5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <span className="h-0.5 w-6 rounded-full bg-primary" />
            Verified Learner Reviews
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-foreground">
            Trusted by Learners.{" "}
            <span className="text-primary underline decoration-accent/40 underline-offset-4">
              Reviewed by Thousands.
            </span>
          </h2>
        </div>
        <div className="lg:col-span-5">
          <div className="relative flex items-center gap-6 rounded-3xl border border-primary/25 bg-card/95 p-6 backdrop-blur-md shadow-sm lg:ml-auto lg:max-w-md">
            <div>
              <span className="font-display text-5xl font-extrabold tabular-nums leading-none text-foreground">4.8</span>
              <span className="mt-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Out of 5 Stars</span>
            </div>
            <div className="h-14 w-px bg-border" />
            <div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" strokeWidth={1.5} />)}
              </div>
              <p className="mt-2 text-sm font-bold text-foreground">1,200+ Verified Reviews</p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">Independent UK Learner Feedback</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:gap-6 md:grid-cols-3">
        {reviews.map((r, i) => (
          <m.figure key={r.name} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-primary/20 bg-card/95 p-6 backdrop-blur-md shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_20px_45px_-10px_hsl(var(--primary)/0.22)] sm:p-7" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.55, delay: i * 0.08 }}>
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 rounded-t-3xl bg-gradient-to-r from-accent via-primary to-emerald-400 transition-transform duration-500 group-hover:scale-x-100" />
            <div className="flex items-start justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">0{i + 1} / 03</span>
              <Quote className="h-7 w-7 -scale-x-100 text-primary/70" strokeWidth={1.5} />
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" strokeWidth={1.5} />
              ))}
              <span className="ml-2 font-mono text-xs font-bold text-muted-foreground">{r.date}</span>
            </div>
            <blockquote className="mt-4 flex-1 font-display text-base sm:text-lg leading-relaxed text-foreground font-medium">&ldquo;{r.text}&rdquo;</blockquote>
            <p className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
              <span className="h-2 w-2 rounded-full bg-accent" />
              {r.service}
            </p>
            <figcaption className="mt-5 flex items-center gap-3.5 border-t border-border/60 pt-4">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent font-display text-xs font-bold uppercase text-white shadow-sm">{initials(r.name)}</span>
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-foreground">{r.name}</p>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">{r.car} · {r.location}</p>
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
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-0.5 w-6 rounded-full bg-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Get Started Today</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-foreground">
            Book with Confidence.{" "}
            <span className="text-primary underline decoration-accent/40 underline-offset-4">
              Drive with Certainty.
            </span>
          </h2>
          <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-foreground/80">
            Free for learners. 7-day trial for instructors. Zero booking fees, ever. An honest, modern platform built specifically for the UK driving industry.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              "100% DVSA-verified instructors only",
              "Free theory & mock tests for learners",
              "7-day instructor trial — no card needed",
              "Zero commission — instructors keep 100%",
            ].map((b) => (
              <div key={b} className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-primary" />
                <span>{b}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <Link to="/find-instructors" className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary via-emerald-600 to-accent px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-md hover:shadow-lg transition-all hover:scale-[1.02]">
              Find your instructor <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border px-6 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground hover:bg-secondary transition-colors">
              Start Instructor Trial
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative isolate h-full overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-7 text-primary-foreground shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:p-9">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-accent/30 blur-[80px]" />
            <div aria-hidden className="pointer-events-none absolute -left-20 -bottom-20 -z-10 h-56 w-56 rounded-full bg-accent/20 blur-[80px]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground/80">Our Promise</span>
            <h3 className="mt-3 font-display text-xl sm:text-2xl font-extrabold text-white">
              Three Guarantees with Every Booking
            </h3>
            <div className="mt-6 space-y-3">
              {[
                { icon: ShieldCheck, label: "DVSA Verified", sub: "Every instructor manually checked" },
                { icon: Clock, label: "Real-Time Booking", sub: "Confirm in seconds, not days" },
                { icon: CheckCircle2, label: "Zero Commission", sub: "Instructors keep 100%" },
              ].map((g, i) => (
                <div key={g.label} className="group flex items-center gap-3.5 border-b border-white/10 pb-3.5 last:border-0 last:pb-0">
                  <span className="font-mono text-xs font-bold text-primary-foreground/60">0{i + 1}</span>
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-300 group-hover:bg-white group-hover:text-primary">
                    <g.icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div className="leading-snug">
                    <p className="text-sm font-bold text-white">{g.label}</p>
                    <p className="text-xs text-white/80">{g.sub}</p>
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
