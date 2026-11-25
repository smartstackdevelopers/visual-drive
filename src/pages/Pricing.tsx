import { LazyMotion, domAnimation, m } from "framer-motion";
import { useSEO } from "@/hooks/useSEO";
import { Check, Sparkles, ShieldCheck, CreditCard, RefreshCw, Star, X, ArrowRight, GraduationCap, Car, Building2, Wallet, Headphones, Zap, BookOpen, Briefcase, Users2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import PageHero from "@/components/PageHero";
import SectionShell from "@/components/section/SectionShell";
import BentoTile from "@/components/section/BentoTile";
import SectionHeader from "@/components/redesign/SectionHeader";
import pricingHeroBg from "@/assets/dashboard-preview.jpg";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

type Plan = {
  name: string;
  tagline: string;
  monthly: number | "free";
  annual: number | "free";
  desc: string;
  features: string[];
  cta: string;
  featured?: boolean;
  badge?: string;
  icon: typeof GraduationCap;
};

const PLANS: Plan[] = [
  {
    name: "Student", icon: GraduationCap, tagline: "Learn to drive",
    monthly: "free", annual: "free",
    desc: "Everything you need to find, book and pass.",
    features: ["Search 3,200+ verified instructors","Compare prices, reviews & pass rates","Instant online booking","Free theory & hazard tests","Progress tracker & lesson notes","In-app messaging"],
    cta: "Create free account",
  },
  {
    name: "Instructor", icon: Car, tagline: "Grow your business",
    monthly: 8.99, annual: 7.49,
    desc: "Reach thousands of local learners.",
    features: ["7-day free trial — no card required","Verified DVSA profile listing","Real-time availability & bookings","Earnings & payout dashboard","Lesson plans & student progress","In-app chat with students","Priority email support"],
    cta: "Start 7-day free trial",
    featured: true, badge: "Most popular",
  },
  {
    name: "Driving School", icon: Building2, tagline: "Manage your team",
    monthly: 79.99, annual: 66.99,
    desc: "Full operations for multi-instructor schools.",
    features: ["7-day free trial — no card required","School-wide management dashboard","Invite & manage instructors","Customer course requests","Unified schedule view","Dispute oversight","School branding & white-label","Dedicated account manager"],
    cta: "Start 7-day free trial",
  },
];

const VALUE_PROPS = [
  { icon: Wallet, title: "Zero commission", desc: "Keep 100% of every lesson booked through Visual Drive — forever." },
  { icon: Zap, title: "7-day free trial", desc: "Full access on Instructor & School plans. No card required to start." },
  { icon: ShieldCheck, title: "DVSA + DBS verified", desc: "Every instructor manually vetted before going live on the platform." },
  { icon: Headphones, title: "UK-based support", desc: "Human help by email — priority replies for paid plans, dedicated on School." },
];

type CompareRow = { label: string; hint?: string; values: [string | boolean, string | boolean, string | boolean] };
const COMPARE_GROUPS: { group: string; icon: typeof BookOpen; rows: CompareRow[] }[] = [
  {
    group: "Learning",
    icon: BookOpen,
    rows: [
      { label: "Find & book instructors", hint: "Search 3,200+ verified instructors", values: [true, "—", "—"] },
      { label: "Theory & hazard tests", hint: "Unlimited practice", values: [true, "—", "—"] },
      { label: "Progress tracker", values: [true, true, true] },
    ],
  },
  {
    group: "Business tools",
    icon: Briefcase,
    rows: [
      { label: "Verified profile listing", values: [false, true, true] },
      { label: "Earnings dashboard", values: [false, true, true] },
      { label: "Zero commission", hint: "Keep 100% of every lesson", values: [true, true, true] },
    ],
  },
  {
    group: "School & teams",
    icon: Users2,
    rows: [
      { label: "Manage multiple instructors", values: [false, false, true] },
      { label: "Custom course requests", values: [false, false, true] },
      { label: "School branding / white-label", values: [false, false, true] },
    ],
  },
  {
    group: "Support",
    icon: Headphones,
    rows: [
      { label: "Priority support", values: [false, true, "Dedicated"] },
    ],
  },
];

const FAQS = [
  { q: "Is Visual Drive really free for learners?", a: "Yes — completely. Learners pay nothing to search, compare or book. We only charge instructors and schools who list with us." },
  { q: "How does the 7-day free trial work?", a: "Full access to every Instructor or School feature for 7 days. No card required to start. Cancel any time before day 7 and you won't be charged." },
  { q: "Do you charge commission on lessons?", a: "Never. Instructors keep 100% of every lesson booked through Visual Drive. The subscription is the only cost." },
  { q: "Can I switch or cancel my plan?", a: "Yes — upgrade, downgrade or cancel from your dashboard in one click. Changes apply at the next billing cycle and there are no cancellation fees." },
  { q: "What payment methods do you accept?", a: "All major credit/debit cards (Visa, Mastercard, Amex), Apple Pay and Google Pay — securely processed via Stripe." },
  { q: "Is there a long-term contract?", a: "No. All plans are month-to-month (or annual if you choose to save). Cancel anytime." },
];

const TRUST = [
  { icon: ShieldCheck, label: "DVSA + DBS verified" },
  { icon: CreditCard, label: "Secure Stripe payments" },
  { icon: RefreshCw, label: "Cancel anytime" },
];

const Pricing = () => {
  const [annual, setAnnual] = useState(false);
  useSEO({
    title: "Pricing — Plans for Driving Instructors",
    description: "Free for learners. Instructors from £8.99/mo with a 7-day free trial — no card required. Zero commission, ever.",
    path: "/pricing",
    breadcrumbs: [{ name: "Pricing", path: "/pricing" }],
    ogImage: "https://visualdrive.co.uk/og/og-pricing.jpg",
  });

  const fmt = (p: Plan) => {
    const v = annual ? p.annual : p.monthly;
    if (v === "free") return "Free";
    return `£${v.toFixed(2)}`;
  };

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <PageHero
            eyebrow="Pricing"
            eyebrowIcon={Sparkles}
            title={<>Simple, <span className="italic font-medium text-[hsl(45_95%_55%)]">transparent</span> pricing</>}
            subtitle={<>Free for learners. Instructors from <span className="font-semibold text-white">£8.99/mo</span> with a 7-day free trial — zero commission.</>}
            backgroundImage={pricingHeroBg}
          >
            <div className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 p-1 backdrop-blur-sm">
              <button onClick={() => setAnnual(false)} className={`px-5 py-2 text-sm font-semibold rounded-full transition-colors ${!annual ? "bg-white text-primary" : "text-white/80 hover:text-white"}`}>Monthly</button>
              <button onClick={() => setAnnual(true)} className={`px-5 py-2 text-sm font-semibold rounded-full transition-colors ${annual ? "bg-white text-primary" : "text-white/80 hover:text-white"}`}>
                Annual <span className="ml-1 inline-block rounded-full bg-[hsl(215_90%_55%)] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">save 16%</span>
              </button>
            </div>
          </PageHero>

          {/* Trust strip — styled like homepage StatsSection */}
          <section className="relative isolate overflow-hidden border-b border-border/60 bg-background py-14 sm:py-20">
            <div aria-hidden className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-primary/[0.06] blur-[140px]" />
            <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-primary/[0.05] blur-[120px]" />

            <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
              <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
                <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
                <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />

                {[
                  { num: "01", icon: ShieldCheck, title: "DVSA + DBS verified", sub: "Every instructor manually vetted before going live." },
                  { num: "02", icon: CreditCard, title: "Secure Stripe payments", sub: "PCI-compliant checkout with all major cards & wallets." },
                  { num: "03", icon: RefreshCw, title: "Cancel anytime", sub: "No contracts. Switch, pause or stop in one click." },
                  { num: "04", icon: Star, title: "4.8/5 from 1,200+ reviews", sub: "Verified learners. Zero fake reviews, ever." },
                ].map((t, i) => (
                  <m.div key={t.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{t.num}</span>
                      <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                        <t.icon className="h-5 w-5" strokeWidth={1.75} />
                        <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-[1.125rem] font-semibold leading-tight tracking-[-0.02em] text-primary-foreground sm:mt-6 sm:text-[1.25rem]">{t.title}</h3>
                    <div className="mt-4 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
                    <p className="mt-4 text-[12.5px] leading-[1.6] text-primary-foreground/70">{t.sub}</p>
                  </m.div>
                ))}
              </div>
            </div>
          </section>

          {/* Value props */}
          <SectionShell>
            <SectionHeader label="What you get" title="Honest pricing," titleAccent="serious value" description="Every plan ships with the things instructors actually need — no upsells, no commission, no surprises." />
            <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
              {VALUE_PROPS.map((v, i) => (
                <m.div key={v.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{String(i + 1).padStart(2, "0")} / {String(VALUE_PROPS.length).padStart(2, "0")}</span>
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                      <v.icon className="h-5 w-5" strokeWidth={1.75} />
                      <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[1.125rem] font-semibold leading-tight tracking-[-0.02em] text-primary-foreground sm:mt-6 sm:text-[1.25rem]">{v.title}</h3>
                  <div className="mt-4 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
                  <p className="mt-4 text-[12.5px] leading-[1.6] text-primary-foreground/70">{v.desc}</p>
                </m.div>
              ))}
            </div>
          </SectionShell>

          {/* Plans */}
          <SectionShell variant="muted">
            <SectionHeader label="Plans" title="Built for every stage of" titleAccent="the journey" description="Choose what fits today. Switch any time — no contracts, no penalties." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
              {PLANS.map((plan, i) => (
                <m.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className={`group relative rounded-[1.75rem] p-8 flex flex-col overflow-hidden ${
                    plan.featured
                      ? "pt-14 border border-white/10 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] text-white shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.55),0_0_40px_hsl(152_95%_42%/0.30)] ring-1 ring-inset ring-white/10 lg:scale-[1.03] z-10"
                      : "border border-border bg-card hover:border-primary/40 hover:shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.25)] transition-all"
                  }`}
                >
                  {plan.featured && (
                    <>
                      <div aria-hidden className="pointer-events-none absolute -left-20 top-0 h-56 w-56 rounded-full bg-accent/25 blur-[90px]" />
                      <div aria-hidden className="pointer-events-none absolute -right-20 bottom-0 h-56 w-56 rounded-full bg-accent/15 blur-[90px]" />
                      <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
                    </>
                  )}
                  {plan.badge && (
                    <span className="absolute top-4 left-1/2 -translate-x-1/2 z-10 rounded-full border border-accent/40 bg-accent px-4 py-1 text-[10px] font-bold text-white uppercase tracking-[0.2em] shadow-[0_8px_24px_-8px_hsl(152_95%_42%/0.6)]">
                      {plan.badge}
                    </span>
                  )}

                  <div className="relative mb-6">
                    <div className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ${plan.featured ? "bg-white/15 border border-white/20 text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]" : "bg-primary/10 border border-primary/20 text-primary"}`}>
                      <plan.icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <p className={`font-mono text-[10px] uppercase tracking-[0.24em] mb-2 ${plan.featured ? "text-accent" : "text-primary font-bold"}`}>{plan.tagline}</p>
                    <h3 className={`font-display text-2xl font-semibold mb-1.5 tracking-[-0.01em] ${plan.featured ? "text-white" : "text-foreground"}`}>{plan.name}</h3>
                    <p className={`text-[13px] leading-relaxed ${plan.featured ? "text-white/80" : "text-muted-foreground"}`}>{plan.desc}</p>
                  </div>

                  <div className="relative mb-1 flex items-baseline gap-2">
                    <span className={`font-display text-[3.25rem] font-semibold tracking-[-0.03em] leading-none ${plan.featured ? "text-white" : "text-foreground"}`}>{fmt(plan)}</span>
                    {plan.monthly !== "free" && (<span className={`text-sm font-medium ${plan.featured ? "text-white/70" : "text-muted-foreground"}`}>/ month</span>)}
                    {plan.monthly === "free" && <span className={`text-sm ${plan.featured ? "text-white/70" : "text-muted-foreground"}`}>forever</span>}
                  </div>
                  {plan.monthly !== "free" && annual && (
                    <p className={`mt-2 mb-6 text-xs font-semibold ${plan.featured ? "text-accent" : "text-primary"}`}>Billed annually — save £{((+plan.monthly - +plan.annual) * 12).toFixed(2)}/yr</p>
                  )}
                  <div aria-hidden className={`my-6 h-px ${plan.featured ? "bg-white/15" : "bg-border"}`} />

                  <ul className="relative space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm">
                        <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${plan.featured ? "bg-accent text-white shadow-[0_0_10px_hsl(var(--accent)/0.5)]" : "bg-primary/10 text-primary"}`}>
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </div>
                        <span className={`leading-snug ${plan.featured ? "text-white/95" : "text-foreground/90"}`}>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`relative w-full h-12 font-bold text-[14px] rounded-full tracking-wide transition-all ${plan.featured ? "bg-white hover:bg-white/95 text-primary shadow-[0_12px_30px_-8px_rgba(255,255,255,0.45)] hover:scale-[1.02]" : "bg-foreground hover:bg-foreground/90 text-background"}`}
                    asChild
                  >
                    <Link to="/register">{plan.cta} <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
                  </Button>
                </m.div>
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground mt-10">All prices in GBP. VAT included where applicable. No setup fees, no commission, no hidden charges.</p>
          </SectionShell>

          {/* Comparison Matrix */}
          <SectionShell>
            <SectionHeader label="Compare" title="Every feature," titleAccent="side by side" />
            <div className="relative max-w-5xl mx-auto pt-4">
              <div aria-hidden className="pointer-events-none absolute -inset-x-10 -top-10 -bottom-10 -z-10 rounded-[2.5rem] bg-gradient-to-b from-primary/[0.06] via-transparent to-transparent blur-2xl" />
              {/* Floating MOST POPULAR badge — outside clipped table */}
              <span
                className="absolute top-[4px] z-30 -translate-x-1/2 rounded-full bg-[hsl(215_90%_55%)] border border-[hsl(215_90%_65%/0.6)] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-[0_10px_24px_-6px_hsl(215_90%_45%/0.55)] whitespace-nowrap hidden sm:block"
                style={{ left: "66.13%" }}
              >
                <span className="mr-1">★</span>Most popular
              </span>
              <span className="absolute left-1/2 top-[4px] z-30 -translate-x-1/2 rounded-full bg-[hsl(215_90%_55%)] border border-[hsl(215_90%_65%/0.6)] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-[0_10px_24px_-6px_hsl(215_90%_45%/0.55)] whitespace-nowrap sm:hidden">
                <span className="mr-1">★</span>Most popular
              </span>
              <div className="relative rounded-[1.75rem] border border-border/70 bg-card shadow-[0_40px_120px_-50px_hsl(var(--primary)/0.35)] overflow-hidden">
                {/* Continuous featured column highlight that spans entire table */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 z-0 hidden sm:block"
                  style={{ left: "calc(1.5/4.65 * 100% + 1/4.65 * 100%)", width: "calc(1.15/4.65 * 100%)" }}
                >
                  <div className="h-full w-full bg-gradient-to-b from-primary/[0.05] via-primary/[0.03] to-transparent border-x border-primary/15" />
                </div>

                {/* Header */}
                <div className="relative grid grid-cols-[1.5fr_1fr_1.15fr_1fr] border-b border-border/70 bg-gradient-to-b from-secondary/60 to-transparent overflow-visible">
                  <div className="hidden sm:flex flex-col justify-end px-5 pb-5 pt-7 sm:px-7">
                    <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">Compare plans</p>
                    <p className="mt-1.5 font-display text-[15px] font-semibold tracking-tight text-foreground">All features</p>
                  </div>
                  <div className="sm:hidden col-span-1" />
                  {[
                    { icon: GraduationCap, name: "Student", price: "Free", featured: false },
                    { icon: Car, name: "Instructor", price: "£8.99", per: "/mo", featured: true },
                    { icon: Building2, name: "School", price: "£79.99", per: "/mo", featured: false },
                  ].map((col) => (
                    <div key={col.name} className={`relative px-3 pb-6 pt-10 text-center ${col.featured ? "bg-gradient-to-b from-[hsl(165_75%_12%)] via-primary to-primary" : "border-l border-border/70"}`}>
                      <span className={`mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ${col.featured ? "bg-white/25 text-white ring-white/50" : "bg-primary/[0.07] text-primary ring-primary/15"}`}>
                        <col.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      </span>
                      <p className={`font-display text-[15px] font-semibold tracking-tight ${col.featured ? "text-white" : "text-foreground"}`}>{col.name}</p>
                      <p className={`mt-1.5 font-display text-[22px] font-bold tabular-nums leading-none ${col.featured ? "text-white" : "text-foreground"}`}>
                        {col.price}
                        {col.per && <span className={`font-mono text-[11px] font-medium ml-1 ${col.featured ? "text-white/85" : "text-muted-foreground"}`}>{col.per}</span>}
                      </p>
                    </div>
                  ))}
                </div>
                {/* Rows */}
                <div className="relative">
                  {COMPARE_GROUPS.map((group, gi) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.group}>
                        <div className="grid grid-cols-[1.5fr_1fr_1.15fr_1fr] border-y border-border/60 bg-gradient-to-r from-secondary/60 via-secondary/40 to-secondary/20">
                          <div className="flex items-center gap-2.5 px-5 py-3 sm:px-7">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-primary/15">
                              <GroupIcon className="h-3.5 w-3.5" strokeWidth={2} />
                            </span>
                            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.28em] text-foreground">{group.group}</span>
                          </div>
                          <div /><div /><div />
                        </div>
                        {group.rows.map((row, i) => {
                          const zebra = i % 2 === 1;
                          return (
                            <div key={row.label} className={`group/row relative grid grid-cols-[1.5fr_1fr_1.15fr_1fr] items-stretch border-b border-border/40 transition-colors ${zebra ? "bg-secondary/15" : ""} hover:bg-primary/[0.03]`}>
                              <div className="flex flex-col justify-center px-5 py-4 sm:px-7">
                                <span className="text-[13.5px] font-medium text-foreground">{row.label}</span>
                                {row.hint && <span className="text-[11.5px] text-muted-foreground mt-0.5">{row.hint}</span>}
                              </div>
                              {row.values.map((v, vi) => {
                                const featured = vi === 1;
                                return (
                                  <div key={vi} className="relative flex items-center justify-center px-3 py-4 text-center">
                                    {v === true ? (
                                      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full ring-1 transition-transform group-hover/row:scale-110 ${featured ? "bg-primary text-white ring-primary/40 shadow-[0_6px_16px_-6px_hsl(var(--primary)/0.6)]" : "bg-primary/10 text-primary ring-primary/20"}`}>
                                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                      </span>
                                    ) : v === false ? (
                                      <span className="inline-flex h-6 w-6 items-center justify-center text-muted-foreground/30">
                                        <X className="h-4 w-4" strokeWidth={2} />
                                      </span>
                                    ) : v === "—" ? (
                                      <span className="font-mono text-sm text-muted-foreground/30">—</span>
                                    ) : (
                                      <span className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] ring-1 ${featured ? "bg-primary text-white ring-primary/40 shadow-[0_6px_16px_-6px_hsl(var(--primary)/0.6)]" : "bg-accent/20 text-foreground ring-accent/30"}`}>{v}</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                  {/* CTA footer row */}
                  <div className="relative grid grid-cols-[1.5fr_1fr_1.15fr_1fr] items-center bg-gradient-to-b from-transparent to-secondary/30">
                    <div className="hidden sm:flex items-center gap-2 px-5 py-5 sm:px-7">
                      <Sparkles className="h-3.5 w-3.5 text-accent" />
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Get started</span>
                    </div>
                    <div className="sm:hidden col-span-1" />
                    {[
                      { label: "Sign up", href: "/register", featured: false },
                      { label: "Start trial", href: "/register?role=instructor", featured: true },
                      { label: "Start trial", href: "/register?role=school_owner", featured: false },
                    ].map((c, i) => (
                      <div key={i} className="relative flex items-center justify-center px-3 py-5">
                        <Button asChild size="sm" className={`h-9 rounded-full px-4 text-[12px] font-bold ${c.featured ? "bg-primary text-white hover:bg-primary/90 shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.5)]" : "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1] border border-border"}`}>
                          <Link to={c.href}>{c.label} <ArrowRight className="ml-1 h-3 w-3" /></Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-5 text-center text-[11.5px] text-muted-foreground">All plans include zero commission, secure payments, and free cancellation up to 24h before any lesson.</p>
            </div>
          </SectionShell>

          {/* Testimonial */}
          <SectionShell variant="muted" tight>
            <div className="relative mx-auto max-w-5xl">
              <div className="relative grid gap-0 overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-[0_40px_120px_-50px_hsl(var(--primary)/0.35)] md:grid-cols-[1.1fr_2fr]">
                {/* Left: brand panel with author */}
                <div className="relative isolate overflow-hidden bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-8 sm:p-10 flex flex-col justify-between min-h-[280px]">
                  <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/30 blur-[80px]" />
                  <div aria-hidden className="pointer-events-none absolute -left-10 -bottom-10 h-48 w-48 rounded-full bg-[hsl(215_90%_70%)]/30 blur-[80px]" />
                  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
                  <div className="relative">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 backdrop-blur px-3 py-1">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-[hsl(42_95%_65%)] text-[hsl(42_95%_65%)]" />)}
                      </div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">5.0</span>
                    </div>
                    <p className="mt-5 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-white/70">Verified instructor</p>
                  </div>
                  <div className="relative mt-8 flex items-center gap-3.5">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white font-display text-base font-bold text-primary ring-2 ring-white/30 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.4)]">RP</div>
                    <div>
                      <p className="font-display text-base font-bold text-white leading-tight">Rachel Patel</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70 mt-1">DVSA-approved</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">Manchester</p>
                    </div>
                  </div>
                </div>
                {/* Right: quote */}
                <div className="relative px-7 py-10 sm:px-12 sm:py-14 flex flex-col justify-center">
                  <span aria-hidden className="absolute right-8 top-4 font-display text-[8rem] leading-none text-primary/[0.06] sm:text-[10rem] select-none">"</span>
                  <div className="relative">
                    <p className="font-display text-[1.5rem] sm:text-[1.875rem] font-medium leading-[1.25] tracking-tight text-foreground">
                      "I had <span className="rounded-md bg-accent/15 px-1.5 text-primary">12 students booked</span> in my first month. The dashboard is clean, the bookings are real, and the <span className="font-bold text-primary">£8.99 pays for itself</span> in a single lesson."
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border/60 pt-5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl font-bold text-primary tabular-nums">12</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">students / month</span>
                      </div>
                      <div className="hidden sm:block h-8 w-px bg-border" />
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl font-bold text-primary tabular-nums">0%</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">commission</span>
                      </div>
                      <div className="hidden sm:block h-8 w-px bg-border" />
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl font-bold text-primary tabular-nums">7d</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">free trial</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SectionShell>

          {/* FAQ */}
          <SectionShell>
            <SectionHeader label="FAQ" title="Questions," titleAccent="answered" />
            <div className="max-w-2xl mx-auto">
              <Accordion type="single" collapsible className="space-y-3">
                {FAQS.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="rounded-2xl border border-border bg-card px-6 data-[state=open]:shadow-sm">
                    <AccordionTrigger className="text-[15px] font-semibold hover:no-underline py-5 text-foreground text-left">{faq.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-5 leading-relaxed">{faq.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </SectionShell>

          {/* CTA */}
          <SectionShell tight bordered={false}>
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-10 sm:p-16 text-center shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.55),0_0_40px_hsl(152_95%_42%/0.30)]">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
              <div className="relative z-10">
                <p className="mb-4 inline-flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.32em] text-accent">
                  <span className="h-px w-8 bg-accent" />Get started
                </p>
                <h2 className="font-display text-[1.75rem] sm:text-[2.5rem] font-semibold text-white mb-3 tracking-[-0.025em]">
                  Start free. <span className="italic text-accent">Cancel anytime.</span>
                </h2>
                <p className="text-white/80 mb-8 text-sm sm:text-base max-w-md mx-auto">7 days of full access. No card required. No commission. Ever.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button size="lg" className="h-12 px-8 text-[15px] font-bold bg-white hover:bg-white/95 text-primary rounded-full shadow-[0_12px_30px_-10px_rgba(255,255,255,0.45)] hover:scale-[1.02] transition-all" asChild>
                    <Link to="/register">Create account <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                  <Button size="lg" className="h-12 px-8 text-[15px] font-bold bg-transparent border-2 border-white/80 text-white hover:bg-white hover:text-primary rounded-full transition-colors" asChild>
                    <Link to="/contact">Talk to sales</Link>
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

export default Pricing;
