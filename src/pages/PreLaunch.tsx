import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2, Sparkles, Calendar, CreditCard, Users, Shield, Star, ArrowRight, Gift,
  GraduationCap, Building2, MessageSquare, FileText, BarChart3, BookOpen, Bell, MapPin,
  Receipt, ClipboardList, Award, Smartphone, Globe, UserCheck, Briefcase, TrendingUp,
  Palette, Mail, Lock, Copy, Share2, Crown, Timer, Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useSEO } from "@/hooks/useSEO";
import logoVD from "@/assets/logo-vd-social.png";

const PreLaunch = () => {
  useSEO({
    title: "Visual Drive — The Complete Platform for UK Driving Instructors & Schools",
    description: "Visual Drive is launching soon — a zero-commission booking, management & growth platform for UK driving instructors and driving schools. Join the waitlist for a free 7-day trial at launch.",
    path: "/",
  });

  const [form, setForm] = useState({ full_name: "", email: "", phone: "", location: "", role: "instructor" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [stats, setStats] = useState<{ total: number; instructors: number; schools: number; founding_spots_left: number; founding_spots_total: number }>({
    total: 0, instructors: 0, schools: 0, founding_spots_left: 500, founding_spots_total: 500,
  });
  const [myReferralCode, setMyReferralCode] = useState<string | null>(null);
  const [myPosition, setMyPosition] = useState<number | null>(null);
  const [myReferralCount, setMyReferralCount] = useState(0);
  const [referredBy, setReferredBy] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const GOAL = 2000;
  const REFERRAL_GOAL = 3;

  // Launch date — change this to your real launch date
  const LAUNCH_DATE = useMemo(() => new Date("2026-06-01T09:00:00Z"), []);

  // Capture ?ref=CODE from URL on first load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      const clean = ref.trim().toUpperCase().slice(0, 12);
      setReferredBy(clean);
      try { localStorage.setItem("vd_ref", clean); } catch {}
    } else {
      try {
        const stored = localStorage.getItem("vd_ref");
        if (stored) setReferredBy(stored);
      } catch {}
    }
  }, []);

  // Live countdown tick
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch public waitlist stats every 30s
  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await supabase.rpc("get_waitlist_stats");
      if (data && typeof data === "object") {
        setStats({
          total: Number((data as any).total ?? 0),
          instructors: Number((data as any).instructors ?? 0),
          schools: Number((data as any).schools ?? 0),
          founding_spots_left: Number((data as any).founding_spots_left ?? 500),
          founding_spots_total: Number((data as any).founding_spots_total ?? 500),
        });
      }
    };
    fetchStats();
    const i = setInterval(fetchStats, 30000);
    return () => clearInterval(i);
  }, [success]);

  // Fetch own referral count when we have a code
  useEffect(() => {
    if (!myReferralCode) return;
    const fetchCount = async () => {
      const { data } = await supabase.rpc("get_waitlist_referral_count", { _code: myReferralCode });
      if (typeof data === "number") setMyReferralCount(data);
    };
    fetchCount();
    const i = setInterval(fetchCount, 20000);
    return () => clearInterval(i);
  }, [myReferralCode]);

  const signupCount = stats.total;
  const progressPct = Math.min(100, Math.round((signupCount / GOAL) * 100));
  const spotsLeft = Math.max(0, GOAL - signupCount);
  const isFoundingMember = (myPosition ?? 9999) <= stats.founding_spots_total;

  // Countdown values
  const diff = Math.max(0, LAUNCH_DATE.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const referralLink = myReferralCode ? `https://visualdrive.co.uk/?ref=${myReferralCode}` : "";

  const copyReferralLink = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      toast.success("Referral link copied!");
    } catch {
      toast.error("Couldn't copy — please copy manually");
    }
  };

  const shareWhatsApp = () => {
    const text = `I just joined the Visual Drive waitlist — free 7-day trial when they launch. Join here: ${referralLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };
  const shareTwitter = () => {
    const text = `Just joined the @VisualDriveUK waitlist — zero-commission booking platform for UK driving instructors. Free 7-day trial at launch:`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(referralLink)}`, "_blank");
  };
  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`, "_blank");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim()) {
      toast.error("Please enter your name and email");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc("join_waitlist", {
      _full_name: form.full_name.trim(),
      _email: form.email.trim().toLowerCase(),
      _phone: form.phone.trim() || null,
      _location: form.location.trim() || null,
      _source: form.role === "school" ? "pre_launch_school" : "pre_launch_instructor",
      _referred_by: referredBy,
    });
    setLoading(false);
    if (error) {
      console.error("join_waitlist error", error);
      toast.error(error.message || "Something went wrong. Please try again.");
      return;
    }
    const result = data as { ok: boolean; error?: string; already?: boolean; referral_code?: string; position?: number } | null;
    if (!result?.ok) {
      toast.error(result?.error || "Something went wrong. Please try again.");
      return;
    }
    if (result.referral_code) setMyReferralCode(result.referral_code);
    if (typeof result.position === "number") setMyPosition(result.position);
    setSuccess(true);
    toast.success(result.already ? "You're already on the list — here's your link! 🎉" : "You're on the list! 🎉");
  };

  const scrollToForm = () => document.getElementById("waitlist-form")?.scrollIntoView({ behavior: "smooth" });

  const instructorFeatures = [
    { icon: Calendar, title: "Smart booking calendar", body: "Set weekly availability. Students book directly into your free slots — no double-bookings, no back-and-forth." },
    { icon: Globe, title: "Branded booking page", body: "Your own public page with your photo, bio, hourly rate, reviews and a one-tap booking button. Share the link anywhere." },
    { icon: CreditCard, title: "Zero commission", body: "Keep 100% of every lesson fee. We charge a flat £8.99/month — no per-booking cuts, ever." },
    { icon: UserCheck, title: "DVSA verification", body: "Upload your ADI badge once. Get a verified tick that builds instant trust with new students." },
    { icon: Users, title: "Student management", body: "Every learner in one place — contact details, lesson history, progress notes, homework, attendance." },
    { icon: ClipboardList, title: "Lesson plans & milestones", body: "Build reusable lesson plans, assign them to students and track mastery of every DVSA skill." },
    { icon: Star, title: "Verified reviews", body: "Students leave a review after every lesson. Build a 5-star reputation that wins more bookings." },
    { icon: MessageSquare, title: "In-app messaging", body: "Chat with students inside the platform — no need to share your personal number." },
    { icon: Receipt, title: "Earnings & expenses tracker", body: "Log fuel, mileage, car costs and lesson income. Export self-assessment-ready reports in seconds." },
    { icon: FileText, title: "Invoicing", body: "Generate branded PDF invoices for students or third-party payers in one click." },
    { icon: Bell, title: "Lesson reminders", body: "Automatic email reminders to students 24h before every lesson — fewer no-shows, more income." },
    { icon: BookOpen, title: "Theory test centre access", body: "Refer students to 800+ practice questions, hazard perception and mock tests they can study for free." },
    { icon: BarChart3, title: "Pass rate & analytics", body: "Track your pass rate, monthly earnings, busiest days and student progression — all visualised." },
    { icon: Smartphone, title: "Mobile app (iOS & Android)", body: "Manage bookings, message students and log lessons from anywhere with the native mobile app." },
    { icon: Gift, title: "Referral rewards", body: "Refer another instructor and earn a free week of subscription for every signup." },
    { icon: MapPin, title: "Holiday mode", body: "Going away? One toggle pauses bookings and notifies your students automatically." },
  ];

  const schoolFeatures = [
    { icon: Building2, title: "Multi-instructor school account", body: "Run your whole driving school from one dashboard — invite your instructors and manage them centrally." },
    { icon: Palette, title: "White-labelled branding", body: "Your school logo, brand colour and name appear on every instructor profile and booking page." },
    { icon: Briefcase, title: "Course packages", body: "Sell intensive courses, refresher packages or block-booked lesson bundles under your brand." },
    { icon: ClipboardList, title: "Course bookings workflow", body: "Customers book a course → school assigns an instructor → instructor confirms → student gets details. All tracked." },
    { icon: Mail, title: "Lead capture & enquiries", body: "Inbound course enquiries land in one inbox. Approve, assign and follow up without spreadsheets." },
    { icon: Users, title: "Instructor onboarding", body: "Send branded invitations, verify ADI documents and onboard new instructors in minutes." },
    { icon: TrendingUp, title: "School-wide analytics", body: "See total revenue, monthly trends, top-performing instructors and course conversion at a glance." },
    { icon: Award, title: "School verification badge", body: "Get a verified school badge once your business documents are approved by our team." },
    { icon: Globe, title: "Public school profile", body: "A dedicated school page showcasing your team, courses, area coverage and reviews." },
    { icon: Shield, title: "Centralised compliance", body: "Track every instructor's ADI status, insurance and document expiry from one screen." },
    { icon: BarChart3, title: "Instructor performance", body: "Compare bookings, ratings and pass rates across your team to coach and reward top performers." },
    { icon: Lock, title: "Role-based access", body: "Owners, managers and instructors each see exactly what they need — and nothing they don't." },
  ];

  const studentFeatures = [
    "Search & compare DVSA-verified instructors near them",
    "Book lessons online in under 60 seconds",
    "Free theory test centre with 800+ DVSA questions, hazard perception & mock tests",
    "Lesson notes, homework and progress tracker after every session",
    "Parent/companion view to keep families in the loop",
    "In-app chat with their instructor",
    "Reviews, favourites and lesson history",
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="absolute top-0 left-0 right-0 z-20 px-6 lg:px-12 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-white">
          <img src={logoVD} alt="Visual Drive logo" className="h-10 w-10 rounded-xl shadow-lg shadow-black/20" />
          <span className="font-bold text-lg tracking-tight">Visual Drive</span>
        </div>
        <Button onClick={scrollToForm} variant="secondary" className="rounded-full">Join waitlist</Button>
      </header>

      {/* HERO */}
      <section className="hero-brand relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-20 lg:pt-40 lg:pb-28 relative z-10">
          <div className="lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
                <Sparkles className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-medium">Launching soon — early access open</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-bold text-white tracking-tight leading-[1.05] mb-6">
                The complete platform for UK driving instructors & schools.
              </h1>
              <p className="text-lg sm:text-xl text-white/85 mb-8 leading-relaxed max-w-xl">
                Bookings, students, payments, marketing and a verified profile — all in one place. Zero commission. Built in the UK.
                Join the waitlist to lock in a <strong className="text-white">free 7-day trial</strong> the day we launch.
              </p>
              <div className="flex flex-wrap gap-3 mb-8">
                <div className="flex items-center gap-2 text-white/90 text-sm"><CheckCircle2 className="w-4 h-4" /> No card required now</div>
                <div className="flex items-center gap-2 text-white/90 text-sm"><CheckCircle2 className="w-4 h-4" /> ADIs, PDIs & schools welcome</div>
                <div className="flex items-center gap-2 text-white/90 text-sm"><CheckCircle2 className="w-4 h-4" /> UK-based support</div>
              </div>
              <Button size="lg" onClick={scrollToForm} className="rounded-full bg-white text-primary hover:bg-white/90 font-semibold">
                Reserve my free trial <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </motion.div>

            {/* FORM */}
            <motion.div
              id="waitlist-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-12 lg:mt-0"
            >
              <Card className="p-6 sm:p-8 rounded-3xl shadow-2xl border-0">
                {success ? (
                  <div className="py-2">
                    <div className="text-center mb-5">
                      <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="text-2xl font-bold mb-1">You're on the list 🎉</h3>
                      {myPosition && (
                        <p className="text-muted-foreground">
                          You're <span className="font-bold text-foreground">#{myPosition}</span> on the waitlist
                        </p>
                      )}
                    </div>

                    {isFoundingMember && myPosition && (
                      <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-500/30 flex items-start gap-3">
                        <Crown className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-sm">Founding Member unlocked</div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            You're in the first 500 — you'll get a permanent Founding Member badge on your profile at launch.
                          </p>
                        </div>
                      </div>
                    )}

                    {myReferralCode && (
                      <div className="space-y-4">
                        <div className="p-4 rounded-2xl border bg-muted/40">
                          <div className="flex items-center justify-between mb-2 text-sm">
                            <span className="font-semibold flex items-center gap-1.5">
                              <Trophy className="w-4 h-4 text-primary" /> Refer 3 → 1 month free
                            </span>
                            <span className="text-muted-foreground">{Math.min(myReferralCount, REFERRAL_GOAL)}/{REFERRAL_GOAL}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-muted overflow-hidden mb-2">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (myReferralCount / REFERRAL_GOAL) * 100)}%` }}
                              transition={{ duration: 0.8 }}
                              className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full"
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {myReferralCount >= REFERRAL_GOAL
                              ? "🎉 Reward unlocked! We'll add 1 month free at launch."
                              : `Refer ${REFERRAL_GOAL - myReferralCount} more instructor${REFERRAL_GOAL - myReferralCount === 1 ? "" : "s"} to unlock a free month at launch.`}
                          </p>
                        </div>

                        <div>
                          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Your referral link</Label>
                          <div className="flex gap-2 mt-1.5">
                            <Input value={referralLink} readOnly className="font-mono text-xs" onClick={(e) => (e.target as HTMLInputElement).select()} />
                            <Button type="button" onClick={copyReferralLink} variant="outline" size="icon" className="shrink-0">
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Share with one tap</Label>
                          <div className="grid grid-cols-3 gap-2 mt-1.5">
                            <Button type="button" onClick={shareWhatsApp} variant="outline" className="rounded-full">
                              <Share2 className="w-4 h-4 mr-1.5" /> WhatsApp
                            </Button>
                            <Button type="button" onClick={shareTwitter} variant="outline" className="rounded-full">
                              <Share2 className="w-4 h-4 mr-1.5" /> X
                            </Button>
                            <Button type="button" onClick={shareFacebook} variant="outline" className="rounded-full">
                              <Share2 className="w-4 h-4 mr-1.5" /> FB
                            </Button>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground text-center pt-2">
                          We'll email you the moment we launch with your free 7-day trial unlocked.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {referredBy && (
                      <div className="mb-4 p-3 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-primary shrink-0" />
                        <span>You were invited by a friend ✨</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-1 text-primary text-sm font-semibold">
                      <Gift className="w-4 h-4" /> Free 7-day trial at launch
                    </div>
                    <h3 className="text-2xl font-bold mb-1">Join the waitlist</h3>
                    <p className="text-sm text-muted-foreground mb-4">Takes 30 seconds. No card needed.</p>

                    {/* Live counter + founding spots */}
                    <div className="mb-5 p-4 rounded-2xl border bg-muted/40">
                      <div className="flex items-center justify-between mb-2 text-sm">
                        <span className="font-semibold text-foreground flex items-center gap-1.5">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                          </span>
                          🚗 {signupCount.toLocaleString()} on the waitlist
                        </span>
                        <span className="text-muted-foreground">
                          {spotsLeft > 0 ? `${spotsLeft.toLocaleString()} spots left` : "Goal reached!"}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPct}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full"
                        />
                      </div>
                      {stats.founding_spots_left > 0 ? (
                        <p className="text-xs mt-2 flex items-center gap-1.5">
                          <Crown className="w-3.5 h-3.5 text-amber-600" />
                          <span><span className="font-semibold text-foreground">{stats.founding_spots_left}</span> Founding Member spots left — first 500 get a permanent badge</span>
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-2">
                          First {GOAL.toLocaleString()} get priority verification & a free 7-day trial.
                        </p>
                      )}
                    </div>

                    {/* Role toggle */}
                    <div className="grid grid-cols-2 gap-2 mb-5 p-1 bg-muted rounded-full">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, role: "instructor" })}
                        className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-semibold transition-all ${
                          form.role === "instructor" ? "bg-background shadow text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        <GraduationCap className="w-4 h-4" /> I'm an instructor
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, role: "school" })}
                        className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-semibold transition-all ${
                          form.role === "school" ? "bg-background shadow text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        <Building2 className="w-4 h-4" /> I run a school
                      </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="full_name">{form.role === "school" ? "Your name" : "Full name"} *</Label>
                        <Input id="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Jane Smith" required />
                      </div>
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@example.com" required />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="phone">Phone</Label>
                          <Input id="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="07..." />
                        </div>
                        <div>
                          <Label htmlFor="location">{form.role === "school" ? "School name" : "Town / city"}</Label>
                          <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder={form.role === "school" ? "Smith School of Motoring" : "Manchester"} />
                        </div>
                      </div>
                      <Button type="submit" size="lg" disabled={loading} className="w-full rounded-full font-semibold">
                        {loading ? "Joining..." : "Join the waitlist"}
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">By joining, you agree to receive launch updates. Unsubscribe anytime.</p>
                    </form>
                  </>
                )}
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y bg-muted/40">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { v: "0%", l: "Commission" },
            { v: "£8.99", l: "Per month" },
            { v: "7 days", l: "Free trial" },
            { v: "UK", l: "Built & supported" },
          ].map((s) => (
            <div key={s.l}>
              <div className="text-2xl sm:text-3xl font-bold text-primary">{s.v}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT IS VISUAL DRIVE */}
      <section className="py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-6 lg:px-12 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">WHAT IS VISUAL DRIVE</div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6">One platform replaces a dozen tools.</h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto">
            Most UK driving instructors juggle a paper diary, WhatsApp, a spreadsheet for income, a separate invoicing app, an online directory listing and a personal phone number. Driving schools pile on team coordination, branding and lead chasing on top of that. Visual Drive replaces all of it with one professional, branded platform — so you spend more time teaching and growing, less time on admin.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">HOW IT WORKS</div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">Up and running in three steps</h2>
            <p className="text-muted-foreground text-lg">No tech skills needed. We've built it for working instructors.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "1", icon: Users, title: "Join the waitlist", body: "30 seconds. We'll save your spot for a free 7-day trial when we launch." },
              { n: "2", icon: Sparkles, title: "Get launch access", body: "On launch day, you get an email with your dashboard unlocked. Set your availability, rate and bio." },
              { n: "3", icon: Calendar, title: "Start taking bookings", body: "Share your branded booking link. Students book lessons, you teach, you get paid. Simple." },
            ].map((s, i) => (
              <motion.div key={s.n} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}>
                <Card className="p-7 rounded-2xl h-full border-2 hover:border-primary/40 transition-colors">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <s.icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-muted-foreground">STEP {s.n}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                  <p className="text-muted-foreground">{s.body}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES — TABBED */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">FEATURES</div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">Everything you need, nothing you don't</h2>
            <p className="text-muted-foreground text-lg">Pick your role to see what you'll get on day one.</p>
          </div>

          <Tabs defaultValue="instructors" className="w-full">
            <TabsList className="mx-auto grid grid-cols-3 max-w-2xl rounded-full p-1 h-auto mb-10">
              <TabsTrigger value="instructors" className="rounded-full py-2.5 gap-2">
                <GraduationCap className="w-4 h-4" /> Instructors
              </TabsTrigger>
              <TabsTrigger value="schools" className="rounded-full py-2.5 gap-2">
                <Building2 className="w-4 h-4" /> Schools
              </TabsTrigger>
              <TabsTrigger value="students" className="rounded-full py-2.5 gap-2">
                <Users className="w-4 h-4" /> Students
              </TabsTrigger>
            </TabsList>

            <TabsContent value="instructors">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {instructorFeatures.map((f, i) => (
                  <motion.div key={f.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: i * 0.03 }}>
                    <Card className="p-6 rounded-2xl h-full hover:shadow-lg hover:-translate-y-0.5 transition-all">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                        <f.icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-lg mb-1.5">{f.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f.body}</p>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="schools">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {schoolFeatures.map((f, i) => (
                  <motion.div key={f.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: i * 0.03 }}>
                    <Card className="p-6 rounded-2xl h-full hover:shadow-lg hover:-translate-y-0.5 transition-all">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                        <f.icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-lg mb-1.5">{f.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f.body}</p>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="students">
              <Card className="p-8 lg:p-10 rounded-2xl max-w-3xl mx-auto">
                <h3 className="text-2xl font-bold mb-2">Free for learners — forever.</h3>
                <p className="text-muted-foreground mb-6">Students never pay to use Visual Drive. They only pay their instructor for lessons booked.</p>
                <ul className="space-y-3">
                  {studentFeatures.map((s) => (
                    <li key={s} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 lg:py-24 bg-primary/5">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">WHY VISUAL DRIVE</div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">Built by people who get the industry</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              { title: "Zero commission. Ever.", body: "Other platforms quietly take 10–25% of every lesson. We charge a flat monthly fee and you keep the rest. The maths makes itself." },
              { title: "Truly UK-focused", body: "DVSA-aligned theory practice, ADI verification, UK pricing, UK support. No copy-paste from a US product." },
              { title: "Made for both solo ADIs and schools", body: "Whether you're one instructor or a 30-person team, the platform scales with you — without changing how you work." },
              { title: "Transparent pricing", body: "£8.99/month for instructors. £79.99/month for schools. No setup, no per-booking fees, no surprise upgrades." },
            ].map((b) => (
              <Card key={b.title} className="p-7 rounded-2xl border-0 shadow-sm">
                <h3 className="text-xl font-bold mb-2">{b.title}</h3>
                <p className="text-muted-foreground">{b.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-20 lg:py-28">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">PRICING</div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">Simple, honest pricing</h2>
            <p className="text-muted-foreground text-lg">No commission. No setup fees. Cancel anytime.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Students */}
            <Card className="p-7 rounded-2xl flex flex-col">
              <div className="flex items-center gap-2 mb-2 text-muted-foreground text-sm font-semibold"><Users className="w-4 h-4" /> STUDENTS</div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-bold">Free</span>
              </div>
              <p className="text-sm text-muted-foreground mb-5">Forever. No catch.</p>
              <ul className="space-y-2 mb-6 text-sm flex-1">
                {["Search & book DVSA-verified instructors", "Theory test centre with 800+ questions", "Lesson notes & progress tracker", "In-app chat with your instructor"].map((b) => (
                  <li key={b} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />{b}</li>
                ))}
              </ul>
            </Card>

            {/* Instructors — featured */}
            <Card className="p-7 rounded-2xl border-2 border-primary shadow-2xl relative flex flex-col">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">MOST POPULAR</div>
              <div className="flex items-center gap-2 mb-2 text-primary text-sm font-semibold"><GraduationCap className="w-4 h-4" /> INSTRUCTORS</div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-bold">£8.99</span>
                <span className="text-muted-foreground">/ month</span>
              </div>
              <p className="text-sm text-muted-foreground mb-5">Free 7-day trial for waitlist members</p>
              <ul className="space-y-2 mb-6 text-sm flex-1">
                {[
                  "Unlimited bookings & students",
                  "Branded booking page",
                  "DVSA verified badge",
                  "Earnings, expenses & invoicing",
                  "Lesson notes, plans & milestones",
                  "Mobile app (iOS & Android)",
                  "UK-based support",
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />{b}</li>
                ))}
              </ul>
              <Button onClick={scrollToForm} size="lg" className="w-full rounded-full font-semibold">Reserve free trial</Button>
            </Card>

            {/* Schools */}
            <Card className="p-7 rounded-2xl flex flex-col">
              <div className="flex items-center gap-2 mb-2 text-muted-foreground text-sm font-semibold"><Building2 className="w-4 h-4" /> SCHOOLS</div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-bold">£79.99</span>
                <span className="text-muted-foreground">/ month</span>
              </div>
              <p className="text-sm text-muted-foreground mb-5">Free 7-day trial for waitlist members</p>
              <ul className="space-y-2 mb-6 text-sm flex-1">
                {[
                  "Everything in Instructors, plus…",
                  "Multi-instructor school account",
                  "White-labelled branding",
                  "Course packages & lead inbox",
                  "School-wide analytics",
                  "Verified school badge",
                  "Priority support",
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />{b}</li>
                ))}
              </ul>
              <Button onClick={scrollToForm} size="lg" variant="outline" className="w-full rounded-full font-semibold">Reserve school trial</Button>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 lg:py-24 bg-muted/30">
        <div className="max-w-3xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">FAQ</div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">Common questions</h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="1">
              <AccordionTrigger>When does Visual Drive launch?</AccordionTrigger>
              <AccordionContent>We're in final testing. Waitlist members will be the first to know — you'll get an email the day we go live with your trial unlocked.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="2">
              <AccordionTrigger>What does the free 7-day trial include?</AccordionTrigger>
              <AccordionContent>Full access to every feature on your plan — bookings, students, branded page, the lot. No credit card required to start. You only pay if you decide to keep going after day 7.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="3">
              <AccordionTrigger>Do you take a commission on lessons?</AccordionTrigger>
              <AccordionContent>Never. Whatever your students pay you, you keep 100% of it. We only charge the flat monthly subscription.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="4">
              <AccordionTrigger>I run a driving school — is there a separate plan?</AccordionTrigger>
              <AccordionContent>Yes. The £79.99/month school plan gives you a multi-instructor account, white-labelled branding, course packages, a lead inbox and full school analytics. Tick "I run a school" on the waitlist form and we'll set you up at launch.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="5">
              <AccordionTrigger>I'm a PDI (trainee instructor) — can I join?</AccordionTrigger>
              <AccordionContent>Absolutely. We have a dedicated PDI onboarding path so you can start building your profile and student base straight away.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="6">
              <AccordionTrigger>What if I don't join the waitlist?</AccordionTrigger>
              <AccordionContent>You can still sign up after launch, but the free trial is only guaranteed for waitlist members. Anyone joining later will go straight to the paid plan.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="7">
              <AccordionTrigger>Can I cancel anytime?</AccordionTrigger>
              <AccordionContent>Yes. No contracts, no exit fees. Cancel from your dashboard in two clicks and you'll keep access until the end of your billing period.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="8">
              <AccordionTrigger>Is my data safe?</AccordionTrigger>
              <AccordionContent>Yes — we're GDPR compliant, hosted in the EU/UK, and your details are only used to email you about the launch. Unsubscribe anytime.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* COUNTDOWN */}
      <section className="py-16 lg:py-20 bg-gradient-to-b from-background to-primary/5">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-4">
            <Timer className="w-3.5 h-3.5" /> LAUNCHING SOON
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-3">
            We go live in
          </h2>
          <p className="text-muted-foreground mb-8">Waitlist members get their free 7-day trial unlocked the moment we launch.</p>
          <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
            {[
              { v: days, l: "Days" },
              { v: hours, l: "Hours" },
              { v: minutes, l: "Minutes" },
              { v: seconds, l: "Seconds" },
            ].map((unit) => (
              <Card key={unit.l} className="p-4 sm:p-6 rounded-2xl border-2">
                <div className="text-3xl sm:text-5xl font-bold tabular-nums text-primary">
                  {String(unit.v).padStart(2, "0")}
                </div>
                <div className="text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground mt-1 font-semibold">
                  {unit.l}
                </div>
              </Card>
            ))}
          </div>
          <Button onClick={scrollToForm} size="lg" className="rounded-full font-semibold mt-8">
            Reserve my spot <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="hero-brand py-20 lg:py-24">
        <div className="max-w-3xl mx-auto px-6 text-center text-white">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">Be first in line.</h2>
          <p className="text-white/85 text-lg mb-8">Join the waitlist now and lock in your free 7-day trial — for instructors and driving schools.</p>
          <Button size="lg" onClick={scrollToForm} className="rounded-full bg-white text-primary hover:bg-white/90 font-semibold">
            Join the waitlist <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t">
        © {new Date().getFullYear()} Visual Drive · Built in the UK
      </footer>
    </div>
  );
};

export default PreLaunch;
