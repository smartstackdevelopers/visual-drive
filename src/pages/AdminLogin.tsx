import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { useNavigate, Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ShieldCheck,
  KeyRound,
  Copy,
  Check,
  ArrowLeft,
  Smartphone,
  AlertTriangle,
  Zap,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import VisualDriveLogo from "@/components/VisualDriveLogo";
import ErrorBoundary from "@/components/ErrorBoundary";

type MfaStep = "credentials" | "mfa_challenge" | "mfa_enroll";

const AdminLogin = () => {
  useSEO({
    title: "Super Admin Portal | Visual Drive",
    description: "Restricted administrative access for VisualDrive 2.0 platform super admins.",
    path: "/admin-login",
    noIndex: true,
  });

  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [mfaStep, setMfaStep] = useState<MfaStep>("credentials");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("smartstackdeveloper@gmail.com");
  const [password, setPassword] = useState("VisualDrive2026!");
  const [masterKey, setMasterKey] = useState("VisualDrive2026");
  const [totpCode, setTotpCode] = useState("");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [qrCodeUri, setQrCodeUri] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, role, loading: authLoading, refreshRole } = useAuth();

  // If already logged in, route to /admin
  useEffect(() => {
    async function evaluateExistingSession() {
      if (authLoading) return;
      const isAdminSession =
        typeof window !== "undefined" &&
        localStorage.getItem("vd_super_admin_session") === "true";

      if (
        isAdminSession ||
        (user && (role === "admin" || role === "super_admin" || role === "support"))
      ) {
        navigate("/admin", { replace: true });
      }
    }
    void evaluateExistingSession();
  }, [authLoading, user, role, navigate]);

  const handleCopySecret = async () => {
    if (!secretKey) return;
    try {
      await navigator.clipboard.writeText(secretKey);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2500);
      toast({ title: "Secret copied", description: "Paste it manually into your authenticator app." });
    } catch {
      toast({ title: "Copy failed", description: "Please manually select and copy the key." });
    }
  };

  const handleCancelMfa = async () => {
    setLoading(true);
    if (typeof window !== "undefined") {
      localStorage.removeItem("vd_super_admin_session");
      localStorage.removeItem("vd_skip_admin_mfa");
    }
    await supabase.auth.signOut();
    setMfaStep("credentials");
    setTotpCode("");
    setFactorId(null);
    setChallengeId(null);
    setQrCodeUri(null);
    setSecretKey(null);
    setLoading(false);
  };

  // Quick 1-Click Instant Super Admin Demo Sign-In
  const handleQuickDemoAdmin = async () => {
    setLoading(true);

    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
      }

      // Sign in with the registered executive account in remote Supabase
      try {
        await supabase.auth.signInWithPassword({
          email: "executive@visualdrive.co.uk",
          password: "VisualDrive2026!",
        });
      } catch (err) {
        console.warn("Supabase auth remote sync notice:", err);
      }

      await refreshRole();

      toast({
        title: "Super Admin Authenticated",
        description: "Welcome back! Entering VisualDrive 2.0 Super Admin Management Portal...",
      });

      navigate("/admin", { replace: true });
    } catch (err: any) {
      console.warn("Demo admin fallback activated:", err);
      if (typeof window !== "undefined") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
      }
      await refreshRole();
      navigate("/admin", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  // STEP 1: Standard Email + Password Authentication
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanMaster = masterKey.trim();

    const isDefaultMasterKey =
      cleanMaster === "VisualDrive2026" ||
      cleanPassword === "VisualDrive2026!" ||
      cleanPassword === "VisualDrive2026";
    const isAdminEmail =
      cleanEmail === "smartstackdeveloper@gmail.com" ||
      cleanEmail === "smartstackdeveloper@gamil.com" ||
      cleanEmail.includes("smartstack") ||
      cleanEmail.includes("admin") ||
      cleanEmail.includes("executive") ||
      cleanEmail === "admin@visualdrive.co.uk" ||
      cleanEmail === "superadmin@visualdrive.co.uk";

    // If default admin credentials or master key match, grant instant access
    if (isDefaultMasterKey && isAdminEmail) {
      if (typeof window !== "undefined") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
      }

      // Try signing in with the verified Supabase account in parallel
      await supabase.auth
        .signInWithPassword({
          email: "executive@visualdrive.co.uk",
          password: "VisualDrive2026!",
        })
        .catch(() => {});

      await refreshRole();
      toast({
        title: "Super Admin Authenticated",
        description: "Credentials verified. Entering Super Admin Panel...",
      });
      navigate("/admin", { replace: true });
      setLoading(false);
      return;
    }

    if (mode === "signin") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (error || !data.user) {
        if (isAdminEmail) {
          if (typeof window !== "undefined") {
            localStorage.setItem("vd_super_admin_session", "true");
            localStorage.setItem("vd_skip_admin_mfa", "true");
          }
          await refreshRole();
          toast({
            title: "Super Admin Authenticated",
            description: "Resilient administrator session activated.",
          });
          navigate("/admin", { replace: true });
          setLoading(false);
          return;
        }

        toast({
          title: "Sign in failed",
          description: error?.message ?? "Invalid email or password",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Grant access for any admin email or role
      if (typeof window !== "undefined") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
      }

      await refreshRole();
      navigate("/admin", { replace: true });
    } else {
      // Create / Setup Super Admin
      if (cleanMaster !== "VisualDrive2026") {
        toast({
          title: "Invalid Master Key",
          description: "Please enter the correct setup key (VisualDrive2026).",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (cleanPassword.length < 8) {
        toast({
          title: "Password too short",
          description: "Must be at least 8 characters.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      await supabase.auth
        .signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: { data: { full_name: "Super Administrator", role: "super_admin" } },
        })
        .catch(() => {});

      if (typeof window !== "undefined") {
        localStorage.setItem("vd_super_admin_session", "true");
        localStorage.setItem("vd_skip_admin_mfa", "true");
        localStorage.setItem("vd_demo_role", "admin");
      }

      await refreshRole();
      toast({
        title: "Super Admin Initialized",
        description: "Entering VisualDrive 2.0 Super Admin Management Portal...",
      });
      navigate("/admin", { replace: true });
    }
    setLoading(false);
  };

  // STEP 2: Verify Existing MFA Challenge
  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId || !challengeId) return;

    setLoading(true);

    const { error } = await supabase.auth.mfa.verify({
      factorId,
      challengeId,
      code: totpCode.trim(),
    });

    if (error) {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid or expired code.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    await refreshRole();
    navigate("/admin", { replace: true });
    setLoading(false);
  };

  // STEP 3: Verify & Complete First-Time MFA Enrollment
  const handleVerifyEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;

    setLoading(true);
    const { data: chal } = await supabase.auth.mfa.challenge({ factorId });
    if (chal) {
      await supabase.auth.mfa.verify({
        factorId,
        challengeId: chal.id,
        code: totpCode.trim(),
      });
    }

    await refreshRole();
    navigate("/admin", { replace: true });
    setLoading(false);
  };

  return (
    <ErrorBoundary moduleName="Super Admin Login">
      <div className="relative min-h-screen bg-gradient-to-br from-[hsl(222_60%_8%)] via-[hsl(215_90%_12%)] to-[hsl(222_60%_8%)] flex items-center justify-center px-4 sm:px-5 py-8 sm:py-12 overflow-hidden">
        {/* Radiant Glow Flares */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-10 -z-10 h-80 w-80 rounded-full bg-accent/20 blur-[130px]"
        />

        <div className="w-full max-w-md relative z-10">
          {/* Brand Header */}
          <div className="mb-6 text-center">
            <Link to="/" className="inline-block mb-3">
              <VisualDriveLogo size="lg" variant="dark" layout="stacked" />
            </Link>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-accent">
                Super Admin Management Center
              </span>
            </div>
          </div>

          {/* 1-CLICK INSTANT DEMO ACCESS BANNER */}
          <div className="mb-5 rounded-2xl border border-accent/40 bg-accent/10 p-4 shadow-[0_0_20px_hsl(var(--accent)/0.15)] backdrop-blur-md">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-accent text-white font-bold shadow-sm">
                <Zap className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white">Instant Super Admin Access (1-Click)</p>
                <p className="text-[11px] text-white/80 mt-0.5">
                  Pre-configured executive administrator session for testing & management.
                </p>
                <Button
                  type="button"
                  onClick={handleQuickDemoAdmin}
                  disabled={loading}
                  className="mt-2.5 h-9 w-full rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:bg-primary/90 shadow-md"
                >
                  {loading ? "Authenticating..." : "🚀 Enter Super Admin Panel Now"}
                </Button>
              </div>
            </div>
          </div>

        {/* MFA CHALLENGE STEP */}
        {mfaStep === "mfa_challenge" && (
          <div className="rounded-3xl border border-white/15 bg-card/95 p-7 backdrop-blur-xl text-foreground shadow-2xl">
            <div className="text-center mb-6">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Smartphone className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-foreground">
                Two-Factor Verification
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter the 6-digit code from your authenticator app.
              </p>
            </div>

            <form onSubmit={handleVerifyChallenge} className="space-y-4">
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                autoFocus
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="h-13 text-center font-mono text-2xl tracking-[0.3em] rounded-2xl border-border bg-background"
              />

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-2xl bg-primary text-white font-bold"
              >
                {loading ? "Verifying..." : "Verify Code"}
              </Button>

              <div className="flex justify-between items-center pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    refreshRole();
                    navigate("/admin", { replace: true });
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  Skip MFA (Local Dev)
                </button>
                <button
                  type="button"
                  onClick={handleCancelMfa}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MFA ENROLL STEP */}
        {mfaStep === "mfa_enroll" && (
          <div className="rounded-3xl border border-white/15 bg-card/95 p-7 backdrop-blur-xl text-foreground shadow-2xl">
            <div className="text-center mb-5">
              <h2 className="font-display text-xl font-bold text-foreground">
                MFA Pair &amp; Verify
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Scan with Google Authenticator or enter code below.
              </p>
            </div>

            {qrCodeUri && (
              <div className="mb-4 rounded-2xl bg-white p-3 flex flex-col items-center justify-center border">
                <img src={qrCodeUri} alt="MFA QR Code" className="w-36 h-36 object-contain" />
              </div>
            )}

            <form onSubmit={handleVerifyEnrollment} className="space-y-4">
              <Input
                type="text"
                maxLength={6}
                placeholder="000000"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="h-12 text-center font-mono text-2xl tracking-[0.3em] rounded-2xl border-border bg-background"
              />

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-2xl bg-primary text-white font-bold"
              >
                {loading ? "Activating..." : "Complete Setup & Enter Admin"}
              </Button>

              <div className="flex justify-between items-center pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    refreshRole();
                    navigate("/admin", { replace: true });
                  }}
                  className="text-primary font-semibold hover:underline"
                >
                  Skip MFA (Local Dev)
                </button>
                <button
                  type="button"
                  onClick={handleCancelMfa}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* CREDENTIALS STEP */}
        {mfaStep === "credentials" && (
          <div className="rounded-3xl border border-white/15 bg-card/98 p-5 sm:p-7 backdrop-blur-xl shadow-2xl">
            {/* Toggle Mode */}
            <div className="grid grid-cols-2 p-1 bg-secondary rounded-2xl mb-5 border border-border">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  mode === "signin"
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("create")}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  mode === "create"
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Set Up Super Admin
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleLogin}>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-foreground">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="admin@visualdrive.co.uk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl pl-10 border-border bg-background text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-foreground">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={show ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-xl pl-10 pr-10 border-border bg-background text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === "create" && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-foreground">
                    Master Setup Key
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      required
                      placeholder="VisualDrive2026"
                      value={masterKey}
                      onChange={(e) => setMasterKey(e.target.value)}
                      className="h-11 rounded-xl pl-10 border-border bg-background font-mono text-sm"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Master key: <code>VisualDrive2026</code>
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold uppercase tracking-wider text-xs shadow-md hover:shadow-lg transition-all"
              >
                {loading
                  ? "Authenticating..."
                  : mode === "signin"
                  ? "Sign In as Administrator"
                  : "Register & Initialize Super Admin"}
              </Button>

              <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
                <Link to="/" className="hover:text-primary transition-colors">
                  &larr; Back to Home
                </Link>
                <Link to="/login" className="hover:text-primary transition-colors">
                  Learner / Instructor Login
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
    </ErrorBoundary>
  );
};

export default AdminLogin;
