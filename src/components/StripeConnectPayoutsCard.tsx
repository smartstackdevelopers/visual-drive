import { useState, useEffect } from "react";
import { CreditCard, ExternalLink, CheckCircle2, AlertCircle, RefreshCw, Landmark, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export const StripeConnectPayoutsCard = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [balance, setBalance] = useState<{ available: number; pending: number } | null>(null);
  const [status, setStatus] = useState<{
    connected: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted: boolean;
  }>({
    connected: false,
    payoutsEnabled: false,
    detailsSubmitted: false,
  });

  const checkStatus = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "check-status" },
      });
      if (error) throw error;
      const isEnabled = data?.payoutsEnabled ?? false;
      setStatus({
        connected: data?.connected ?? false,
        payoutsEnabled: isEnabled,
        detailsSubmitted: data?.detailsSubmitted ?? false,
      });

      if (isEnabled) {
        // Fetch balance
        const { data: balData } = await supabase.functions.invoke("stripe-connect", {
          body: { action: "get-balance" },
        });
        if (balData && typeof balData.available === "number") {
          setBalance({ available: balData.available, pending: balData.pending });
        }
      }
    } catch (err: any) {
      console.warn("Stripe Connect status check failed:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleConnect = async () => {
    setActionLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "onboard" },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast({
        title: "Could not start Stripe onboarding",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenDashboard = async () => {
    setActionLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect", {
        body: { action: "dashboard-link" },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err: any) {
      toast({
        title: "Could not load Stripe dashboard",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Card className="rounded-2xl border-border bg-card shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Landmark className="h-4 w-4 text-primary" /> Direct Bank Payouts (Stripe Connect)
          </CardTitle>
          <Badge
            variant={status.payoutsEnabled ? "default" : status.connected ? "outline" : "secondary"}
            className="text-xs"
          >
            {status.payoutsEnabled
              ? "Payouts Active"
              : status.connected
              ? "Pending Verification"
              : "Not Connected"}
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Connect your UK bank account through Stripe Express to receive direct payouts for booked student lessons.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
            <RefreshCw className="h-4 w-4 animate-spin text-primary" /> Checking Stripe Connect account status...
          </div>
        ) : status.payoutsEnabled ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="font-bold">Your UK bank account is connected & active.</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Lesson fees paid by students are deposited automatically into your account via Stripe Connect.
                </p>
              </div>
            </div>

            {/* Live Balance Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-border/50 bg-secondary/30">
                <span className="text-[11px] text-muted-foreground uppercase font-medium">Available Balance</span>
                <p className="text-xl font-bold font-mono text-foreground mt-1">
                  £{(balance?.available ?? 0).toFixed(2)}
                </p>
                <span className="text-[10px] text-emerald-600 font-medium">Ready for payout</span>
              </div>
              <div className="p-3.5 rounded-xl border border-border/50 bg-secondary/30">
                <span className="text-[11px] text-muted-foreground uppercase font-medium">Pending Processing</span>
                <p className="text-xl font-bold font-mono text-muted-foreground mt-1">
                  £{(balance?.pending ?? 0).toFixed(2)}
                </p>
                <span className="text-[10px] text-muted-foreground">Rolling 2-day transfer</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleOpenDashboard}
                disabled={actionLoading}
                variant="outline"
                size="sm"
                className="text-xs rounded-xl"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> Open Stripe Express Dashboard
              </Button>
              <Button
                onClick={checkStatus}
                disabled={loading}
                variant="ghost"
                size="sm"
                className="text-xs rounded-xl text-muted-foreground hover:text-foreground"
              >
                <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5", loading && "animate-spin")} /> Refresh Balance
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              VisualDrive uses Stripe Connect to transfer driving lesson earnings directly into your UK bank account without holding your funds.
            </p>

            <Button
              onClick={handleConnect}
              disabled={actionLoading}
              className="h-10 text-xs font-bold rounded-xl"
            >
              {actionLoading ? (
                "Connecting to Stripe..."
              ) : (
                <>
                  <Landmark className="h-3.5 w-3.5 mr-1.5" />
                  {status.connected ? "Complete Verification on Stripe" : "Connect UK Bank Account via Stripe"}
                  <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StripeConnectPayoutsCard;
