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
  { icon: BookOpen, title: "Theory Practice", desc: "800+ DVSA-aligned questions, mock tests and hazard perception.", price: "Always free", href: "/quiz", image: imgTheory },
  { icon: Award, title: "Mock & Hazard", desc: "Full mock tests with pass marks 43/50 and 44/75 — exam-realistic.", price: "Always free", href: "/quiz", image: imgMock },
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
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-primary/20 bg-card/95 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_20px_50px_-15px_hsl(var(--primary)/0.22),0_0_25px_hsl(var(--accent)/0.15)] backdrop-blur-md"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "120px" }}
              transition={{ duration: 0.55, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-primary/5">
                <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
                <div aria-hidden className="absolute inset-0 bg-primary/10 mix-blend-multiply" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/90 px-3 py-1.5 text-xs font-bold text-foreground backdrop-blur-md shadow-sm">
                  <s.icon className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
                  {`0${i + 1} / 06`}
                </span>
                <span className="absolute right-4 top-4 rounded-xl border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary backdrop-blur-md shadow-sm">
                  {s.price}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="font-display text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">{s.title}</h3>
                <p className="mt-2.5 flex-1 text-sm sm:text-base leading-relaxed text-foreground/80">{s.desc}</p>
                <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                  <span className="text-xs font-semibold text-muted-foreground">VisualDrive Core</span>
                  <Link to={s.href} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary transition-all duration-300 group-hover:gap-2.5">
                    Explore feature <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </m.article>
          ))}
        </div>

        {!onPage && (
          <div className="mt-12 flex justify-center sm:mt-16">
            <Link to="/how-it-works" className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-primary via-emerald-600 to-accent px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-[0_10px_25px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_14px_35px_hsl(var(--primary)/0.7)] transition-all hover:scale-[1.02]">
              See Full Step-by-Step Guide
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;