import { useState, useEffect } from "react";
import { CreditCard, ExternalLink, CheckCircle2, AlertCircle, RefreshCw, Landmark, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const StripeConnectPayoutsCard = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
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
      setStatus({
        connected: data?.connected ?? false,
        payoutsEnabled: data?.payoutsEnabled ?? false,
        detailsSubmitted: data?.detailsSubmitted ?? false,
      });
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
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <div>
                <span className="font-bold">Your UK bank account is connected.</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Lesson fees paid by students are deposited automatically to your account.
                </p>
              </div>
            </div>

            <Button
              onClick={handleOpenDashboard}
              disabled={actionLoading}
              variant="outline"
              size="sm"
              className="text-xs rounded-xl"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> Open Stripe Express Dashboard
            </Button>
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
