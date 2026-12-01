import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { trackEvent } from "@/lib/conversion-tracker";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User, Users, CheckCircle2, Gift, Building2, Phone, Globe } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import AppImage from "@/components/ui/AppImage";
import { appImages } from "@/lib/portal-images";

const benefits = [
  "Search and compare instructors for free",
  "Book lessons online in seconds",
  "Read verified reviews from real learners",
  "Message instructors directly",
  "Track your learning progress",
  "No hidden fees — ever",
];

const Register = () => {
  useSEO({
    title: "Create Your Free Account",
    description: "Sign up to Visual Drive as a learner or instructor. Free for students, 7-day free trial for instructors. No card required.",
    path: "/register",
    noIndex: true,
    ogImage: "https://visualdrive.co.uk/og/og-register.jpg",
  });
  const [searchParams] = useSearchParams();
  const [show, setShow] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [referralCode, setReferralCode] = useState(searchParams.get("ref") || "");
  const [schoolName, setSchoolName] = useState("");
  const [schoolPhone, setSchoolPhone] = useState("");
  const [schoolWebsite, setSchoolWebsite] = useState("");
  const [gender, setGender] = useState("");
  const [parentRelationship, setParentRelationship] = useState("Parent");
  const [parentInviteCode, setParentInviteCode] = useState("");
  const [isUnder18, setIsUnder18] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { refreshRole } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      toast({ title: "Please select a role", variant: "destructive" });
      return;
    }
    if (password.length < 8) {
      toast({ title: "Password must be at least 8 characters", variant: "destructive" });
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (error) {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    if (data.user) {
      trackEvent("signup", { role });

      if (role === "student") {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({ user_id: data.user.id, role: "student" });
        if (roleError) {
          toast({ title: "Error setting role", description: roleError.message, variant: "destructive" });
          setLoading(false);
          return;
        }
      } else if (role === "parent") {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({ user_id: data.user.id, role: "parent" as any });
        if (roleError) {
          toast({ title: "Error setting role", description: roleError.message, variant: "destructive" });
          setLoading(false);
          return;
        }
        if (parentInviteCode.trim()) {
          try {
            await supabase.rpc("claim_parent_invite", {
              _invite_code: parentInviteCode.trim(),
              _parent_name: fullName,
              _relationship: parentRelationship,
            });
          } catch (e) {
            console.error("Auto claim parent invite error:", e);
          }
        }
      } else if (role === "school_owner") {
        // Assign school_owner role via edge function (non-student requires server-side)
        const { error: roleError } = await supabase.functions.invoke("notify-user", {
          body: { action: "assign-school-owner-role" },
        });
        if (roleError) {
          toast({ title: "Error setting role", description: roleError.message, variant: "destructive" });
          setLoading(false);
          return;
        }

        // Create the driving school with pending verification
        await supabase.from("driving_schools").insert({
          owner_id: data.user.id,
          name: schoolName,
          phone: schoolPhone || null,
          website: schoolWebsite || null,
          email: email,
          verification_status: "pending",
        });
      } else {
        const { error: roleError } = await supabase.functions.invoke("notify-user", {
          body: { action: "assign-instructor-role" },
        });
        if (roleError) {
          toast({ title: "Error setting role", description: roleError.message, variant: "destructive" });
          setLoading(false);
          return;
        }
      }

      const profileUpdate: any = { full_name: fullName };
      if (role === "student") {
        profileUpdate.is_minor = isUnder18;
        profileUpdate.parental_consent_status = isUnder18 ? "pending" : "not_required";
      }
      if (gender && (role === "instructor" || role === "school_owner")) {
        profileUpdate.gender = gender;
      }
      if (role === "instructor") {
        // Check if the platform has launched. If not, instructor goes on the waitlist
        // (no trial yet — they get the 7-day trial when admin presses "Launch").
        // If launched, no trial — they must subscribe immediately.
        const { data: launchSetting } = await supabase
          .from("platform_settings")
          .select("value")
          .eq("key", "platform_launched")
          .maybeSingle();
        const platformLaunched = launchSetting?.value === true;

        if (!platformLaunched) {
          profileUpdate.waitlisted = true;
          profileUpdate.waitlist_joined_at = new Date().toISOString();
        }
      }
      if (role === "school_owner") {
        profileUpdate.school_name = schoolName;
      }
      await supabase
        .from("profiles")
        .update(profileUpdate)
        .eq("user_id", data.user.id);

      // Process referral code if provided (server-side for security)
      if (referralCode.trim() && role === "instructor") {
        await supabase.functions.invoke("notify-user", {
          body: { action: "process-referral", referralCode: referralCode.trim() },
        });
      }

      // Attach affiliate referral if a tracking code was captured
      try {
        const affCode = localStorage.getItem("vd_affiliate_code");
        if (affCode) {
          const { data: ok } = await supabase.rpc("attach_affiliate_referral", { _code: affCode });
          if (ok) localStorage.removeItem("vd_affiliate_code");
        }
      } catch {}

      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'welcome-email',
          recipientEmail: email,
          idempotencyKey: `welcome-${data.user.id}`,
          templateData: { name: fullName, role },
        },
      });

      if (role === 'instructor') {
        supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'new-instructor-signup',
            recipientEmail: 'admin@visualdrive.co.uk',
            idempotencyKey: `new-instructor-${data.user.id}`,
            templateData: { instructorName: fullName, email, location: '' },
          },
        });
      }

      toast({ title: "Account created!", description: "Welcome to Visual Drive." });
      await refreshRole();

      if (role === "school_owner") {
        navigate("/school-dashboard");
      } else if (role === "instructor") {
        navigate("/instructor-dashboard");
      } else if (role === "parent") {
        navigate("/parent-dashboard");
      } else {
        navigate("/student-dashboard");
      }
    }

    setLoading(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient background imagery (visible on all screen sizes) */}
      <AppImage src={appImages.lesson.src} fallback={appImages.lesson.fallback} alt="" aria-hidden className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover opacity-20" />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/85 to-background" />
      <div aria-hidden className="pointer-events-none fixed -top-24 -right-24 -z-10 h-96 w-96 rounded-full bg-primary/15 blur-[130px]" />
      <div aria-hidden className="pointer-events-none fixed -bottom-24 -left-24 -z-10 h-96 w-96 rounded-full bg-accent/10 blur-[130px]" />
      <Navbar />
      <main className="max-w-7xl mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-12 pt-20 sm:pt-28 pb-12 sm:pb-16">
        <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-8 sm:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 hidden lg:block"
          >
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 p-10 shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.55)]">
              <AppImage src={appImages.lesson.src} fallback={appImages.lesson.fallback} alt="" aria-hidden className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover" />
              <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[hsl(215_90%_30%/0.95)] via-[hsl(215_90%_30%/0.9)] to-[hsl(220_90%_22%/0.86)]" />
              <div aria-hidden className="pointer-events-none absolute -left-16 top-1/3 -z-10 h-64 w-64 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-sm">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Join free
              </p>
              <h2 className="font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white mb-3">
                Join <span className="italic font-medium text-accent">Visual Drive</span> today
              </h2>
              <p className="text-white/75 mb-8 leading-relaxed text-sm">
                Whether you're learning to drive or you're an instructor looking for new students — we've got you covered.
              </p>
              <div className="space-y-2.5">
                {benefits.map((b) => (
                  <div key={b} className="flex items-center gap-3">
                    <div className="h-5 w-5 rounded-full bg-white/10 ring-1 ring-inset ring-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                    </div>
                    <p className="text-sm text-white/90">{b}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
                <p className="text-sm text-white italic leading-relaxed">
                  "I signed up as a learner and found an amazing instructor the same day. Passed my test in just 8 weeks!"
                </p>
                <p className="text-xs text-white/60 mt-3">— Amy R., Leeds</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-border/60 bg-card/90 backdrop-blur-xl p-5 sm:p-8 shadow-[0_30px_80px_-30px_rgba(10,37,80,0.4)]"
          >
            {/* Mobile image banner (desktop uses the side panel) */}
            <div className="lg:hidden -mx-5 -mt-5 sm:-mx-8 sm:-mt-8 mb-6 relative h-28 sm:h-32">
              <AppImage src={appImages.lesson.src} fallback={appImages.lesson.fallback} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-[hsl(215_90%_30%/0.35)]" />
              <span className="absolute left-4 bottom-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Join free
              </span>
            </div>
            <h1 className="text-2xl font-extrabold mb-1 text-foreground">Create an account</h1>
            <p className="text-sm text-muted-foreground mb-8">It's free and only takes a minute</p>

            <form className="space-y-4" onSubmit={handleRegister}>
              <div>
                <label className="text-sm font-semibold mb-2 block text-foreground">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="John Smith" className="pl-10 h-11 bg-secondary border-border rounded-xl" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block text-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="you@example.com" type="email" className="pl-10 h-11 bg-secondary border-border rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block text-foreground">I am a</label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="bg-secondary border-border h-11 rounded-xl">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Learner — I want to find an instructor</SelectItem>
                    <SelectItem value="parent">Parent / Guardian — Track my child's progress</SelectItem>
                    <SelectItem value="instructor">Instructor — I want to find students</SelectItem>
                    <SelectItem value="school_owner">Driving School — I manage a school</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {role === "student" && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-secondary/50 border border-border/60">
                  <input
                    type="checkbox"
                    id="under18"
                    checked={isUnder18}
                    onChange={(e) => setIsUnder18(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="under18" className="text-xs text-foreground leading-snug cursor-pointer">
                    <span className="font-semibold block text-[13px]">I am 17 or under (Minor)</span>
                    <span className="text-muted-foreground text-[11px]">
                      Under the UK ICO Children's Code, you can connect a parent or guardian to monitor your driving lessons and verify consent.
                    </span>
                  </label>
                </div>
              )}

              {role === "parent" && (
                <div className="space-y-3.5 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                    <Users className="h-4 w-4" /> UK Guardian Portal Setup
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-1 block text-foreground">Relationship to Learner</label>
                    <Input
                      placeholder="e.g. Mother, Father, Legal Guardian"
                      className="h-10 bg-background border-border rounded-lg text-sm"
                      value={parentRelationship}
                      onChange={(e) => setParentRelationship(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-1 block text-foreground">
                      Student Invite Code <span className="text-muted-foreground font-normal">(optional — can link later)</span>
                    </label>
                    <Input
                      placeholder="e.g. A8B2C4D1"
                      className="h-10 bg-background border-border rounded-lg text-sm font-mono uppercase tracking-wider"
                      value={parentInviteCode}
                      onChange={(e) => setParentInviteCode(e.target.value.toUpperCase())}
                      maxLength={10}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-semibold mb-2 block text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="••••••••" type={show ? "text" : "password"} className="pl-10 pr-10 h-11 bg-secondary border-border rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Must be at least 8 characters</p>
              </div>

              {role === "school_owner" && (
                <>
                  <div>
                    <label className="text-sm font-semibold mb-2 block text-foreground">School Name *</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="e.g. Smith's School of Motoring" className="pl-10 h-11 bg-secondary border-border rounded-xl" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-semibold mb-2 block text-foreground">Phone <span className="text-muted-foreground font-normal">(optional)</span></label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="07..." className="pl-10 h-11 bg-secondary border-border rounded-xl" value={schoolPhone} onChange={(e) => setSchoolPhone(e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold mb-2 block text-foreground">Website <span className="text-muted-foreground font-normal">(optional)</span></label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="https://..." className="pl-10 h-11 bg-secondary border-border rounded-xl" value={schoolWebsite} onChange={(e) => setSchoolWebsite(e.target.value)} />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {(role === "instructor" || role === "school_owner") && (
                <div>
                  <label className="text-sm font-semibold mb-2 block text-foreground">Gender <span className="text-muted-foreground font-normal">(shown to learners)</span></label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger className="bg-secondary border-border h-11 rounded-xl">
                      <SelectValue placeholder="Prefer not to say" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other / Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {role === "instructor" && (
                <div>
                  <label className="text-sm font-semibold mb-2 block text-foreground">Referral Code <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <div className="relative">
                    <Gift className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="e.g. A1B2C3D4" className="pl-10 h-11 bg-secondary border-border rounded-xl uppercase" value={referralCode} onChange={(e) => setReferralCode(e.target.value.toUpperCase())} maxLength={8} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Got a code from another instructor?</p>
                </div>
              )}

              <Button className="w-full h-12 text-[15px] font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                By creating an account, you agree to our{" "}
                <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
              </p>
            </form>

            <p className="text-sm text-muted-foreground text-center mt-6">
              Already have an account?{" "}
              <Link to="/login" className="text-primary hover:underline font-semibold">Sign in</Link>
            </p>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Register;
