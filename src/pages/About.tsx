import { LazyMotion, domAnimation, m } from "framer-motion";
import { Heart, Lightbulb, Users, Award, ArrowRight, Quote, Shield, Newspaper } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";
import PageHero from "@/components/PageHero";
import SectionShell from "@/components/section/SectionShell";
import BentoTile from "@/components/section/BentoTile";
import SectionHeader from "@/components/redesign/SectionHeader";
import aboutHero from "@/assets/about-hero.jpg";

const VALUES = [
  { icon: Heart, title: "Learner first", desc: "Every product decision starts with the question: does this help someone pass their test?" },
  { icon: Lightbulb, title: "Radical transparency", desc: "Real reviews. Real pass rates. Real pricing. No paid promotions, no hidden fees." },
  { icon: Award, title: "Quality over quantity", desc: "We'd rather list 3,200 brilliant instructors than 32,000 unverified ones." },
  { icon: Users, title: "Built with the community", desc: "Every feature is shaped by learners, instructors and schools who actually use it." },
];

const TEAM = [
  { name: "Bilal Hussain", role: "Founder & CEO", initials: "BH", bio: "Ex-Deliveroo PM. Built Visual Drive after spending six weeks failing to find a decent instructor." },
  { name: "Aisha Khan", role: "Head of Product", initials: "AK", bio: "10 years designing accessible products at Google and Monzo. Lives for crisp UX." },
  { name: "Marcus Reid", role: "Head of Operations", initials: "MR", bio: "Just Eat ops veteran. Keeps 3,200+ instructor accounts running like clockwork." },
  { name: "Sophie Turner", role: "Head of Marketing", initials: "ST", bio: "Brand strategist from Revolut. Turns press releases into stories worth reading." },
];

const MILESTONES = [
  { year: "2024", title: "The idea", desc: "Bilal gives up after six weeks of unanswered instructor phone calls. Visual Drive is sketched on a napkin in a Pret near Old Street." },
  { year: "2024", title: "Soft launch", desc: "Goes live with 200 hand-picked instructors in London and Manchester. First 100 students book within 48 hours." },
  { year: "2025", title: "Nationwide", desc: "Expands to 50+ UK cities. Crosses 2,000 instructors and 15,000 bookings. Launches the instructor dashboard." },
  { year: "2026", title: "Today", desc: "3,200+ verified instructors. 25,000+ lessons booked. 4.8★ average rating. Driving schools join the platform." },
];

const STATS = [
  { value: "3,200+", label: "Verified instructors" },
  { value: "50+", label: "UK cities" },
  { value: "25,000+", label: "Lessons booked" },
  { value: "4.8★", label: "Average rating" },
];

const PRESS = ["The Guardian", "TechCrunch", "The Times", "Sifted", "BBC", "Auto Express"];

const About = () => {
  useSEO({
    title: "About Us — Our Mission & Team",
    description: "Learn about Visual Drive's mission to make finding a driving instructor easy, transparent, and free for UK learners. Meet the team behind the platform.",
    path: "/about",
    breadcrumbs: [{ name: "About", path: "/about" }],
    ogImage: "https://visualdrive.co.uk/og/og-about.jpg",
  });

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <PageHero
            eyebrow="Our story"
            eyebrowIcon={Shield}
            title={<>We're rebuilding how the UK <span className="italic font-medium text-[hsl(45_95%_55%)]">learns to drive</span></>}
            subtitle="A mission to make finding a great instructor simple, transparent, and free — for every learner, in every postcode."
            backgroundImage={aboutHero}
          />

          {/* Press strip */}
          <SectionShell tight bordered={false} className="!py-8" variant="muted">
            <p className="text-center text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground mb-5 flex items-center justify-center gap-2">
              <Newspaper className="h-3 w-3" /> As featured in
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
              {PRESS.map((p) => (
                <span key={p} className="font-display text-base sm:text-lg font-semibold text-muted-foreground/70 tracking-tight">{p}</span>
              ))}
            </div>
          </SectionShell>

          {/* Problem / Solution */}
          <SectionShell>
            <SectionHeader label="The mission" title="Finding a driving instructor" titleAccent="should be easy" description="It isn't. We fixed that." />
            <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
              <BentoTile index={0} eyebrow="The problem" className="bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] border-primary/30 !text-white shadow-[0_20px_50px_-20px_hsl(158_84%_37%/0.35)]">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em] mb-4">Finding a driving instructor in the UK is broken.</h3>
                <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed">
                  Outdated directories. Unanswered phone calls. No way to compare. Zero transparency on pricing, pass rates or quality. Learners give up before they even start.
                </p>
              </BentoTile>
              <BentoTile index={1} eyebrow="Our fix" featured className="bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] border-primary/30 !text-white shadow-[0_20px_50px_-20px_hsl(158_84%_37%/0.35)]">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em] mb-4">One trusted home for learning to drive.</h3>
                <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed">
                  Search 3,200+ DVSA-verified instructors, compare real reviews and pass rates, then book instantly — all in under two minutes. Free for learners. Zero commission for instructors. Always.
                </p>
              </BentoTile>
            </div>
          </SectionShell>

          {/* Stats */}
          <SectionShell variant="muted" tight bordered>
            <div className="grid grid-cols-2 md:grid-cols-4 relative overflow-hidden rounded-2xl bg-gradient-to-b from-primary/[0.03] to-transparent border border-primary/10">
              {STATS.map((s, i) => (
                <m.div key={s.label} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="relative py-8 sm:py-10 text-center group">
                  <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-border/50 to-transparent hidden md:block" />
                  <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent md:hidden" />
                  <p className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-primary tracking-[-0.02em] group-hover:scale-105 transition-transform duration-300">{s.value}</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-2.5 uppercase tracking-wider font-medium">{s.label}</p>
                </m.div>
              ))}
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.04),transparent_70%)]" />
            </div>
          </SectionShell>

          {/* Founder quote */}
          <SectionShell>
            <div className="max-w-4xl mx-auto">
              <m.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-10 sm:p-14 text-center overflow-hidden shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.45),0_0_40px_hsl(152_95%_42%/0.25)]">
                <span aria-hidden className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
                <span aria-hidden className="pointer-events-none absolute -left-24 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-accent/20 blur-[90px]" />
                <Quote className="h-12 w-12 text-accent/70 mx-auto mb-6" />
                <p className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-medium leading-snug text-white tracking-[-0.01em] mb-7">
                  "I tried for six weeks to find a decent instructor. The websites were broken, half the numbers didn't work, and I had no way to know who was good. So I built the thing I wished existed."
                </p>
                <div className="flex items-center justify-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-accent to-[hsl(158_84%_37%)] grid place-items-center font-bold text-white ring-1 ring-inset ring-white/30">BH</div>
                  <div className="text-left">
                    <p className="font-bold text-white text-sm">Bilal Hussain</p>
                    <p className="text-xs text-white/70">Founder & CEO, Visual Drive</p>
                  </div>
                </div>
              </m.div>
            </div>
          </SectionShell>

          {/* Values */}
          <SectionShell variant="muted">
            <SectionHeader label="Our values" title="What we" titleAccent="stand for" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
              {VALUES.map((v, i) => (
                <BentoTile key={v.title} index={i} total={VALUES.length} className="bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] border-primary/30 !text-white !p-8 shadow-[0_20px_50px_-20px_hsl(158_84%_37%/0.35)]">
                  <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center text-accent ring-1 ring-inset ring-accent/40 mb-5">
                    <v.icon className="h-7 w-7" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display font-semibold text-xl text-white tracking-[-0.01em] mb-3">{v.title}</h3>
                  <p className="text-[15px] text-white/90 leading-relaxed">{v.desc}</p>
                </BentoTile>
              ))}
            </div>
          </SectionShell>

          {/* Timeline */}
          <SectionShell>
            <SectionHeader label="The journey" title="From napkin" titleAccent="to nationwide" />
            <div className="relative max-w-3xl mx-auto">
              <div aria-hidden className="absolute left-7 top-2 bottom-2 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent hidden sm:block" />
              <div className="space-y-6">
                {MILESTONES.map((mi, i) => (
                  <m.div key={mi.title + i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="flex gap-5 sm:gap-7 items-start">
                    <div className="relative z-10 shrink-0 h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-[hsl(152_95%_42%)] flex items-center justify-center shadow-lg shadow-primary/30 ring-4 ring-background">
                      <span className="text-xs font-extrabold text-white">{mi.year}</span>
                    </div>
                    <div className="group relative flex-1 rounded-2xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-5 sm:p-6 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-20px_hsl(158_84%_37%/0.45),0_0_30px_hsl(152_95%_42%/0.25)] transition-all duration-500">
                      <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-primary to-transparent transition-transform duration-700 group-hover:scale-x-100" />
                      <h3 className="font-display text-lg sm:text-xl font-semibold mb-1.5 text-white tracking-[-0.01em]">{mi.title}</h3>
                      <p className="text-white/75 leading-relaxed text-sm">{mi.desc}</p>
                    </div>
                  </m.div>
                ))}
              </div>
            </div>
          </SectionShell>

          {/* Team */}
          <SectionShell variant="muted">
            <SectionHeader label="The team" title="The people" titleAccent="behind it" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
              {TEAM.map((t, i) => (
                <BentoTile key={t.name} index={i} total={TEAM.length} className="bg-gradient-to-br from-[hsl(230_70%_18%)] via-primary to-[hsl(220_90%_28%)] border-primary/30 !text-white">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-accent to-[hsl(215_90%_55%)] grid place-items-center font-bold text-white text-base mb-4 ring-1 ring-inset ring-white/20">
                    {t.initials}
                  </div>
                  <h3 className="font-display font-semibold text-base text-white tracking-[-0.01em]">{t.name}</h3>
                  <p className="text-[10px] text-accent font-semibold mt-1 mb-2.5 uppercase tracking-[0.18em]">{t.role}</p>
                  <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">{t.bio}</p>
                </BentoTile>
              ))}
            </div>
          </SectionShell>

          {/* CTA */}
          <SectionShell tight bordered={false}>
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary via-primary to-[hsl(220_90%_28%)] p-10 sm:p-16 text-center shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.55)]">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
              <div className="relative z-10">
                <p className="mb-4 inline-flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.32em] text-accent">
                  <span className="h-px w-8 bg-accent" />Join us
                </p>
                <h2 className="font-display text-[1.75rem] sm:text-[2.5rem] font-semibold text-white mb-3 tracking-[-0.025em]">Join <span className="italic text-[hsl(45_95%_55%)]">25,000+</span> UK learners</h2>
                <p className="text-white/75 max-w-md mx-auto mb-8 text-sm sm:text-base">Find your perfect instructor and book your first lesson today.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button size="lg" className="h-12 px-8 text-[15px] font-bold bg-white hover:bg-white/90 text-primary rounded-full shadow-[0_12px_30px_-12px_hsl(var(--primary)/0.6)]" asChild>
                    <Link to="/find-instructors">Find an instructor <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                  <Button size="lg" className="h-12 px-8 text-[15px] font-bold bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary rounded-full transition-colors" asChild>
                    <Link to="/register">Create account</Link>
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

export default About;
