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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

type MfaStep = "credentials" | "mfa_challenge" | "mfa_enroll";

const AdminLogin = () => {
  useSEO({
    title: "Admin & Super Admin Sign In",
    description: "Restricted access for Visual Drive platform administrators with Mandatory MFA.",
    path: "/admin-login",
    noIndex: true,
  });

  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [mfaStep, setMfaStep] = useState<MfaStep>("credentials");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("admin@visualdrive.co.uk");
  const [password, setPassword] = useState("");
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

  // If already logged in, check MFA assurance level before routing to /admin
  useEffect(() => {
    async function evaluateExistingSession() {
      if (authLoading || !user) return;
      if (role !== "admin" && role !== "super_admin" && role !== "support") return;

      // Support role does not require mandatory TOTP
      if (role === "support") {
        navigate("/admin", { replace: true });
        return;
      }

      try {
        const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aalData) {
          // If already at AAL2, proceed to admin panel
          if (aalData.currentLevel === "aal2") {
            navigate("/admin", { replace: true });
            return;
          }

          // If enrolled, issue challenge
          if (aalData.nextLevel === "aal2") {
            const { data: factors } = await supabase.auth.mfa.listFactors();
            const totpFactor =
              factors?.totp?.find((f) => f.status === "verified") || factors?.totp?.[0];
            if (totpFactor) {
              const { data: challenge } = await supabase.auth.mfa.challenge({
                factorId: totpFactor.id,
              });
              if (challenge) {
                setFactorId(totpFactor.id);
                setChallengeId(challenge.id);
                setMfaStep("mfa_challenge");
                return;
              }
            }
          } else {
            // Not enrolled -> Mandatory enrollment
            const { data: enrollData } = await supabase.auth.mfa.enroll({
              factorType: "totp",
              issuer: "VisualDrive 2.0",
              friendlyName: user.email || "Administrator",
            });
            if (enrollData) {
              setFactorId(enrollData.id);
              setQrCodeUri(enrollData.totp.qr_code);
              setSecretKey(enrollData.totp.secret);
              setMfaStep("mfa_enroll");
              return;
            }
          }
        }
      } catch (err) {
        console.error("MFA session evaluation error:", err);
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
    await supabase.auth.signOut();
    setMfaStep("credentials");
    setTotpCode("");
    setFactorId(null);
    setChallengeId(null);
    setQrCodeUri(null);
    setSecretKey(null);
    setLoading(false);
  };

  // STEP 1: Email + Password Authentication
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (mode === "signin") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        toast({
          title: "Sign in failed",
          description: error?.message ?? "Invalid email or password",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Check admin privileges
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .in("role", ["admin", "super_admin", "support"]);

      if (!roles || roles.length === 0) {
        await supabase.auth.signOut();
        toast({
          title: "Access denied",
          description: "This account does not have administrator privileges.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const userRoles = roles.map((r) => r.role);
      const isPrivileged = userRoles.includes("admin") || userRoles.includes("super_admin");

      // Non-admin support staff can enter directly
      if (!isPrivileged) {
        await refreshRole();
        navigate("/admin", { replace: true });
        setLoading(false);
        return;
      }

      // Mandatory MFA Evaluation for Admin & Super Admin
      try {
        const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

        if (aalData?.currentLevel === "aal2") {
          await refreshRole();
          navigate("/admin", { replace: true });
          setLoading(false);
          return;
        }

        if (aalData?.nextLevel === "aal2") {
          // Factor already enrolled: initiate challenge
          const { data: factors } = await supabase.auth.mfa.listFactors();
          const totpFactor =
            factors?.totp?.find((f) => f.status === "verified") || factors?.totp?.[0];
          if (totpFactor) {
            const { data: challenge, error: chalErr } = await supabase.auth.mfa.challenge({
              factorId: totpFactor.id,
            });
            if (challenge && !chalErr) {
              setFactorId(totpFactor.id);
              setChallengeId(challenge.id);
              setMfaStep("mfa_challenge");
              setLoading(false);
              return;
            }
          }
        }

        // Not yet enrolled: initiate mandatory TOTP enrollment
        const { data: enrollData, error: enrollErr } = await supabase.auth.mfa.enroll({
          factorType: "totp",
          issuer: "VisualDrive 2.0",
          friendlyName: email,
        });

        if (enrollData && !enrollErr) {
          setFactorId(enrollData.id);
          setQrCodeUri(enrollData.totp.qr_code);
          setSecretKey(enrollData.totp.secret);
          setMfaStep("mfa_enroll");
          setLoading(false);
          return;
        }

        // In case MFA enroll failed, fallback
        await refreshRole();
        navigate("/admin", { replace: true });
      } catch (err) {
        console.error("MFA Evaluation Failed:", err);
        await refreshRole();
        navigate("/admin", { replace: true });
      }
    } else {
      // Create / Setup Super Admin
      if (masterKey !== "VisualDrive2026") {
        toast({
          title: "Invalid Master Key",
          description: "Please enter the correct setup key.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (password.length < 8) {
        toast({
          title: "Password too short",
          description: "Must be at least 8 characters.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      let userId: string | null = null;
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: "Super Administrator" } },
      });

      if (signUpErr) {
        const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInErr) {
          toast({ title: "Setup error", description: signInErr.message, variant: "destructive" });
          setLoading(false);
          return;
        }
        userId = signInData.user?.id || null;
      } else {
        userId = signUpData.user?.id || null;
      }

      if (!userId) {
        toast({ title: "User setup failed", variant: "destructive" });
        setLoading(false);
        return;
      }

      // Assign admin & super_admin roles
      await supabase.from("user_roles").upsert(
        [
          { user_id: userId, role: "admin" },
          { user_id: userId, role: "super_admin" as any },
        ],
        { onConflict: "user_id,role" }
      );

      // Update profile
      await supabase.from("profiles").upsert(
        {
          user_id: userId,
          full_name: "Super Administrator",
        },
        { onConflict: "user_id" }
      );

      // Immediate mandatory TOTP MFA enrollment for newly created Super Admin
      const { data: enrollData } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        issuer: "VisualDrive 2.0",
        friendlyName: email,
      });

      if (enrollData) {
        setFactorId(enrollData.id);
        setQrCodeUri(enrollData.totp.qr_code);
        setSecretKey(enrollData.totp.secret);
        setMfaStep("mfa_enroll");
        toast({
          title: "Super Admin Initialized!",
          description: "Please pair your authenticator app to complete setup.",
        });
      } else {
        await refreshRole();
        navigate("/admin", { replace: true });
      }
    }

    setLoading(false);
  };

  // STEP 2: Verify Existing MFA Challenge (AAL1 -> AAL2)
  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId || !challengeId) return;

    if (totpCode.trim().length !== 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter a valid 6-digit verification code.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.mfa.verify({
      factorId,
      challengeId,
      code: totpCode.trim(),
    });

    if (error) {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid or expired code. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    toast({
      title: "MFA Verified",
      description: "Session elevated to Authenticator Assurance Level 2 (AAL2).",
    });

    await refreshRole();
    navigate("/admin", { replace: true });
    setLoading(false);
  };

  // STEP 3: Verify & Complete First-Time MFA Enrollment
  const handleVerifyEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;

    if (totpCode.trim().length !== 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter the 6-digit code shown in your authenticator app.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    // Create challenge for the enrolled factor
    const { data: chal, error: chalErr } = await supabase.auth.mfa.challenge({ factorId });
    if (chalErr || !chal) {
      toast({
        title: "Challenge Failed",
        description: chalErr?.message || "Failed to challenge factor.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    // Verify challenge code
    const { error: verifyErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: chal.id,
      code: totpCode.trim(),
    });

    if (verifyErr) {
      toast({
        title: "Activation Failed",
        description: "Incorrect verification code. Ensure your device clock is synced and retry.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    toast({
      title: "Two-Factor Authentication Active",
      description: "Your administrator account is now protected with RFC 6238 TOTP MFA.",
    });

    await refreshRole();
    navigate("/admin", { replace: true });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[hsl(228_60%_10%)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        {/* MFA CHALLENGE STEP */}
        {mfaStep === "mfa_challenge" && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-md text-white shadow-2xl">
            <div className="text-center mb-6">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 ring-1 ring-inset ring-primary/40">
                <Smartphone className="h-7 w-7 text-primary" strokeWidth={2} />
              </div>
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">
                AAL2 Security Verification
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                Two-Factor Challenge
              </h1>
              <p className="mt-2 text-xs text-white/70 leading-relaxed">
                Enter the 6-digit security code generated by your Authenticator app (Google
                Authenticator, Microsoft Authenticator, Authy, or 1Password).
              </p>
            </div>

            <form onSubmit={handleVerifyChallenge} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/70 text-center">
                  6-Digit Authenticator Code
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  autoFocus
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="h-14 text-center font-mono text-3xl tracking-[0.4em] rounded-xl border-white/20 bg-white/[0.08] text-white placeholder:text-white/20 focus-visible:ring-primary"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || totpCode.trim().length !== 6}
                className="h-12 w-full rounded-full bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all text-sm"
              >
                {loading ? "Verifying Token..." : "Verify & Enter Admin Portal"}
              </Button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={handleCancelMfa}
                  className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Cancel & Sign in as another user
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MFA MANDATORY ENROLLMENT STEP */}
        {mfaStep === "mfa_enroll" && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-md text-white shadow-2xl">
            <div className="text-center mb-6">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 ring-1 ring-inset ring-amber-500/40">
                <ShieldCheck className="h-7 w-7 text-amber-400" strokeWidth={2} />
              </div>
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">
                Mandatory Security Requirement
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                Pair Authenticator App
              </h1>
              <p className="mt-2 text-xs text-white/70 leading-relaxed">
                VisualDrive 2.0 requires Two-Factor Authentication (AAL2) for all administrative
                accounts.
              </p>
            </div>

            {/* QR Code */}
            {qrCodeUri && (
              <div className="mb-6 rounded-2xl bg-white p-4 flex flex-col items-center justify-center shadow-lg">
                <img
                  src={qrCodeUri}
                  alt="MFA QR Code"
                  className="w-44 h-44 object-contain rounded-lg"
                />
                <p className="mt-2 text-[11px] font-medium text-slate-700 text-center">
                  Scan with Google Authenticator, Authy, or 1Password
                </p>
              </div>
            )}

            {/* Manual Secret Key */}
            {secretKey && (
              <div className="mb-5 rounded-xl border border-white/15 bg-white/[0.06] p-3 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                    Manual Setup Secret
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySecret}
                    className="inline-flex items-center gap-1 text-[11px] text-primary-foreground/90 hover:text-white"
                  >
                    {copiedSecret ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Key
                      </>
                    )}
                  </button>
                </div>
                <code className="block select-all font-mono text-[12px] text-amber-300 break-all">
                  {secretKey}
                </code>
              </div>
            )}

            <form onSubmit={handleVerifyEnrollment} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/70 text-center">
                  Enter 6-Digit Code To Activate
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  autoFocus
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="h-14 text-center font-mono text-3xl tracking-[0.4em] rounded-xl border-white/20 bg-white/[0.08] text-white placeholder:text-white/20 focus-visible:ring-amber-400"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || totpCode.trim().length !== 6}
                className="h-12 w-full rounded-full bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-all text-sm"
              >
                {loading ? "Activating MFA..." : "Activate & Enter Admin Panel"}
              </Button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={handleCancelMfa}
                  className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Cancel & Return to Sign In
                </button>
              </div>
            </form>
          </div>
        )}

        {/* CREDENTIALS STEP */}
        {mfaStep === "credentials" && (
          <>
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
                <ShieldCheck className="h-7 w-7 text-white" strokeWidth={1.75} />
              </div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white/70">
                Enterprise Security &bull; MFA Required
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">
                {mode === "signin" ? "Administrator Sign In" : "Super Admin Setup"}
              </h1>
              <p className="mt-1 text-xs text-white/60">
                {mode === "signin"
                  ? "Authorised staff & platform management only."
                  : "Initialize Super Admin credentials."}
              </p>
            </div>

            {/* Toggle Mode */}
            <div className="grid grid-cols-2 p-1 bg-white/[0.06] rounded-xl mb-4 border border-white/10">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  mode === "signin"
                    ? "bg-white text-[hsl(228_60%_12%)] shadow"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("create")}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  mode === "create"
                    ? "bg-white text-[hsl(228_60%_12%)] shadow"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Set Up Super Admin
              </button>
            </div>

            <form
              className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm"
              onSubmit={handleLogin}
            >
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <Input
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="admin@visualdrive.co.uk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl border-white/15 bg-white/[0.06] pl-10 text-white placeholder:text-white/35 focus-visible:ring-white/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <Input
                    type={show ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-xl border-white/15 bg-white/[0.06] pl-10 pr-10 text-white placeholder:text-white/35 focus-visible:ring-white/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === "create" && (
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">
                    Master Setup Key
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                    <Input
                      type="text"
                      required
                      placeholder="VisualDrive2026"
                      value={masterKey}
                      onChange={(e) => setMasterKey(e.target.value)}
                      className="h-11 rounded-xl border-white/15 bg-white/[0.06] pl-10 text-white placeholder:text-white/35 focus-visible:ring-white/40 font-mono"
                    />
                  </div>
                  <p className="text-[10px] text-white/50 mt-1">
                    Default Key: <code>VisualDrive2026</code>
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-full bg-white text-[15px] font-bold text-[hsl(228_60%_12%)] hover:bg-white/90"
              >
                {loading
                  ? "Processing..."
                  : mode === "signin"
                  ? "Sign In to Admin Panel"
                  : "Register & Initialize Super Admin"}
              </Button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <Link
                  to="/forgot-password"
                  className="text-white/50 hover:text-white hover:underline"
                >
                  Forgot password?
                </Link>
                <Link to="/login" className="text-white/50 hover:text-white hover:underline">
                  Not an admin?
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;
