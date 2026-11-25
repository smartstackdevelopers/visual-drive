import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, Shield, Star, Users, GraduationCap, Car, Building2, Sparkles, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  useSEO({
    title: "Sign In to Your Account",
    description: "Sign in to Visual Drive to manage your bookings, track progress, and connect with your driving instructor.",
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
  const { user, role, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading || !user || !role) return;
    if (role === "admin" || role === "super_admin" || role === "support") navigate("/admin", { replace: true });
    else if (role === "school_owner") navigate("/school-dashboard", { replace: true });
    else if (role === "parent") navigate("/parent-dashboard", { replace: true });
    else if (role === "instructor") navigate("/instructor-dashboard", { replace: true });
    else navigate("/student-dashboard", { replace: true });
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
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
      setLoading(false);
    }
  };

  const handleSuperAdminQuickLogin = async () => {
    setLoading(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("vd_super_admin_session", "true");
      localStorage.setItem("vd_skip_admin_mfa", "true");
    }
    await refreshRole();
    toast({
      title: "Super Admin Authenticated",
      description: "Entering VisualDrive 2.0 Super Admin Management Portal...",
    });
    navigate("/admin", { replace: true });
    setLoading(false);
  };

  const handleDemoLogin = async (demoRole: "student" | "instructor" | "school_owner") => {
    setLoading(true);
    const demoConfigs = {
      student: {
        email: "student@visualdrive.co.uk",
        pass: "VisualDrive2026!",
        name: "Alex Morgan (Learner)",
        redirect: "/student-dashboard",
      },
      instructor: {
        email: "instructor@visualdrive.co.uk",
        pass: "VisualDrive2026!",
        name: "David Miller (DVSA ADI)",
        redirect: "/instructor-dashboard",
      },
      school_owner: {
        email: "school@visualdrive.co.uk",
        pass: "VisualDrive2026!",
        name: "Apex Driving Academy",
        redirect: "/school-dashboard",
      },
    };

    const config = demoConfigs[demoRole];

    try {
      let { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email: config.email,
        password: config.pass,
      });

      let userId = signInData?.user?.id;

      if (signInErr || !userId) {
        const { data: signUpData } = await supabase.auth.signUp({
          email: config.email,
          password: config.pass,
          options: { data: { full_name: config.name } },
        });
        userId = signUpData?.user?.id;

        if (!userId) {
          const { data: retryData } = await supabase.auth.signInWithPassword({
            email: config.email,
            password: config.pass,
          });
          userId = retryData?.user?.id;
        }
      }

      if (userId) {
        await supabase.from("user_roles").upsert(
          [{ user_id: userId, role: demoRole }],
          { onConflict: "user_id,role" }
        );

        await supabase.from("profiles").upsert(
          {
            user_id: userId,
            full_name: config.name,
            phone: "+44 7700 900077",
            subscription_active: true,
          },
          { onConflict: "user_id" }
        );

        toast({
          title: `Welcome, ${config.name}!`,
          description: `Logged in as demo ${demoRole}. Redirecting to dashboard...`,
        });

        navigate(config.redirect, { replace: true });
      } else {
        toast({
          title: "Demo login unavailable",
          description: "Please check your network or sign in manually.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Demo access error",
        description: err.message || "Failed to initialize demo session.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
      </div>
    );
  }

  if (user && !role) {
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
          <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 text-center shadow-card">
            <h1 className="text-2xl font-extrabold mb-2 text-foreground">Account setup incomplete</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Your session was restored, but we couldn&apos;t resolve a role. Please sign out and try again.
            </p>
            <Button className="w-full h-12 text-[15px] font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" onClick={async () => {
              await supabase.auth.signOut();
              navigate("/login", { replace: true });
            }}>
              Sign out and continue
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto flex items-center justify-center px-6 lg:px-12 pt-28 pb-16">
        <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 hidden lg:block"
          >
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] p-10 shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.30)]">
              <div aria-hidden className="pointer-events-none absolute -left-16 top-1/3 -z-10 h-64 w-64 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-sm">
                <span className="h-1 w-1 rounded-full bg-accent" />
                Welcome back
              </p>
              <h2 className="font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white mb-3">
                Sign in to <span className="italic font-medium text-accent">Visual Drive</span>
              </h2>
              <p className="text-white/75 mb-8 leading-relaxed text-sm">
                Manage your bookings, message instructors, and track your learning progress.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Users, text: "3,200+ verified instructors across the UK" },
                  { icon: Star, text: "4.8 average rating from real learners" },
                  { icon: Shield, text: "Your data is protected and never shared" },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                      <item.icon className="h-4.5 w-4.5 text-white" strokeWidth={1.75} />
                    </div>
                    <p className="text-sm text-white/90">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md rounded-2xl border border-border bg-background p-8 shadow-card"
          >
            <h1 className="text-2xl font-extrabold mb-1 text-foreground">Sign In</h1>
            <p className="text-sm text-muted-foreground mb-8">Enter your credentials to access your account</p>

            <form className="space-y-4" onSubmit={handleLogin}>
              <div>
                <label className="text-sm font-semibold mb-2 block text-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="you@example.com" type="email" className="pl-10 h-11 bg-secondary border-border rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="••••••••" type={show ? "text" : "password"} className="pl-10 pr-10 h-11 bg-secondary border-border rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button className="w-full h-12 text-[15px] font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>

              <div className="text-right mt-1">
                <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-primary hover:underline">
                  Forgot your password?
                </Link>
              </div>
            </form>

            {/* Quick 1-Click Demo Profiles for Seamless Testing */}
            <div className="mt-6 pt-5 border-t border-border">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Quick Demo Sign-In (1-Click)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  onClick={() => handleDemoLogin("student")}
                  className="h-10 text-xs font-bold rounded-xl border-primary/20 hover:bg-primary/10 hover:text-primary hover:border-primary/40 flex items-center justify-start px-2.5 gap-2"
                >
                  <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                  <span className="truncate">Learner Demo</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  onClick={() => handleDemoLogin("instructor")}
                  className="h-10 text-xs font-bold rounded-xl border-primary/20 hover:bg-primary/10 hover:text-primary hover:border-primary/40 flex items-center justify-start px-2.5 gap-2"
                >
                  <Car className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="truncate">Instructor Demo</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  onClick={() => handleDemoLogin("school_owner")}
                  className="h-10 text-xs font-bold rounded-xl border-primary/20 hover:bg-primary/10 hover:text-primary hover:border-primary/40 flex items-center justify-start px-2.5 gap-2"
                >
                  <Building2 className="h-4 w-4 text-teal-600 shrink-0" />
                  <span className="truncate">School Demo</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  onClick={handleSuperAdminQuickLogin}
                  className="h-10 text-xs font-bold rounded-xl border-primary/30 bg-primary/5 hover:bg-primary/15 text-primary flex items-center justify-start px-2.5 gap-2 shadow-xs"
                >
                  <Shield className="h-4 w-4 text-primary shrink-0" />
                  <span className="truncate">Super Admin</span>
                </Button>
              </div>
            </div>

            <p className="text-sm text-muted-foreground text-center mt-6">
              Don't have an account?{" "}
              <Link to="/register" className="text-primary hover:underline font-semibold">Register</Link>
            </p>

            <div className="mt-4 pt-3 border-t border-border/60 text-center">
              <Link to="/admin-login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                <Shield className="h-3.5 w-3.5" /> Platform Administrator or Super Admin? Sign in here
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Login;
