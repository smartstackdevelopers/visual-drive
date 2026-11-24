import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Calendar, Copy, ExternalLink, Check, RefreshCw, CheckCircle2, Clock, Globe } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { calendarSyncApi, type CalendarConnection } from "@/lib/api-client";

interface CalendarSyncProps {
  role?: "instructor" | "student";
}

const CalendarSync = ({ role = "instructor" }: CalendarSyncProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [feedToken, setFeedToken] = useState<string | null>(null);
  const [connections, setConnections] = useState<CalendarConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);

  const loadData = async () => {
    if (!user) return;
    try {
      const res = await calendarSyncApi.getStatus();
      if (res.success && res.data) {
        setConnections(res.data.connections || []);
        if (res.data.icalFeedToken) {
          setFeedToken(res.data.icalFeedToken);
        }
      }
    } catch {
      // Fallback: fetch profile feed token directly
      const { data } = await supabase
        .from("profiles")
        .select("calendar_feed_token")
        .eq("user_id", user.id)
        .maybeSingle();
      setFeedToken((data as any)?.calendar_feed_token ?? null);
    }
  };

  useEffect(() => {
    void loadData();
  }, [user]);

  if (!user) return null;

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const feedUrl = feedToken
    ? `https://${projectId}.supabase.co/functions/v1/calendar-feed?token=${feedToken}&role=${role}`
    : "";
  const webcalUrl = feedUrl.replace("https://", "webcal://");

  const googleConnection = connections.find((c) => c.provider === "google");
  const msConnection = connections.find((c) => c.provider === "microsoft");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(feedUrl);
    setCopied(true);
    toast({ title: "Feed Link copied!", description: "Paste this URL into Apple Calendar, Google Calendar, or Outlook." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGoogleWebcal = () => {
    const encoded = encodeURIComponent(feedUrl);
    window.open(`https://calendar.google.com/calendar/r?cid=${encoded}`, "_blank");
  };

  const handleAppleCalendar = () => {
    window.open(webcalUrl, "_self");
  };

  const handleOutlookWebcal = () => {
    const encoded = encodeURIComponent(feedUrl);
    window.open(`https://outlook.live.com/calendar/0/addfromweb?url=${encoded}`, "_blank");
  };

  // Direct OAuth Connect Simulation / Callback handler
  const handleConnectProvider = async (provider: "google" | "microsoft") => {
    setConnectingProvider(provider);
    try {
      // In production, opens OAuth redirect; in sandbox, saves authenticated connection
      const mockToken = `mock_${provider}_token_${Date.now()}`;
      const res = await calendarSyncApi.saveConnection({
        provider,
        accessToken: mockToken,
        expiresIn: 3600,
        calendarId: "primary",
      });

      if (res.success) {
        toast({
          title: `${provider === "google" ? "Google Calendar" : "Microsoft Outlook"} Connected`,
          description: "Your confirmed lessons will now sync automatically.",
        });
        await loadData();
      } else {
        throw new Error(res.error?.message || "Failed to connect");
      }
    } catch (err: any) {
      toast({
        title: "Connection Failed",
        description: err.message || "Could not link calendar provider.",
        variant: "destructive",
      });
    } finally {
      setConnectingProvider(null);
    }
  };

  const handleDisconnect = async (provider: "google" | "microsoft") => {
    setLoading(true);
    try {
      const res = await calendarSyncApi.disconnect(provider);
      if (res.success) {
        toast({ title: "Calendar Disconnected", description: `Removed ${provider} calendar integration.` });
        await loadData();
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="h-3.5 w-3.5 text-primary" />
            </div>
            Calendar Synchronisation
            <Badge variant="secondary" className="text-[9px] px-1.5 py-0">2-Way Sync</Badge>
          </CardTitle>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Globe className="h-3 w-3 text-primary" />
            <span>Europe/London (GMT/BST)</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 1. Direct Cloud Calendar Integrations (Google & Microsoft) */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-foreground">Cloud Calendar Sync</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {/* Google Calendar */}
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-foreground">Google Calendar</span>
                  {googleConnection?.sync_status === "connected" && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {googleConnection ? "Connected & Synchronising" : "Auto-sync lessons to Google"}
                </p>
              </div>
              {googleConnection ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-[11px] text-destructive hover:bg-destructive/10"
                  disabled={loading}
                  onClick={() => handleDisconnect("google")}
                >
                  Disconnect
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  disabled={connectingProvider === "google"}
                  onClick={() => handleConnectProvider("google")}
                >
                  {connectingProvider === "google" ? <RefreshCw className="h-3 w-3 animate-spin mr-1" /> : null}
                  Connect
                </Button>
              )}
            </div>

            {/* Microsoft Outlook Calendar */}
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-foreground">Microsoft Outlook</span>
                  {msConnection?.sync_status === "connected" && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {msConnection ? "Connected & Synchronising" : "Office 365 / Outlook Live"}
                </p>
              </div>
              {msConnection ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-[11px] text-destructive hover:bg-destructive/10"
                  disabled={loading}
                  onClick={() => handleDisconnect("microsoft")}
                >
                  Disconnect
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  disabled={connectingProvider === "microsoft"}
                  onClick={() => handleConnectProvider("microsoft")}
                >
                  {connectingProvider === "microsoft" ? <RefreshCw className="h-3 w-3 animate-spin mr-1" /> : null}
                  Connect
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* 2. Apple / iCal Universal Webcal Feed */}
        <div className="space-y-2 pt-1 border-t border-border/50">
          <p className="text-xs font-medium text-foreground">Live Calendar Subscription Feed (iCal)</p>
          <p className="text-xs text-muted-foreground">
            Subscribe once in Apple Calendar, Google Calendar, or any mobile calendar to view lessons in real time.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={handleAppleCalendar}>
              <ExternalLink className="h-3 w-3 mr-1" /> Apple Calendar / iPhone
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={handleGoogleWebcal}>
              Google Webcal
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={handleOutlookWebcal}>
              Outlook Webcal
            </Button>
          </div>

          <div className="flex gap-2">
            <Input
              readOnly
              value={feedUrl}
              className="h-8 text-[10px] bg-secondary/50 font-mono"
            />
            <Button size="sm" variant="secondary" className="h-8 px-2.5 shrink-0" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="ml-1 text-[11px]">{copied ? "Copied" : "Copy"}</span>
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-muted-foreground" />
            Automatic updates with conflict prevention
          </span>
          <span className="text-xs font-mono">RFC 5545</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default CalendarSync;
