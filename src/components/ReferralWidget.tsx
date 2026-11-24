import { useState, useEffect } from "react";
import { Gift, Copy, Check, Users, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface ReferralStats {
  referralCode: string;
  totalReferred: number;
  rewardDaysEarned: number;
}

const ReferralWidget = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) fetchStats();
  }, [user]);

  const fetchStats = async () => {
    const { data: profile } = await supabase
      .from("profiles")
      .select("referral_code")
      .eq("user_id", user!.id)
      .single();

    const { data: referrals } = await supabase
      .from("referrals")
      .select("*")
      .eq("referrer_id", user!.id);

    const completed = referrals?.filter((r: any) => r.status === "completed") || [];

    setStats({
      referralCode: profile?.referral_code || "",
      totalReferred: completed.length,
      rewardDaysEarned: completed.reduce((sum: number, r: any) => sum + (r.reward_days || 7), 0),
    });
  };

  const copyCode = () => {
    if (!stats?.referralCode) return;
    const url = `${window.location.origin}/register?ref=${stats.referralCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Referral link copied!" });
    setTimeout(() => setCopied(false), 2000);
  };

  if (!stats) return null;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Gift className="h-4 w-4 text-primary" />
          Refer & Earn
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          Invite instructors and earn <strong className="text-foreground">1 week free</strong> for each one who signs up.
        </p>

        <div className="flex gap-2">
          <div className="flex-1 rounded-lg border border-border bg-secondary/50 px-3 py-2">
            <p className="text-[10px] text-muted-foreground mb-0.5">Your code</p>
            <p className="font-mono font-bold text-sm text-foreground">{stats.referralCode}</p>
          </div>
          <Button size="sm" variant="outline" className="h-auto" onClick={copyCode}>
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex gap-4 text-center">
          <div className="flex-1 rounded-lg bg-secondary/50 p-2.5">
            <p className="text-lg font-bold text-foreground">{stats.totalReferred}</p>
            <p className="text-[10px] text-muted-foreground">Referred</p>
          </div>
          <div className="flex-1 rounded-lg bg-secondary/50 p-2.5">
            <p className="text-lg font-bold text-primary">{stats.rewardDaysEarned}d</p>
            <p className="text-[10px] text-muted-foreground">Days Earned</p>
          </div>
        </div>

        <Button variant="ghost" size="sm" className="w-full text-xs text-primary" asChild>
          <Link to="/referrals">
            View full referral history <ExternalLink className="ml-1 h-3 w-3" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default ReferralWidget;
