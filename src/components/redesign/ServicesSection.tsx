import { Link, useLocation } from "react-router-dom";
import { m } from "framer-motion";
import { Search, Calendar, BookOpen, Award, BarChart3, Building2, ArrowUpRight, type LucideIcon } from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";
import imgFind from "@/assets/how-search.jpg";
import imgBook from "@/assets/how-book.jpg";
import imgTheory from "@/assets/features-bg.jpg";
import imgMock from "@/assets/how-pass.jpg";
import imgTrack from "@/assets/dashboard-preview.jpg";
import imgSchool from "@/assets/how-compare.jpg";

type Service = { icon: LucideIcon; title: string; desc: string; price: string; href: string; image: string };

const services: Service[] = [
  { icon: Search, title: "Find Instructors", desc: "Filter by postcode, price, transmission and live availability.", price: "Free for learners", href: "/find-instructors", image: imgFind },
  { icon: Calendar, title: "Real-time Booking", desc: "See open slots and book in seconds. No back-and-forth required.", price: "Same-tab checkout", href: "/find-instructors", image: imgBook },
  { icon: BookOpen, title: "Theory Practice", desc: "800+ DVSA-aligned questions, mock tests and hazard perception.", price: "Always free", href: "/test-readiness-quiz", image: imgTheory },
  { icon: Award, title: "Mock & Hazard", desc: "Full mock tests with pass marks 43/50 and 44/75 — exam-realistic.", price: "Always free", href: "/test-readiness-quiz", image: imgMock },
  { icon: BarChart3, title: "Progress Tracking", desc: "Per-skill ratings, lesson notes and a clear path to test-ready.", price: "Built-in", href: "/how-it-works", image: imgTrack },
  { icon: Building2, title: "School Tools", desc: "White-label branding, analytics and course booking for schools.", price: "From £79.99/mo", href: "/pricing", image: imgSchool },
];

const ServicesSection = () => {
  const { pathname } = useLocation();
  const onPage = pathname === "/how-it-works";

  return (
    <section className="relative overflow-hidden border-t border-border/60 bg-card/40 py-14 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background via-background/85 to-background" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-1/4 h-[400px] w-[400px] rounded-full bg-primary/[0.06] blur-[140px]" />
      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
        <SectionHeader
          label="What we do"
          index="06 disciplines"
          title="Built for learners."
          titleAccent="Built for instructors."
          description="A complete platform for the UK driving education industry — from first lesson to test pass."
        />

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {services.map((s, i) => (
            <m.article
              key={s.title}
              className="group relative flex flex-col overflow-hidden border border-border/60 bg-background transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.25)]"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "120px" }}
              transition={{ duration: 0.55, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-primary/5">
                <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/30 to-transparent" />
                <div aria-hidden className="absolute inset-0 bg-primary/10 mix-blend-multiply" />
                <span className="absolute left-5 top-5 inline-flex items-center gap-2 border border-border/70 bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] tabular-nums text-foreground/85 backdrop-blur-md">
                  <s.icon className="h-3 w-3 text-primary" strokeWidth={2} />
                  {`0${i + 1} / 06`}
                </span>
                <span className="absolute right-5 top-5 border border-primary/40 bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary backdrop-blur-md">
                  {s.price}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-7">
                <h3 className="font-display text-[1.375rem] font-semibold tracking-[-0.015em] text-foreground">{s.title}</h3>
                <p className="mt-3 flex-1 text-[14px] leading-[1.65] text-foreground/75">{s.desc}</p>
                <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground/60">Specialist tool</span>
                  <Link to={s.href} className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-primary transition-all duration-500 group-hover:gap-2.5">
                    Learn more <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </m.article>
          ))}
        </div>

        {!onPage && (
          <div className="mt-10 flex justify-center sm:mt-14">
            <Link to="/how-it-works" className="group inline-flex items-center gap-2 bg-primary px-7 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.5)] sm:px-9 sm:py-4 sm:text-[12px] sm:tracking-[0.2em]">
              See how it works
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;