import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const AdminLogin = () => {
  useSEO({
    title: "Admin Sign In",
    description: "Restricted access for Visual Drive administrators.",
    path: "/admin-login",
    noIndex: true,
  });

  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, role, loading: authLoading } = useAuth();

  // Already signed in as admin → straight to the panel
  useEffect(() => {
    if (!authLoading && user && role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [authLoading, user, role, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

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
      .eq("role", "admin")
      .maybeSingle();

    if (!roles) {
      await supabase.auth.signOut();
      toast({
        title: "Access denied",
        description: "This account does not have administrator access.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    navigate("/admin", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[hsl(228_60%_10%)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
            <ShieldCheck className="h-7 w-7 text-white" strokeWidth={1.75} />
          </div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white/70">
            Restricted area
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">Administrator sign in</h1>
          <p className="mt-2 text-sm text-white/60">Authorised staff only.</p>
        </div>

        <form className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm" onSubmit={handleLogin}>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/70">Email</label>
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
                placeholder="••••••••"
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

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full bg-white text-[15px] font-bold text-[hsl(228_60%_12%)] hover:bg-white/90"
          >
            {loading ? "Verifying..." : "Sign in"}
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
