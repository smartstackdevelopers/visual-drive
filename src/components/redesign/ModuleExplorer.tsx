import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Car,
  Building2,
  Bot,
  BarChart3,
  Search,
  BookOpen,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  Globe,
  Sliders,
  DollarSign,
  Users,
} from "lucide-react";
import SectionHeader from "@/components/redesign/SectionHeader";

type CategoryId = "all" | "learner" | "instructor" | "school" | "ai" | "platform";

interface ModuleItem {
  id: string;
  name: string;
  category: CategoryId;
  phase: string;
  badge: string;
  description: string;
  features: string[];
  primaryLink: string;
  linkText: string;
  icon: typeof Search;
  isPopular?: boolean;
}

const modules: ModuleItem[] = [
  // Learner Modules
  {
    id: "learner-directory",
    name: "Instructor Finder & Instant Booking",
    category: "learner",
    phase: "Core & Phase 4",
    badge: "100% Free for Learners",
    description: "Search 3,200+ DVSA-verified instructors by postcode, price, transmission, and live calendar availability.",
    features: [
      "Real-time slot availability",
      "Manual and Automatic filters",
      "Verified pupil ratings and reviews",
      "Zero booking fee guarantee",
    ],
    primaryLink: "/find-instructors",
    linkText: "Find Instructors",
    icon: Search,
    isPopular: true,
  },
  {
    id: "theory-mock",
    name: "800+ DVSA Theory & Mock Exam Suite",
    category: "learner",
    phase: "Phase 6.2",
    badge: "Exam Realistic",
    description: "Official DVSA-aligned revision with practice tests, hazard perception clips, and 43/50 pass mark benchmarks.",
    features: [
      "800+ categorized Highway Code questions",
      "Real-time correct answer explanations",
      "AI weak-topic detection",
      "Mock test timer and pass/fail metrics",
    ],
    primaryLink: "/quiz",
    linkText: "Launch Theory Hub",
    icon: BookOpen,
    isPopular: true,
  },
  {
    id: "learner-dashboard",
    name: "Learner Journey & Progress Tracker",
    category: "learner",
    phase: "Phase 6.1 & 7",
    badge: "Interactive Hub",
    description: "Personalized portal for booking upcoming lessons, viewing syllabus competency ratings, and reviewing instructor notes.",
    features: [
      "Upcoming lesson calendar and countdown",
      "DVSA 27-competency skill progress radar",
      "Direct instructor messaging",
      "Parent link for progress sharing",
    ],
    primaryLink: "/student-dashboard",
    linkText: "Open Learner Portal",
    icon: GraduationCap,
  },

  // Instructor Modules
  {
    id: "instructor-dashboard",
    name: "Instructor Business Suite & Diary",
    category: "instructor",
    phase: "Phase 4 & 7",
    badge: "Zero Commission",
    description: "All-in-one ADI workspace to manage pupil diaries, lesson requests, calendar syncing, and pupil progress grading.",
    features: [
      "Real-time lesson request approvals",
      "Interactive weekly and monthly calendar",
      "Pupil progress card updater",
      "Keep 100% of lesson earnings",
    ],
    primaryLink: "/instructor-dashboard",
    linkText: "Instructor Hub",
    icon: Car,
    isPopular: true,
  },
  {
    id: "instructor-analytics",
    name: "Earnings, Payouts & Performance Analytics",
    category: "instructor",
    phase: "Phase 8.1",
    badge: "Financial BI",
    description: "Track gross revenue, hourly utilization rate, pupil retention, and automated Stripe payout schedules.",
    features: [
      "Gross vs net earnings reporting",
      "Weekly lesson completion trends",
      "Pupil retention and cancellation rates",
      "One-click CSV/PDF financial export",
    ],
    primaryLink: "/instructor-dashboard",
    linkText: "View Earnings BI",
    icon: DollarSign,
  },

  // School Modules
  {
    id: "school-hub",
    name: "Driving School Fleet Management",
    category: "school",
    phase: "Phase 7 & 8.2",
    badge: "Enterprise SaaS",
    description: "Centralized management for multi-car driving schools with instructor onboarding, scheduling, and pupil allocation.",
    features: [
      "Multi-instructor roster management",
      "Centralized school booking intake",
      "Instructor performance comparison",
      "Automated commission distribution",
    ],
    primaryLink: "/school-dashboard",
    linkText: "Driving School Hub",
    icon: Building2,
  },
  {
    id: "white-label",
    name: "White-Label Branding & Custom Domains",
    category: "school",
    phase: "Phase 8.2",
    badge: "White-Label Pro",
    description: "Empower driving schools to brand VisualDrive with their custom logo, corporate colors, and verified subdomains.",
    features: [
      "Custom school logo and color palette",
      "School subdomain and custom domain mapping",
      "Custom branded emails and receipts",
      "Isolated tenant PostgreSQL RLS security",
    ],
    primaryLink: "/school-dashboard",
    linkText: "White-Label Setup",
    icon: Globe,
    isPopular: true,
  },

  // AI & Automation Modules
  {
    id: "ai-tutor",
    name: "AI Highway Code Tutor & Learning Copilot",
    category: "ai",
    phase: "Phase 5 & 8.3",
    badge: "Always Available",
    description: "Interactive AI assistant trained on UK Highway Code, road signs, and DVSA driving test requirements.",
    features: [
      "Instant answers to UK driving rule questions",
      "Adaptive practice recommendations",
      "Mock test mistake explanations",
      "Safe RAG architecture with UK GDPR compliance",
    ],
    primaryLink: "/quiz",
    linkText: "Chat with AI Tutor",
    icon: Bot,
    isPopular: true,
  },
  {
    id: "ai-automation",
    name: "Smart Automation & Predictive BI",
    category: "ai",
    phase: "Phase 8.3",
    badge: "Automation Core",
    description: "Automated booking reminders, smart lesson note drafting, pupil revision triggers, and demand forecasting.",
    features: [
      "AI lesson reminder workflows",
      "Automated learner revision notifications",
      "Booking demand and peak-hour forecasting",
      "Instructor productivity voice-to-notes",
    ],
    primaryLink: "/instructor-dashboard",
    linkText: "Explore AI Workflows",
    icon: Zap,
  },

  // Platform & BI Modules
  {
    id: "super-analytics",
    name: "Platform-Wide Business Intelligence",
    category: "platform",
    phase: "Phase 8.1",
    badge: "Executive BI",
    description: "Full-spectrum SaaS metrics across schools, instructors, bookings, payments, and AI token consumption.",
    features: [
      "Gross booking volume vs platform commissions",
      "Active tenants, instructors, and learners",
      "AI token usage, cost, and resolution rates",
      "Interactive date filtering and PDF reports",
    ],
    primaryLink: "/admin",
    linkText: "Executive Analytics",
    icon: BarChart3,
  },
  {
    id: "system-health",
    name: "High Availability & Health Diagnostics",
    category: "platform",
    phase: "Phase 8.4",
    badge: "Continuous 99.9%",
    description: "Real-time service health monitoring, database latency checks, Redis queue status, and incident recovery.",
    features: [
      "Live API uptime and response-time metrics",
      "Database connection pooling health",
      "Automated background job retry monitoring",
      "Incident status and maintenance windows",
    ],
    primaryLink: "/health",
    linkText: "Live System Status",
    icon: Activity,
  },
];

const categoryTabs: { id: CategoryId; label: string; icon: typeof Layers; count: number }[] = [
  { id: "all", label: "All Modules", icon: Layers, count: modules.length },
  { id: "learner", label: "Learner Suite", icon: GraduationCap, count: modules.filter((m) => m.category === "learner").length },
  { id: "instructor", label: "Instructor Hub", icon: Car, count: modules.filter((m) => m.category === "instructor").length },
  { id: "school", label: "School White-Label", icon: Building2, count: modules.filter((m) => m.category === "school").length },
  { id: "ai", label: "AI & Automation", icon: Bot, count: modules.filter((m) => m.category === "ai").length },
  { id: "platform", label: "Platform BI & Health", icon: BarChart3, count: modules.filter((m) => m.category === "platform").length },
];

const ModuleExplorer = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const filteredModules =
    activeCategory === "all"
      ? modules
      : modules.filter((item) => item.category === activeCategory);

  return (
    <section id="modules" className="relative isolate overflow-hidden border-t border-border/60 bg-background py-16 sm:py-24">
      {/* Emerald Ambient Background Glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-10 -z-10 h-96 w-96 rounded-full bg-accent/15 blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-10 -z-10 h-80 w-80 rounded-full bg-primary/15 blur-[120px]"
      />

      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
        <SectionHeader
          label="VisualDrive 2.0 Ecosystem"
          index="All Modules"
          title="Engineered for every role."
          titleAccent="Explore all modules live."
          description="Every tool, dashboard, AI feature and white-label capability built into VisualDrive 2.0 is live and ready to experience."
        />

        {/* Category Switcher Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-3">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`group relative inline-flex items-center gap-1.5 sm:gap-2 rounded-2xl px-3 py-2 text-xs font-semibold transition-all duration-300 sm:px-4 sm:py-2.5 sm:text-sm touch-manipulation ${
                  isActive
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-[0_8px_25px_-5px_hsl(var(--primary)/0.5),0_0_20px_hsl(var(--accent)/0.3)]"
                    : "border border-border/80 bg-card/70 text-foreground/80 hover:border-primary/40 hover:bg-card hover:text-foreground"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-primary"}`} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-secondary text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Grid of Module Cards */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredModules.map((item, index) => {
              const Icon = item.icon;
              return (
                <m.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card/90 p-6 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_20px_50px_-15px_hsl(var(--primary)/0.25),0_0_30px_hsl(var(--accent)/0.18)] backdrop-blur-md"
                >
                  {/* Top glowing accent line on hover */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-accent via-primary to-emerald-400 transition-transform duration-500 group-hover:scale-x-100"
                  />

                  <div>
                    {/* Header Row: Phase badge + Status pill */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.08] px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                        <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                        {item.phase}
                      </span>
                      {item.isPopular && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-accent border border-accent/30 shadow-[0_0_12px_hsl(var(--accent)/0.3)]">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                    </div>

                    {/* Icon & Title */}
                    <div className="mt-5 flex items-start gap-3.5">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/25 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.4)]">
                        <Icon className="h-6 w-6" strokeWidth={1.75} />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs font-bold text-emerald-800 dark:text-accent uppercase tracking-wider">
                          {item.badge}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>

                    {/* Feature Checklist */}
                    <ul className="mt-4 space-y-2 border-t border-border/50 pt-3.5">
                      {item.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-xs sm:text-sm text-foreground/90 font-medium">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <div className="mt-6 pt-4 border-t border-border/50">
                    <Link
                      to={item.primaryLink}
                      className="group/btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary/10 via-primary/[0.05] to-accent/10 hover:from-primary hover:via-primary hover:to-accent px-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-primary hover:text-white border border-primary/25 hover:border-transparent transition-all duration-300 hover:shadow-[0_8px_20px_hsl(var(--primary)/0.35)]"
                    >
                      <span>{item.linkText}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </m.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Quick Launchpad Callout */}
        <div className="mt-12 rounded-3xl border border-primary/30 bg-gradient-to-r from-primary/[0.06] via-card to-accent/[0.06] p-6 sm:p-8 backdrop-blur-md">
          <div className="flex flex-col items-center justify-between gap-5 md:flex-row">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-[0_0_20px_hsl(var(--accent)/0.4)]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-foreground">
                  Ready to test all modules in your browser?
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Log in as learner, instructor, or driving school owner to experience the full operational platform.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_20px_hsl(var(--primary)/0.4)] hover:shadow-[0_12px_28px_hsl(var(--primary)/0.6)] transition-all"
              >
                Create Account <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-2xl border border-border/80 bg-background/80 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-secondary transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModuleExplorer;
