import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";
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
  Calendar,
  Check,
  HelpCircle,
  Award,
  Zap,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

type SimulatorTab = "booking" | "theory" | "readiness";

const HeroSection = () => {
  const [postcode, setPostcode] = useState("");
  const [transmission, setTransmission] = useState<"all" | "manual" | "automatic">("all");
  const [activeTab, setActiveTab] = useState<SimulatorTab>("booking");

  // Simulator State: Booking
  const [selectedSlot, setSelectedSlot] = useState<string>("Tomorrow 10:00 AM");
  const [selectedInstructor, setSelectedInstructor] = useState({
    name: "David Ross",
    badge: "Grade A ADI",
    rating: 4.9,
    reviews: 128,
    rate: "£38/hr",
    car: "Audi A3 (Dual-Controlled)",
    transmission: "Manual",
  });
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Simulator State: Theory Quiz
  const [theoryAnswered, setTheoryAnswered] = useState<number | null>(null);
  const theoryQuestion = {
    prompt: "You are approaching a roundabout. Unless road markings show otherwise, who should you give priority to?",
    options: [
      { id: 0, text: "Traffic approaching from your left" },
      { id: 1, text: "Traffic approaching from your right", correct: true },
      { id: 2, text: "Vehicles travelling faster than 30 mph" },
      { id: 3, text: "Long vehicles reversing into the road" },
    ],
    explanation:
      "Rule 185 of The Official Highway Code states: give priority to traffic approaching from your right, unless signs or markings indicate otherwise.",
  };

  // Simulator State: Test-Ready Radar
  const [competencies, setCompetencies] = useState<{ [key: string]: boolean }>({
    junctions: true,
    roundabouts: true,
    parallelPark: true,
    emergencyStop: true,
    independentSatNav: false,
  });

  const checkedCount = Object.values(competencies).filter(Boolean).length;
  const readinessScore = Math.round((checkedCount / 5) * 100);

  const toggleCompetency = (key: string) => {
    setCompetencies((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
    <section className="relative isolate overflow-hidden bg-background pt-6 pb-12 sm:pt-10 sm:pb-20">
      {/* Radiant Emerald Ambient Glow Flares */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 left-1/2 -z-10 h-[650px] w-[850px] -translate-x-1/2 rounded-full bg-gradient-to-b from-accent/25 via-primary/15 to-transparent blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/4 -left-40 -z-10 h-[480px] w-[480px] rounded-full bg-accent/20 blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-40 -z-10 h-[480px] w-[480px] rounded-full bg-primary/20 blur-[140px]"
      />

      {/* Subtle Dot Grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(hsl(var(--primary)/0.09)_1px,transparent_1px)] [background-size:24px_24px] opacity-70"
      />

      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
        {/* Floating Live Activity Pills Banner */}
        <m.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/90 px-3.5 py-1.5 shadow-[0_4px_16px_hsl(var(--accent)/0.18)] backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
              148 Verified Instructors Online
            </span>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
            <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
            <span className="text-[11px] font-medium text-muted-foreground">
              Just booked: <strong className="text-foreground">2h Manual in Leeds</strong> (3m ago)
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 shadow-[0_0_15px_hsl(var(--accent)/0.25)] backdrop-blur-md">
            <Award className="h-3.5 w-3.5 text-accent" />
            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              93.4% 1st-Time Pass Rate
            </span>
          </div>
        </m.div>

        {/* Main Headline */}
        <div className="mx-auto mt-6 max-w-4xl text-center">
          <m.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-[2.4rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[4rem]"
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
            Compare 3,200+ DVSA-verified driving instructors by price, reviews, and live availability. Free theory tests, instant slot booking, and zero commission fees for learners.
          </m.p>
        </div>

        {/* Modern Interactive Search Card */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3 }}
          className="mx-auto mt-8 max-w-3xl"
        >
          <form
            onSubmit={handleSearch}
            className="relative rounded-3xl border border-primary/30 bg-card/95 p-3.5 sm:p-5 shadow-[0_25px_60px_-15px_hsl(var(--primary)/0.22),0_0_35px_-5px_hsl(var(--accent)/0.25)] backdrop-blur-xl"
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
                  className="w-full h-12 rounded-2xl border border-border/80 bg-background pl-11 pr-4 text-sm font-medium text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-inner"
                />
              </div>

              {/* Transmission Selector Pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl border border-border/80 bg-background/80">
                <button
                  type="button"
                  onClick={() => setTransmission("all")}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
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
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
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
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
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

        {/* ============================================================== */}
        {/* INTERACTIVE LIVE SIMULATOR DECK (Direct Hands-on UX on Hero)  */}
        {/* ============================================================== */}
        <m.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-3xl border border-primary/30 bg-card/90 shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.25),0_0_30px_hsl(var(--accent)/0.15)] backdrop-blur-xl"
        >
          {/* Simulator Header Tabs */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-b border-border/80 bg-background/60 px-5 py-3.5 gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 rounded-full bg-accent animate-ping" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                Interactive Live Preview Deck
              </span>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-2xl border border-border/80 bg-card">
              <button
                type="button"
                onClick={() => setActiveTab("booking")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "booking"
                    ? "bg-primary text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Live Booking</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("theory")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "theory"
                    ? "bg-primary text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Theory Mini-Quiz</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("readiness")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "readiness"
                    ? "bg-primary text-white shadow-[0_0_15px_hsl(var(--accent)/0.35)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                <span>AI Test-Ready</span>
              </button>
            </div>
          </div>

          {/* Simulator Content Area */}
          <div className="p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {/* TAB 1: LIVE BOOKING SIMULATOR */}
              {activeTab === "booking" && (
                <m.div
                  key="booking-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className="grid gap-6 md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-6 space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/25 px-3 py-1 text-xs font-semibold text-primary">
                      <Sparkles className="h-3.5 w-3.5" /> Step 1: Select Verified ADI
                    </div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      Book with {selectedInstructor.name}
                    </h3>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {selectedInstructor.rating} ({selectedInstructor.reviews} reviews)
                      </span>
                      <span className="text-muted-foreground">•</span>
                      <span className="font-semibold text-primary">{selectedInstructor.badge}</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="font-bold text-foreground">{selectedInstructor.rate}</span>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-background/80 p-3.5 space-y-2 text-xs">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Dual-Controlled Vehicle:</span>
                        <strong className="text-foreground">{selectedInstructor.car}</strong>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Transmission:</span>
                        <strong className="text-foreground">{selectedInstructor.transmission}</strong>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Pickup Area:</span>
                        <strong className="text-foreground">Within 5 miles of your postcode</strong>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-foreground">
                        Select Available Slot:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          "Tomorrow 10:00 AM",
                          "Tomorrow 2:00 PM",
                          "Friday 11:30 AM",
                          "Saturday 9:00 AM",
                        ].map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setSelectedSlot(slot);
                              setBookingConfirmed(false);
                            }}
                            className={`rounded-xl border p-2 text-xs font-semibold transition-all text-left ${
                              selectedSlot === slot
                                ? "border-primary bg-primary/10 text-primary shadow-sm"
                                : "border-border/80 bg-card text-muted-foreground hover:border-primary/40"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 flex flex-col justify-center rounded-3xl border border-border/80 bg-gradient-to-br from-card via-background to-secondary/30 p-6 text-center">
                    {!bookingConfirmed ? (
                      <div className="space-y-4">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary border border-primary/25 shadow-[0_0_20px_hsl(var(--accent)/0.3)]">
                          <Calendar className="h-7 w-7" />
                        </div>
                        <h4 className="font-display text-lg font-bold text-foreground">
                          Reserve {selectedSlot}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Direct reservation with {selectedInstructor.name}. No booking fee for learners. Pay securely after lesson.
                        </p>
                        <button
                          type="button"
                          onClick={() => setBookingConfirmed(true)}
                          className="w-full rounded-2xl bg-gradient-to-r from-primary to-accent py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_25px_-5px_hsl(var(--primary)/0.5)] hover:shadow-[0_14px_35px_hsl(var(--primary)/0.6)] transition-all active:scale-[0.98]"
                        >
                          Confirm & Hold Slot Free
                        </button>
                        <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                          Zero cancellation fee up to 24 hours before
                        </p>
                      </div>
                    ) : (
                      <m.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-4 py-2"
                      >
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/20 text-accent border border-accent/40 shadow-[0_0_25px_hsl(var(--accent)/0.4)]">
                          <Check className="h-8 w-8 stroke-[3]" />
                        </div>
                        <h4 className="font-display text-xl font-bold text-foreground">
                          Slot Held for 15 Minutes!
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Your slot on <strong className="text-foreground">{selectedSlot}</strong> with {selectedInstructor.name} is reserved. Complete your free signup to finalize.
                        </p>
                        <div className="flex gap-2">
                          <Link
                            to="/register"
                            className="flex-1 rounded-2xl bg-primary py-3 text-xs font-bold text-white shadow-md hover:bg-primary/90 transition-all text-center"
                          >
                            Finalize Booking
                          </Link>
                          <button
                            type="button"
                            onClick={() => setBookingConfirmed(false)}
                            className="rounded-2xl border border-border/80 px-4 py-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
                          >
                            Reset
                          </button>
                        </div>
                      </m.div>
                    )}
                  </div>
                </m.div>
              )}

              {/* TAB 2: DVSA THEORY MINI-QUIZ */}
              {activeTab === "theory" && (
                <m.div
                  key="theory-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/25 px-3 py-1 text-xs font-semibold text-primary">
                      <BookOpen className="h-3.5 w-3.5" /> Official DVSA Highway Code Practice
                    </span>
                    <span className="text-xs font-mono font-semibold text-muted-foreground">
                      Question 01 of 800+
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-foreground leading-snug">
                    {theoryQuestion.prompt}
                  </h3>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {theoryQuestion.options.map((opt) => {
                      const isSelected = theoryAnswered === opt.id;
                      const isCorrect = opt.correct;
                      const hasAnswered = theoryAnswered !== null;

                      let btnStyle = "border-border/80 bg-card hover:border-primary/50 text-foreground";
                      if (hasAnswered) {
                        if (isCorrect) {
                          btnStyle = "border-accent bg-accent/15 text-emerald-800 dark:text-emerald-300 shadow-[0_0_15px_hsl(var(--accent)/0.3)]";
                        } else if (isSelected) {
                          btnStyle = "border-red-400 bg-red-500/10 text-red-700 dark:text-red-300";
                        } else {
                          btnStyle = "border-border/40 opacity-50";
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTheoryAnswered(opt.id)}
                          className={`flex items-start gap-3 rounded-2xl border p-4 text-left text-xs font-semibold transition-all ${btnStyle}`}
                        >
                          <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-lg border border-border bg-background text-[11px] font-bold">
                            {String.fromCharCode(65 + opt.id)}
                          </span>
                          <span className="flex-1">{opt.text}</span>
                          {hasAnswered && isCorrect && (
                            <Check className="h-4 w-4 flex-shrink-0 text-accent" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {theoryAnswered !== null && (
                    <m.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-primary/30 bg-primary/[0.06] p-4 text-xs"
                    >
                      <p className="font-bold text-primary flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-accent" />
                        {theoryQuestion.options[theoryAnswered]?.correct
                          ? "Spot on! That is correct."
                          : "Not quite, but good effort!"}
                      </p>
                      <p className="mt-1.5 text-muted-foreground leading-relaxed">
                        {theoryQuestion.explanation}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5">
                        <button
                          type="button"
                          onClick={() => setTheoryAnswered(null)}
                          className="inline-flex items-center gap-1 font-semibold text-xs text-muted-foreground hover:text-foreground"
                        >
                          <RefreshCw className="h-3 w-3" /> Retry question
                        </button>
                        <Link
                          to="/quiz"
                          className="inline-flex items-center gap-1 font-bold text-xs text-primary hover:text-accent transition-colors"
                        >
                          Practice all 800+ questions free <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </m.div>
                  )}
                </m.div>
              )}

              {/* TAB 3: AI TEST-READINESS RADAR */}
              {activeTab === "readiness" && (
                <m.div
                  key="readiness-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className="grid gap-6 md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-5 flex flex-col items-center justify-center p-4">
                    {/* Radial Progress Circle */}
                    <div className="relative flex h-36 w-36 items-center justify-center">
                      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          className="text-secondary"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * readinessScore) / 100}
                          strokeLinecap="round"
                          className="text-primary transition-all duration-700 ease-out"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="font-display text-3xl font-extrabold text-foreground">
                          {readinessScore}%
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                          {readinessScore >= 80 ? "Test Ready" : "Building Skills"}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-center text-xs font-semibold text-foreground">
                      DVSA Syllabus Progress Radar
                    </p>
                    <p className="text-center text-[11px] text-muted-foreground mt-0.5">
                      {checkedCount} of 5 key driving competencies mastered
                    </p>
                  </div>

                  <div className="md:col-span-7 space-y-2.5">
                    <p className="text-xs font-bold text-foreground">
                      Click to toggle your practice areas:
                    </p>

                    {[
                      { key: "junctions", label: "Complex Junctions & Crossroads" },
                      { key: "roundabouts", label: "Multi-lane Roundabouts & Spiral Markings" },
                      { key: "parallelPark", label: "Parallel Parking & Reverse Bay" },
                      { key: "emergencyStop", label: "Emergency Controlled Stop" },
                      { key: "independentSatNav", label: "Independent Driving with Sat-Nav" },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleCompetency(item.key)}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                          competencies[item.key]
                            ? "border-primary/40 bg-primary/10 text-primary"
                            : "border-border/80 bg-card text-muted-foreground hover:border-primary/30"
                        }`}
                      >
                        <span>{item.label}</span>
                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-lg border transition-all ${
                            competencies[item.key]
                              ? "border-accent bg-accent text-white"
                              : "border-border bg-background"
                          }`}
                        >
                          {competencies[item.key] && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </button>
                    ))}

                    <div className="pt-2">
                      <Link
                        to="/how-it-works"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent transition-colors"
                      >
                        Learn how our 27-skill tracker guarantees readiness <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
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
              className="group relative flex flex-col rounded-2xl border border-border/80 bg-card/85 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_16px_36px_-10px_hsl(var(--primary)/0.25),0_0_20px_hsl(var(--accent)/0.18)] backdrop-blur-md"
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
