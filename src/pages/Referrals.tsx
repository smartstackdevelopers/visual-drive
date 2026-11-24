import { useState, useEffect } from "react";
import { Gift, Copy, Check, Users, Share2, ArrowLeft, Clock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { format } from "date-fns";

interface Referral {
  id: string;
  referral_code: string;
  status: string;
  reward_days: number;
  created_at: string;
  completed_at: string | null;
  referred_name?: string;
}

const Referrals = () => {
  useSEO({
    title: "Referral Programme — Earn Free Subscription Time",
    description: "Invite fellow driving instructors to Visual Drive and earn 1 week of free subscription for each successful referral.",
    path: "/referrals",
    noIndex: true,
    ogImage: "https://visualdrive.co.uk/og/og-referrals.jpg",
  });

  const { user } = useAuth();
  const { toast } = useToast();
  const [referralCode, setReferralCode] = useState("");
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const { data: profile } = await supabase
      .from("profiles")
      .select("referral_code")
      .eq("user_id", user!.id)
      .single();

    setReferralCode(profile?.referral_code || "");

    const { data: refs } = await supabase
      .from("referrals")
      .select("*")
      .eq("referrer_id", user!.id)
      .order("created_at", { ascending: false });

    if (refs && refs.length > 0) {
      const referredIds = refs
        .filter((r: any) => r.referred_user_id)
        .map((r: any) => r.referred_user_id);

      let nameMap = new Map<string, string>();
      if (referredIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles_safe")
          .select("user_id, full_name")
          .in("user_id", referredIds);
        profiles?.forEach((p) => nameMap.set(p.user_id!, p.full_name || "Instructor"));
      }

      setReferrals(
        refs.map((r: any) => ({
          ...r,
          referred_name: r.referred_user_id ? nameMap.get(r.referred_user_id) || "Instructor" : undefined,
        }))
      );
    } else {
      setReferrals([]);
    }
  };

  const referralUrl = `${window.location.origin}/register?ref=${referralCode}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    toast({ title: "Referral link copied!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join Visual Drive",
          text: "I'm using Visual Drive to manage my driving instruction business. Sign up with my referral link and we both benefit!",
          url: referralUrl,
        });
      } catch {}
    } else {
      copyLink();
    }
  };

  const completedReferrals = referrals.filter((r) => r.status === "completed");
  const totalDaysEarned = completedReferrals.reduce((sum, r) => sum + (r.reward_days || 7), 0);

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container px-4 pt-28 pb-16 text-center">
          <p className="text-muted-foreground">Please sign in to view your referrals.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" asChild>
            <Link to="/instructor-dashboard"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard</Link>
          </Button>

          <div className="flex items-center gap-3 mb-8">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Gift className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-foreground">Referral Programme</h1>
              <p className="text-sm text-muted-foreground">Earn 1 week free for every instructor you refer</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            <Card>
              <CardContent className="pt-5 text-center">
                <p className="text-3xl font-extrabold text-foreground">{referrals.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Total Invites</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 text-center">
                <p className="text-3xl font-extrabold text-green-600">{completedReferrals.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Signed Up</p>
              </CardContent>
            </Card>
            <Card className="border-primary/20">
              <CardContent className="pt-5 text-center">
                <p className="text-3xl font-extrabold text-primary">{totalDaysEarned}d</p>
                <p className="text-xs text-muted-foreground mt-1">Days Earned</p>
              </CardContent>
            </Card>
          </div>

          {/* Share section */}
          <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="text-base">Share Your Referral Link</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex-1 rounded-xl border border-border bg-background px-4 py-3 overflow-hidden">
                  <p className="text-xs text-muted-foreground mb-0.5">Your unique link</p>
                  <p className="text-sm font-mono text-foreground truncate">{referralUrl}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={copyLink} className="flex-1 rounded-xl">
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  {copied ? "Copied!" : "Copy Link"}
                </Button>
                <Button variant="outline" onClick={shareLink} className="rounded-xl">
                  <Share2 className="h-4 w-4 mr-2" /> Share
                </Button>
              </div>
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-xs text-muted-foreground mb-1 font-semibold">Your referral code</p>
                <p className="font-mono font-bold text-lg text-foreground">{referralCode}</p>
              </div>
            </CardContent>
          </Card>

          {/* How it works */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-base">How It Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { step: "1", title: "Share your link", desc: "Send your unique referral link to fellow driving instructors" },
                  { step: "2", title: "They sign up", desc: "When they create an account using your link, the referral is tracked" },
                  { step: "3", title: "You earn free time", desc: "You get 1 week added to your subscription for each signup" },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">{item.step}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Referral history */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" /> Referral History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {referrals.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No referrals yet. Share your link to get started!
                </p>
              ) : (
                <div className="space-y-3">
                  {referrals.map((ref) => (
                    <div key={ref.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                          ref.status === "completed" ? "bg-green-500/10" : "bg-muted"
                        }`}>
                          {ref.status === "completed" ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <Clock className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {ref.referred_name || "Pending signup"}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {format(new Date(ref.created_at), "dd MMM yyyy")}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={ref.status === "completed" ? "default" : "secondary"} className="text-[10px]">
                          {ref.status === "completed" ? "Signed up" : "Pending"}
                        </Badge>
                        {ref.status === "completed" && (
                          <p className="text-[10px] text-green-600 font-semibold mt-0.5">+{ref.reward_days} days</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Referrals;
