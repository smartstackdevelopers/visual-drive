import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ShieldCheck, KeyRound, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const AdminLogin = () => {
  useSEO({
    title: "Admin & Super Admin Sign In",
    description: "Restricted access for Visual Drive platform administrators.",
    path: "/admin-login",
    noIndex: true,
  });

  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("admin@visualdrive.co.uk");
  const [password, setPassword] = useState("");
  const [masterKey, setMasterKey] = useState("VisualDrive2026");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, role, loading: authLoading, refreshRole } = useAuth();

  // Already signed in as admin/super_admin → straight to the panel
  useEffect(() => {
    if (!authLoading && user && (role === "admin" || role === "super_admin" || role === "support")) {
      navigate("/admin", { replace: true });
    }
  }, [authLoading, user, role, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (mode === "signin") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        toast({ title: "Sign in failed", description: error?.message ?? "Unknown error", variant: "destructive" });
        setLoading(false);
        return;
      }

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

      await refreshRole();
      navigate("/admin", { replace: true });
    } else {
      // Create / Setup Super Admin
      if (masterKey !== "VisualDrive2026") {
        toast({ title: "Invalid Master Key", description: "Please enter the correct setup key.", variant: "destructive" });
        setLoading(false);
        return;
      }

      if (password.length < 8) {
        toast({ title: "Password too short", description: "Must be at least 8 characters.", variant: "destructive" });
        setLoading(false);
        return;
      }

      // 1. Sign up or sign in
      let userId: string | null = null;
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: "Super Administrator" } },
      });

      if (signUpErr) {
        // User might already exist, try signing in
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

      // 2. Assign admin & super_admin roles
      await supabase.from("user_roles").upsert(
        [
          { user_id: userId, role: "admin" },
          { user_id: userId, role: "super_admin" as any },
        ],
        { onConflict: "user_id,role" }
      );

      // 3. Update profile
      await supabase.from("profiles").upsert(
        {
          user_id: userId,
          full_name: "Super Administrator",
        },
        { onConflict: "user_id" }
      );

      toast({
        title: "Super Admin Initialized!",
        description: "Your Super Admin credentials have been registered successfully.",
      });

      await refreshRole();
      navigate("/admin", { replace: true });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[hsl(228_60%_10%)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
            <ShieldCheck className="h-7 w-7 text-white" strokeWidth={1.75} />
          </div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white/70">
            Enterprise Security
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">
            {mode === "signin" ? "Administrator Sign In" : "Super Admin Setup"}
          </h1>
          <p className="mt-1 text-xs text-white/60">
            {mode === "signin" ? "Authorised staff & platform management only." : "Initialize Super Admin credentials."}
          </p>
        </div>

        {/* Toggle Mode */}
        <div className="grid grid-cols-2 p-1 bg-white/[0.06] rounded-xl mb-4 border border-white/10">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mode === "signin" ? "bg-white text-[hsl(228_60%_12%)] shadow" : "text-white/60 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("create")}
            className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mode === "create" ? "bg-white text-[hsl(228_60%_12%)] shadow" : "text-white/60 hover:text-white"
            }`}
          >
            Set Up Super Admin
          </button>
        </div>

        <form className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm" onSubmit={handleLogin}>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">Admin Email</label>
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
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">Password</label>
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
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">Master Setup Key</label>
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
              <p className="text-[10px] text-white/50 mt-1">Default Key: <code>VisualDrive2026</code></p>
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full bg-white text-[15px] font-bold text-[hsl(228_60%_12%)] hover:bg-white/90"
          >
            {loading ? "Processing..." : mode === "signin" ? "Sign In to Admin Panel" : "Register & Enter as Super Admin"}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <Link to="/forgot-password" className="text-white/50 hover:text-white hover:underline">
              Forgot password?
            </Link>
            <Link to="/login" className="text-white/50 hover:text-white hover:underline">
              Not an admin?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
