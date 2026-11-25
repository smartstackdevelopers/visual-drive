import { LazyMotion, domAnimation, m } from "framer-motion";
import { Search, UserCheck, CarFront, CalendarCheck, Route, ArrowRight, CheckCircle, Shield, Star, Clock, Sparkles, BadgeCheck, MessageSquare, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";
import PageHero from "@/components/PageHero";
import SectionShell from "@/components/section/SectionShell";
import BentoTile from "@/components/section/BentoTile";
import SectionHeader from "@/components/redesign/SectionHeader";
import StatsSection from "@/components/redesign/StatsSection";
import howHeroBg from "@/assets/hero-car-bg.jpg";

const STEPS = [
  { icon: Search, title: "Search your area", desc: "Enter your postcode and filter 3,200+ DVSA-verified instructors by transmission, price, gender, and rating.", features: ["Postcode & city search", "Manual / automatic filter", "Live pricing & availability"], eta: "~30 seconds" },
  { icon: UserCheck, title: "Compare profiles", desc: "Read verified reviews, pass-rate stats, qualifications and lesson photos. No hidden listings, no fake reviews.", features: ["Verified DVSA badge", "Real student reviews", "Pass-rate transparency"], eta: "~1 minute" },
  { icon: CalendarCheck, title: "Book in seconds", desc: "Pick from your instructor's live calendar and confirm instantly. Email + SMS confirmation, calendar sync included.", features: ["Real-time availability", "Instant confirmation", "Calendar sync (Google / Apple)"], eta: "~30 seconds" },
  { icon: CarFront, title: "Hit the road", desc: "Meet your instructor and start learning. Track every skill in-app, message anytime, and rebook with one tap.", features: ["28+ skill tracker", "In-app chat", "Pay-as-you-go or block bookings"], eta: "From £25/hour" },
];

const BENEFITS = [
  { icon: Shield, title: "DVSA + DBS verified", desc: "Every instructor manually vetted before going live." },
  { icon: Star, title: "Real reviews only", desc: "Reviews come from booked students — zero fakes." },
  { icon: Clock, title: "Book in under 2 min", desc: "From search to confirmed lesson, end to end." },
  { icon: CheckCircle, title: "Free for learners", desc: "No fees, no commission, ever." },
];

const FAQS = [
  { q: "How fast can I book my first lesson?", a: "Most learners book within 2–5 minutes — search, compare, confirm. Many instructors have slots the same week." },
  { q: "Do I pay Visual Drive or the instructor?", a: "You pay your instructor directly through our secure Stripe checkout. Visual Drive takes zero commission." },
  { q: "What if I need to reschedule?", a: "Reschedule or cancel free up to 24 hours before your lesson, right from your dashboard or the in-app chat." },
];

const HowItWorks = () => {
  useSEO({
    title: "How It Works — Find & Book Driving Lessons",
    description: "Search verified instructors, compare profiles and prices, then book your driving lesson online in under 2 minutes. Free for learners across the UK.",
    path: "/how-it-works",
    breadcrumbs: [{ name: "How It Works", path: "/how-it-works" }],
    ogImage: "https://visualdrive.co.uk/og/og-how-it-works.jpg",
  });

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <PageHero
            eyebrow="How it works"
            eyebrowIcon={Route}
            title={<>Four steps to your <span className="italic font-medium text-accent">first lesson</span></>}
            subtitle="From search to behind the wheel — built to be the fastest, most transparent way to learn to drive in the UK."
            backgroundImage={howHeroBg}
          >
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/find-instructors" className="group inline-flex items-center justify-center gap-2 bg-white px-8 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-primary shadow-lg hover:shadow-[0_12px_30px_-10px_rgba(255,255,255,0.4)] transition-all hover:bg-white/95 sm:text-[12px] sm:tracking-[0.2em] rounded-full">
                Find an instructor <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link to="/pricing" className="inline-flex items-center justify-center gap-2 border border-white/30 bg-transparent px-8 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-white/10 sm:text-[12px] sm:tracking-[0.2em] rounded-full">
                See pricing
              </Link>
            </div>
          </PageHero>

          {/* Trust strip — matches Find Instructors */}
          <section className="relative isolate overflow-hidden border-b border-border/60 bg-background py-14 sm:py-20">
            <div aria-hidden className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-primary/[0.06] blur-[140px]" />
            <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-primary/[0.05] blur-[120px]" />
            <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
              <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
                <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
                <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
                {[
                  { num: "01", icon: Shield, value: "100%", label: "DVSA verified", sub: "Every instructor manually checked before going live." },
                  { num: "02", icon: BadgeCheck, value: "78%", label: "Avg pass rate", sub: "Across all listed instructors in the last 12 months." },
                  { num: "03", icon: Clock, value: "< 2h", label: "Reply time", sub: "Average response from instructors during work hours." },
                  { num: "04", icon: Star, value: "62%", label: "First-time pass", sub: "Of students booking 30+ hours with a listed instructor." },
                ].map((t, i) => (
                  <m.div key={t.label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{t.num}</span>
                      <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                        <t.icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                    </div>
                    <p className="mt-5 font-display text-[2rem] font-semibold leading-none tracking-[-0.035em] text-primary-foreground tabular-nums sm:mt-6 sm:text-[2.75rem]">{t.value}</p>
                    <div className="mt-5 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">{t.label}</p>
                    <p className="mt-1.5 text-[12.5px] leading-[1.55] text-primary-foreground/70">{t.sub}</p>
                  </m.div>
                ))}
              </div>
            </div>
          </section>

          {/* Steps timeline */}
          <SectionShell>
            <SectionHeader label="The process" title="Built for speed." titleAccent="Designed for trust." description="Four steps from search to behind the wheel — most learners are confirmed in under two minutes." />
            <div className="max-w-4xl mx-auto relative">
              <div aria-hidden className="absolute left-[27px] top-8 bottom-8 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent hidden sm:block" />
              <div className="space-y-5">
                {STEPS.map((step, i) => (
                  <m.div key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="relative flex gap-5 sm:gap-8">
                    <div className="relative shrink-0">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-[hsl(165_75%_12%)] flex items-center justify-center shadow-lg shadow-primary/25 ring-4 ring-background">
                        <step.icon className="h-6 w-6 text-white" />
                      </div>
                      <span className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-accent text-white text-[11px] font-extrabold flex items-center justify-center ring-2 ring-background shadow-[0_0_10px_hsl(var(--accent)/0.5)]">{i + 1}</span>
                    </div>
                    <div className="group relative flex-1 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] text-primary-foreground p-6 sm:p-7 shadow-[0_25px_70px_-35px_hsl(158_84%_37%/0.55),0_0_30px_hsl(152_95%_42%/0.20)] ring-1 ring-inset ring-white/10 hover:-translate-y-0.5 transition-all duration-500">
                      <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-accent/20 blur-[100px]" />
                      <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-20 h-56 w-56 rounded-full bg-accent/10 blur-[100px]" />
                      <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-700 group-hover:scale-x-100" />
                      <div className="relative flex items-center justify-between gap-3 mb-2 flex-wrap">
                        <h3 className="font-display text-xl font-bold tracking-[-0.01em] text-primary-foreground">{step.title}</h3>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-primary bg-white px-3 py-1 rounded-full shadow-[0_4px_14px_-4px_hsl(var(--primary)/0.5)]">
                          <Clock className="h-3 w-3" />{step.eta}
                        </span>
                      </div>
                      <p className="relative text-sm sm:text-[15px] text-primary-foreground/75 leading-relaxed mb-4">{step.desc}</p>
                      <div className="relative grid sm:grid-cols-3 gap-2.5">
                        {step.features.map((f) => (
                          <div key={f} className="flex items-center gap-2 text-xs sm:text-[13px]">
                            <CheckCircle className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={2.5} />
                            <span className="text-primary-foreground/85">{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </m.div>
                ))}
              </div>
            </div>
          </SectionShell>

          {/* Why us — homepage-style gradient grid */}
          <SectionShell variant="muted">
            <SectionHeader label="Why Visual Drive" title="The UK's most trusted" titleAccent="place to learn" />
            <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
              {BENEFITS.map((b, i) => (
                <m.div key={b.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                      <b.icon className="h-5 w-5" strokeWidth={1.75} />
                      <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] text-primary-foreground sm:mt-6 sm:text-[1.375rem]">{b.title}</h3>
                  <div className="mt-4 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
                  <p className="mt-4 text-[12.5px] leading-[1.6] text-primary-foreground/70">{b.desc}</p>
                </m.div>
              ))}
            </div>
          </SectionShell>

          {/* Featured testimonial + stats */}
          <section className="relative isolate overflow-hidden py-14 sm:py-20">
            <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
              <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)]">
                <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
                <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
                <div className="grid lg:grid-cols-2 gap-0">
                  {/* Left — testimonial */}
                  <m.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
                    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
                    <div className="inline-flex items-center gap-2 mb-5">
                      <Star className="h-4 w-4 fill-accent text-accent" />
                      <span className="font-display text-[1.25rem] font-bold text-accent">5.0</span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">Rating</span>
                    </div>
                    <blockquote className="font-display text-xl sm:text-2xl font-semibold leading-[1.3] tracking-[-0.02em] text-white mb-6">
                      "I had 12 students booked in my first month. The dashboard is clean, the bookings are real, and the <span className="text-accent font-bold">£8.99 pays for itself</span> in a single lesson."
                    </blockquote>
                    <div className="flex items-center gap-3.5 mt-auto">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-accent to-[hsl(158_84%_37%)] grid place-items-center font-bold text-white text-sm">RP</div>
                      <div>
                        <p className="font-bold text-white text-sm">Rachel Patel</p>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">DVSA-Approved · Manchester</p>
                      </div>
                    </div>
                  </m.div>

                  {/* Right — stats grid */}
                  <div className="relative grid grid-cols-2 divide-y divide-white/10 border-t border-white/10 lg:border-t-0 lg:border-l lg:border-white/10 [&>*:nth-child(2)]:border-l [&>*:nth-child(2)]:border-white/10 [&>*:nth-child(2)]:border-t-0 [&>*:nth-child(4)]:border-l [&>*:nth-child(4)]:border-white/10">
                    {[
                      { icon: Shield, label: "DVSA verified", val: "100%" },
                      { icon: Sparkles, label: "Avg pass rate", val: "78%" },
                      { icon: MessageSquare, label: "Reply time", val: "< 2h" },
                      { icon: Trophy, label: "First-time pass", val: "62%" },
                    ].map((c, i) => (
                      <div key={c.label} className="group relative flex flex-col p-5 sm:p-6 transition-colors duration-500 hover:bg-white/[0.04]">
                        <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-white/50">{String(i + 1).padStart(2, "0")}</span>
                          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                            <c.icon className="h-5 w-5" strokeWidth={1.75} />
                          </span>
                        </div>
                        <p className="mt-5 font-display text-[1.75rem] font-semibold leading-none tracking-[-0.035em] text-white tabular-nums">{c.val}</p>
                        <div className="mt-3 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
                        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">{c.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <SectionShell variant="muted" tight>
            <SectionHeader label="Good to know" title="Common" titleAccent="questions" />
            <div className="max-w-3xl mx-auto space-y-3">
              {FAQS.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-border bg-card px-6 py-4 open:shadow-sm">
                  <summary className="cursor-pointer list-none flex items-center justify-between text-[15px] font-semibold text-foreground">
                    {f.q}
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </SectionShell>

          {/* CTA */}
          <SectionShell tight bordered={false}>
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-10 sm:p-16 text-center shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.55),0_0_40px_hsl(152_95%_42%/0.30)]">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
              <div className="relative z-10">
                <p className="mb-4 inline-flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.32em] text-accent">
                  <span className="h-px w-8 bg-accent" />Get started
                </p>
                <h2 className="font-display text-[1.75rem] sm:text-[2.5rem] font-semibold text-white mb-3 tracking-[-0.025em]">Your first lesson is <span className="italic text-accent">two minutes away</span></h2>
                <p className="text-white/75 mb-8 text-sm sm:text-base">Search instructors near you and book today.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button size="lg" className="h-12 px-8 text-[15px] font-bold bg-white hover:bg-white/90 text-primary rounded-full shadow-[0_12px_30px_-12px_hsl(var(--primary)/0.6)]" asChild>
                    <Link to="/find-instructors">Find your instructor <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                  <Button size="lg" className="h-12 px-8 text-[15px] font-bold bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary rounded-full transition-colors" asChild>
                    <Link to="/register">Create free account</Link>
                  </Button>
                </div>
              </div>
            </div>
          </SectionShell>
        </main>
        <Footer />
      </div>
    </LazyMotion>
  );
};

export default HowItWorks;
