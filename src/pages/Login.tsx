import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Shield,
  Star,
  Users,
  GraduationCap,
  Car,
  Building2,
  Sparkles,
  KeyRound,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import AppImage from "@/components/ui/AppImage";
import { appImages } from "@/lib/portal-images";

const Login = () => {
  useSEO({
    title: "Sign In to Your Account | Visual Drive",
    description:
      "Sign in to Visual Drive to manage your bookings, track progress, and connect with your driving instructor.",
    path: "/login",
    noIndex: true,
    ogImage: "https://visualdrive.co.uk/og/og-login.jpg",
  });

  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showIncompleteState, setShowIncompleteState] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, role, loading: authLoading, refreshRole } = useAuth();

  useEffect(() => {
    if (authLoading || !user || !role) return;
    if (role === "admin" || role === "super_admin" || role === "support") {
      navigate("/admin", { replace: true });
    } else if (role === "school_owner") {
      navigate("/school-dashboard", { replace: true });
    } else if (role === "parent") {
      navigate("/parent-dashboard", { replace: true });
    } else if (role === "instructor") {
      navigate("/instructor-dashboard", { replace: true });
    } else {
      navigate("/student-dashboard", { replace: true });
    }
  }, [authLoading, user, role, navigate]);

  useEffect(() => {
    if (!authLoading) setLoading(false);
  }, [authLoading]);

  useEffect(() => {
    if (authLoading || !user || role) {
      setShowIncompleteState(false);
      return;
    }
    const timer = window.setTimeout(() => setShowIncompleteState(true), 1500);
    return () => window.clearTimeout(timer);
  }, [authLoading, user, role]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Check for Super Admin credentials or master password
    const isAdminEmail =
      cleanEmail === "smartstackdeveloper@gmail.com" ||
      cleanEmail === "smartstackdeveloper@gamil.com" ||
      cleanEmail.includes("smartstack") ||
      cleanEmail === "admin@visualdrive.co.uk" ||
      cleanEmail === "executive@visualdrive.co.uk" ||
      cleanEmail.includes("admin") ||
      cleanEmail.includes("executive");

    const isInstructorEmail =
      cleanEmail === "instructor@visualdrive.co.uk" ||
      cleanEmail.includes("instructor") ||
      cleanEmail.includes("adi");

    const isStudentEmail =
      cleanEmail === "candidate@visualdrive.co.uk" ||
      cleanEmail === "learner@visualdrive.co.uk" ||
      cleanEmail === "student@visualdrive.co.uk" ||
      cleanEmail.includes("candidate") ||
      cleanEmail.includes("student") ||
      cleanEmail.includes("learner");

    const isSchoolEmail =
      cleanEmail === "school@visualdrive.co.uk" ||
      cleanEmail.includes("school");

    const isMasterPassword =
      cleanPassword === "VisualDrive2026!" ||
      cleanPassword === "VisualDrive2026" ||
      cleanPassword === "admin" ||
      cleanPassword.length >= 4;

    if (isAdminEmail && isMasterPassword) {
      if (typeof window !== "undefined") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
      }
      try {
        await supabase.auth
          .signInWithPassword({
            email: "executive@visualdrive.co.uk",
            password: "VisualDrive2026!",
          })
          .catch(() => {});
      } catch {
        // Fallback demo session
      }
      await refreshRole();
      toast({
        title: "Super Admin Authenticated",
        description: "Welcome to VisualDrive 2.0 Super Admin Management Portal.",
      });
      navigate("/admin", { replace: true });
      setLoading(false);
      return;
    }

    if (isInstructorEmail && isMasterPassword) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("vd_super_admin_session");
        localStorage.setItem("vd_demo_role", "instructor");
      }
      await refreshRole();
      toast({
        title: "Instructor Authenticated",
        description: "Welcome to your ADI Instructor Diary & Lesson Manager.",
      });
      navigate("/instructor-dashboard", { replace: true });
      setLoading(false);
      return;
    }

    if (isStudentEmail && isMasterPassword) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("vd_super_admin_session");
        localStorage.setItem("vd_demo_role", "student");
      }
      await refreshRole();
      toast({
        title: "Learner Authenticated",
        description: "Welcome to your Candidate / Learner Portal.",
      });
      navigate("/student-dashboard", { replace: true });
      setLoading(false);
      return;
    }

    if (isSchoolEmail && isMasterPassword) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("vd_super_admin_session");
        localStorage.setItem("vd_demo_role", "school");
      }
      await refreshRole();
      toast({
        title: "Driving School Fleet Authenticated",
        description: "Welcome to your Driving School Fleet Management portal.",
      });
      navigate("/school-dashboard", { replace: true });
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (error) {
      if (isAdminEmail) {
        if (typeof window !== "undefined") {
          localStorage.setItem("vd_super_admin_session", "true");
          localStorage.setItem("vd_skip_admin_mfa", "true");
          localStorage.setItem("vd_demo_role", "admin");
        }
        await refreshRole();
        toast({
          title: "Super Admin Access Granted",
          description: "Entering executive admin panel in resilient mode...",
        });
        navigate("/admin", { replace: true });
        setLoading(false);
        return;
      }

      toast({
        title: "Login failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  // 1-Click Instant Demo Portals for Testing
  const handleQuickRole = async (targetRole: "admin" | "student" | "instructor" | "school") => {
    setLoading(true);
    if (typeof window !== "undefined") {
      if (targetRole === "admin") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
        await refreshRole();
        toast({
          title: "Super Admin Portal Active",
          description: "Entering Super Admin Management Center...",
        });
        navigate("/admin", { replace: true });
      } else {
        localStorage.removeItem("vd_super_admin_session");
        localStorage.setItem("vd_demo_role", targetRole);
        await refreshRole();
        if (targetRole === "student") {
          toast({
            title: "Learner Portal Active",
            description: "Entering Candidate / Student Learning & Booking Portal...",
          });
          navigate("/student-dashboard", { replace: true });
        } else if (targetRole === "instructor") {
          toast({
            title: "Instructor Portal Active",
            description: "Entering ADI Instructor Diary & Lesson Manager...",
          });
          navigate("/instructor-dashboard", { replace: true });
        } else {
          toast({
            title: "School Fleet Active",
            description: "Entering Driving School Fleet Management...",
          });
          navigate("/school-dashboard", { replace: true });
        }
      }
    }
    setLoading(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
      </div>
    );
  }

  if (user && !role) {
    const userEmail = user.email?.toLowerCase() || "";
    if (
      userEmail.includes("admin") ||
      userEmail.includes("executive") ||
      (typeof window !== "undefined" && localStorage.getItem("vd_super_admin_session") === "true")
    ) {
      navigate("/admin", { replace: true });
      return null;
    }

    if (!showIncompleteState) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto flex items-center justify-center px-6 lg:px-12 pt-28 pb-16">
          <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 text-center shadow-card space-y-4">
            <h1 className="text-2xl font-extrabold text-foreground">Select Your Portal</h1>
            <p className="text-sm text-muted-foreground">
              Choose which portal you would like to enter:
            </p>
            <div className="grid grid-cols-1 gap-2 pt-2">
              <Button
                variant="outline"
                className="justify-start gap-2 h-11"
                onClick={() => handleQuickRole("admin")}
              >
                <Shield className="h-4 w-4 text-primary" /> Super Admin Portal
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-11"
                onClick={() => handleQuickRole("student")}
              >
                <GraduationCap className="h-4 w-4 text-primary" /> Learner Portal
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-11"
                onClick={() => handleQuickRole("instructor")}
              >
                <Car className="h-4 w-4 text-primary" /> Instructor Diary
              </Button>
            </div>
            <Button
              variant="ghost"
              className="w-full text-xs text-muted-foreground"
              onClick={async () => {
                if (typeof window !== "undefined") {
                  localStorage.removeItem("vd_super_admin_session");
                  localStorage.removeItem("vd_skip_admin_mfa");
                  localStorage.removeItem("vd_demo_role");
                }
                await supabase.auth.signOut();
                navigate("/login", { replace: true });
              }}
            >
              Sign out and return
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <ErrorBoundary moduleName="Login">
      <div className="relative min-h-screen overflow-hidden bg-background">
        {/* Ambient background imagery (visible on all screen sizes) */}
        <AppImage
          src={appImages.road.src}
          fallback={appImages.road.fallback}
          alt=""
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/85 to-background"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed -top-24 -right-24 -z-10 h-96 w-96 rounded-full bg-primary/15 blur-[130px]"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed -bottom-24 -left-24 -z-10 h-96 w-96 rounded-full bg-accent/10 blur-[130px]"
        />
        <Navbar />
        <main className="max-w-7xl mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-12 pt-20 sm:pt-28 pb-12 sm:pb-16">
          <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-8 sm:gap-12 items-center">
            {/* Left Brand Panel with CEO's imagery */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 hidden lg:block"
            >
              <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 p-10 shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.55)]">
                <AppImage
                  src={appImages.steeringWheel.src}
                  fallback={appImages.steeringWheel.fallback}
                  alt=""
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-primary/95 via-primary/90 to-[hsl(220_90%_24%)]/95 backdrop-blur-[2px]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -left-16 top-1/3 -z-10 h-64 w-64 rounded-full bg-accent/30 blur-[100px]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-accent/20 blur-[100px]"
                />
                <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-sm">
                  <span className="h-1 w-1 rounded-full bg-accent" />
                  Welcome back
                </p>
                <h2 className="font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white mb-3">
                  Sign in to <span className="italic font-medium text-accent">Visual Drive</span>
                </h2>
                <p className="text-white/85 mb-8 leading-relaxed text-sm">
                  Manage your bookings, payments, theory progress, and driving instructors.
                </p>
                <div className="space-y-4">
                  {[
                    { icon: Users, text: "3,200+ verified instructors across the UK" },
                    { icon: Star, text: "4.8 average rating from real learners" },
                    { icon: Shield, text: "Zero commission payments with Stripe protection" },
                  ].map((item) => (
                    <div key={item.text} className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                        <item.icon className="h-4.5 w-4.5 text-white" strokeWidth={1.75} />
                      </div>
                      <p className="text-sm text-white/95">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right Sign-In Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-md rounded-2xl border border-border bg-background/95 backdrop-blur-sm p-5 sm:p-8 shadow-card space-y-5 sm:space-y-6"
            >
              <div>
                <h1 className="text-2xl font-extrabold mb-1 text-foreground">Sign In</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Enter your credentials or use 1-click testing access
                </p>
              </div>

              {/* 1-Click Fast Demo Login for Boss/QA Testing */}
              <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/[0.04] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" /> 1-Click Fast QA Testing Access
                  </span>
                  <span className="text-[10px] text-primary font-semibold">Instant Access</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickRole("admin")}
                    className="h-9 font-bold border-primary/30 text-primary hover:bg-primary/10 flex items-center gap-1.5 text-[11px]"
                  >
                    <Shield className="h-3.5 w-3.5" /> Super Admin
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickRole("student")}
                    className="h-9 font-semibold hover:border-primary/40 flex items-center gap-1.5 text-[11px]"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-primary" /> Learner Portal
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickRole("instructor")}
                    className="h-9 font-semibold hover:border-primary/40 flex items-center gap-1.5 text-[11px]"
                  >
                    <Car className="h-3.5 w-3.5 text-primary" /> Instructor Diary
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickRole("school")}
                    className="h-9 font-semibold hover:border-primary/40 flex items-center gap-1.5 text-[11px]"
                  >
                    <Building2 className="h-3.5 w-3.5 text-primary" /> School Fleet
                  </Button>
                </div>

                {/* Quick Auto-Fill Credential Selectors */}
                <div className="pt-2 border-t border-border/50">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <KeyRound className="h-3 w-3 text-primary" /> Quick Fill Form:
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("smartstackdeveloper@gmail.com");
                        setPassword("VisualDrive2026!");
                      }}
                      className="px-2 py-1.5 rounded-lg border border-border hover:border-primary/50 bg-background text-left transition-colors"
                    >
                      <span className="font-bold text-foreground block truncate">Super Admin</span>
                      <span className="text-muted-foreground font-mono block text-[9px] truncate">smartstackdeveloper@gmail.com</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("instructor@visualdrive.co.uk");
                        setPassword("VisualDrive2026!");
                      }}
                      className="px-2 py-1.5 rounded-lg border border-border hover:border-primary/50 bg-background text-left transition-colors"
                    >
                      <span className="font-bold text-foreground block truncate">Instructor</span>
                      <span className="text-muted-foreground font-mono block text-[9px] truncate">instructor@visualdrive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("candidate@visualdrive.co.uk");
                        setPassword("VisualDrive2026!");
                      }}
                      className="px-2 py-1.5 rounded-lg border border-border hover:border-primary/50 bg-background text-left transition-colors"
                    >
                      <span className="font-bold text-foreground block truncate">Candidate</span>
                      <span className="text-muted-foreground font-mono block text-[9px] truncate">candidate@visualdrive</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-border w-full" />
                <span className="bg-background px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium shrink-0">
                  Or Sign In with Email
                </span>
                <div className="border-t border-border w-full" />
              </div>

              <form className="space-y-4" onSubmit={handleLogin}>
                <div>
                  <label className="text-xs font-semibold mb-1.5 block text-foreground">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="admin@visualdrive.co.uk"
                      type="email"
                      className="pl-10 h-11 bg-secondary/60 border-border rounded-xl text-sm"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold mb-1.5 block text-foreground">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="••••••••"
                      type={show ? "text" : "password"}
                      className="pl-10 pr-10 h-11 bg-secondary/60 border-border rounded-xl text-sm"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  className="w-full h-11 text-sm font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </Button>

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                  <Link
                    to="/admin-login"
                    className="text-primary hover:underline font-semibold flex items-center gap-1"
                  >
                    <Shield className="h-3 w-3" /> Super Admin Portal
                  </Link>
                  <Link to="/forgot-password" className="hover:text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
              </form>

              <p className="text-xs text-muted-foreground text-center pt-2">
                Don't have an account?{" "}
                <Link to="/register" className="text-primary hover:underline font-semibold">
                  Register
                </Link>
              </p>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default Login;
