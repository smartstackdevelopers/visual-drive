import { useRef, MouseEvent } from "react";
import { Link } from "react-router-dom";
import { m, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";
import { ArrowUpRight, Search, Calendar, Trophy, Sparkles } from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";
import imgDiscover from "@/assets/how-search.jpg";
import imgSchedule from "@/assets/how-book.jpg";
import imgPass from "@/assets/how-pass.jpg";

interface Tile {
  tag: string;
  badge: string;
  title: string;
  copy: string;
  Icon: typeof Search;
  image: string;
  href: string;
}

const tiles: Tile[] = [
  {
    tag: "01 — Discover",
    badge: "3,200+ Verified ADIs",
    title: "Compare instructors",
    copy: "DVSA-verified profiles, reviews, hourly rates and live calendar availability — side by side.",
    Icon: Search,
    image: imgDiscover,
    href: "/find-instructors",
  },
  {
    tag: "02 — Schedule",
    badge: "Instant 60s Booking",
    title: "Real-time booking",
    copy: "Pick an open slot and confirm in seconds. Automatic calendar sync, reminders and zero pupil fees.",
    Icon: Calendar,
    image: imgSchedule,
    href: "/find-instructors",
  },
  {
    tag: "03 — Pass",
    badge: "93.4% 1st-Time Pass",
    title: "Test-ready learner",
    copy: "Per-skill competency ratings, 800+ DVSA theory questions, mock exams and a clear path to test day.",
    Icon: Trophy,
    image: imgPass,
    href: "/quiz",
  },
];

const TiltCard = ({ tag, badge, title, copy, Icon, image, href }: Tile) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 14 });
  const glowX = useTransform(x, [-0.5, 0.5], ["0%", "100%"]);
  const glowY = useTransform(y, [-0.5, 0.5], ["0%", "100%"]);
  const glowBg = useMotionTemplate`radial-gradient(400px circle at ${glowX} ${glowY}, hsl(var(--primary) / 0.22), transparent 60%)`;

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <Link to={href} className="block h-full">
      <m.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
        className="group relative h-full overflow-hidden rounded-3xl border border-border/80 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_25px_60px_-15px_hsl(var(--primary)/0.25),0_0_30px_hsl(var(--accent)/0.18)]"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-primary/5">
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div aria-hidden className="absolute inset-0 bg-primary/15 mix-blend-multiply" />
          <m.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: glowBg }}
          />

          {/* Floating Icon */}
          <div className="absolute bottom-5 right-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/40 bg-background/90 text-primary backdrop-blur-md shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.5)]">
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>

          {/* Step Tag */}
          <span className="absolute left-5 top-5 border border-border/70 bg-background/85 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/85 backdrop-blur-md rounded-xl">
            {tag}
          </span>

          {/* Micro Stat Pill */}
          <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-xl border border-accent/40 bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent backdrop-blur-md shadow-[0_0_12px_hsl(var(--accent)/0.2)]">
            <Sparkles className="h-3 w-3" />
            {badge}
          </span>
        </div>

        <div className="flex flex-col gap-3 p-6 sm:p-7">
          <h3 className="font-display text-[1.4rem] font-bold tracking-[-0.02em] text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          <p className="text-[14px] leading-[1.65] text-muted-foreground">{copy}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-primary transition-all duration-300 group-hover:gap-2.5">
            Explore feature <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </m.div>
    </Link>
  );
};

const InteractiveShowcase = () => (
  <section className="relative isolate overflow-hidden border-t border-border/60 bg-background py-16 sm:py-28">
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/3 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[160px]"
    />
    <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
      <SectionHeader
        label="The journey"
        index="03 stages"
        title="Move your cursor."
        titleAccent="Feel the journey."
        description="An interactive showcase of the three stages every Visual Drive learner moves through."
      />
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {tiles.map((t, i) => (
          <m.div
            key={t.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "120px" }}
            transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard {...t} />
          </m.div>
        ))}
      </div>
    </div>
  </section>
);

export default InteractiveShowcase;
