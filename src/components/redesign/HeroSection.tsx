import { useState } from "react";
import { m } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Car,
  ShieldCheck,
  Clock,
  Star,
  Users,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BookOpen,
} from "lucide-react";

const HeroSection = () => {
  const [postcode, setPostcode] = useState("");
  const [transmission, setTransmission] = useState<"all" | "manual" | "automatic">("all");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (postcode.trim()) params.set("location", postcode.trim());
    if (transmission !== "all") params.set("transmission", transmission);
    navigate(`/find-instructors?${params.toString()}`);
  };

  const quickCities = ["London", "Manchester", "Birmingham", "Leeds", "Bristol"];

  return (
    <section className="relative isolate overflow-hidden bg-background pt-6 pb-12 sm:pt-10 sm:pb-16">
      {/* Radiant Emerald Ambient Glow Flares */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[580px] w-[750px] -translate-x-1/2 rounded-full bg-gradient-to-b from-accent/25 via-primary/15 to-transparent blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/3 -left-32 -z-10 h-[400px] w-[400px] rounded-full bg-accent/20 blur-[130px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-32 -z-10 h-[400px] w-[400px] rounded-full bg-primary/15 blur-[130px]"
      />

      {/* Subtle Dot Grid for modern tech texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(hsl(var(--primary)/0.08)_1px,transparent_1px)] [background-size:24px_24px] opacity-60"
      />

      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
        {/* Top Eyebrow Badge */}
        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.08] px-4 py-1.5 shadow-[0_0_20px_hsl(var(--accent)/0.25)] backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              UK's #1 Driving School & Learner Network
            </span>
          </div>
        </m.div>

        {/* Main Clean Headline */}
        <div className="mx-auto mt-6 max-w-4xl text-center">
          <m.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-[2.25rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl"
          >
            Learn to Drive with Confidence.{" "}
            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-emerald-700">
              Pass First Time.
            </span>
          </m.h1>

          <m.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-muted-foreground sm:text-[18px]"
          >
            Connect with 3,200+ DVSA-verified driving instructors across the UK. Instant live booking, 800+ free theory questions, and zero booking fees for learners.
          </m.p>
        </div>

        {/* Modern Interactive Search Card (Instant UX value) */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3 }}
          className="mx-auto mt-8 max-w-3xl"
        >
          <form
            onSubmit={handleSearch}
            className="relative rounded-3xl border border-primary/25 bg-card/95 p-3 sm:p-4 shadow-[0_20px_50px_-15px_hsl(var(--primary)/0.20),0_0_35px_-5px_hsl(var(--accent)/0.25)] backdrop-blur-xl"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              {/* Location Input */}
              <div className="relative flex-1">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
                <input
                  type="text"
                  placeholder="Enter UK postcode or city (e.g. Manchester, SW1)"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  className="w-full h-12 rounded-2xl border border-border/80 bg-background pl-11 pr-4 text-sm font-medium text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              {/* Transmission Selector Pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl border border-border/80 bg-background/80">
                <button
                  type="button"
                  onClick={() => setTransmission("all")}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    transmission === "all"
                      ? "bg-primary text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setTransmission("manual")}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    transmission === "manual"
                      ? "bg-primary text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Manual
                </button>
                <button
                  type="button"
                  onClick={() => setTransmission("automatic")}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    transmission === "automatic"
                      ? "bg-primary text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Automatic
                </button>
              </div>

              {/* Glowing Search Button */}
              <button
                type="submit"
                className="group relative inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary via-emerald-600 to-accent px-7 text-sm font-bold text-white shadow-[0_10px_30px_-5px_hsl(var(--primary)/0.5),0_0_20px_hsl(var(--accent)/0.35)] hover:shadow-[0_14px_40px_-5px_hsl(var(--primary)/0.7),0_0_30px_hsl(var(--accent)/0.5)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.99]"
              >
                <Search className="h-4 w-4" />
                <span>Search Instructors</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* Quick Cities suggestions */}
            <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-border/50 px-1 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground/80">Popular:</span>
              {quickCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setPostcode(city);
                    navigate(`/find-instructors?location=${city}`);
                  }}
                  className="rounded-lg bg-secondary/80 px-2.5 py-1 text-xs font-medium text-foreground/75 hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  {city}
                </button>
              ))}
            </div>
          </form>
        </m.div>

        {/* Trust Badges Bar */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
        >
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            100% DVSA Verified Instructors
          </span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Zero Booking Commission for Pupils
          </span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            800+ Free DVSA Theory Practice
          </span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            4.8/5 Star Rating from 1,200+ Reviews
          </span>
        </m.div>

        {/* 4 Key Pillar Cards with Light Green & White Glow */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mx-auto mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6 max-w-5xl"
        >
          {[
            {
              icon: ShieldCheck,
              value: "DVSA Verified",
              label: "All ADIs rigorously verified",
              link: "/find-instructors",
            },
            {
              icon: Clock,
              value: "60-Second Booking",
              label: "Instant live calendar slots",
              link: "/find-instructors",
            },
            {
              icon: BookOpen,
              value: "800+ Theory Tests",
              label: "Free mock exams & AI tutor",
              link: "/quiz",
            },
            {
              icon: Users,
              value: "25,000+ Lessons",
              label: "Trusted UK-wide network",
              link: "/how-it-works",
            },
          ].map((item, i) => (
            <Link
              key={i}
              to={item.link}
              className="group relative flex flex-col rounded-2xl border border-border/80 bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_16px_36px_-10px_hsl(var(--primary)/0.20),0_0_20px_hsl(var(--accent)/0.15)] backdrop-blur-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_15px_hsl(var(--accent)/0.5)]">
                <item.icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-3 font-display text-[15px] font-bold text-foreground sm:text-[16px]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground leading-snug">
                {item.label}
              </p>
            </Link>
          ))}
        </m.div>
      </div>
    </section>
  );
};

export default HeroSection;
