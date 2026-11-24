import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Calendar, Copy, ExternalLink, Check } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface CalendarSyncProps {
  role?: "instructor" | "student";
}

const CalendarSync = ({ role = "instructor" }: CalendarSyncProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [feedToken, setFeedToken] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void supabase
      .from("profiles")
      .select("calendar_feed_token")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setFeedToken((data as any)?.calendar_feed_token ?? null);
      });
  }, [user]);

  if (!user) return null;

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const feedUrl = feedToken
    ? `https://${projectId}.supabase.co/functions/v1/calendar-feed?token=${feedToken}&role=${role}`
    : "";
  const webcalUrl = feedUrl.replace("https://", "webcal://");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(feedUrl);
    setCopied(true);
    toast({ title: "Link copied!", description: "Paste this URL into your calendar app." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGoogleCalendar = () => {
    const encoded = encodeURIComponent(feedUrl);
    window.open(`https://calendar.google.com/calendar/r?cid=${encoded}`, "_blank");
  };

  const handleAppleCalendar = () => {
    window.open(webcalUrl, "_self");
  };

  const handleOutlook = () => {
    const encoded = encodeURIComponent(feedUrl);
    window.open(`https://outlook.live.com/calendar/0/addfromweb?url=${encoded}`, "_blank");
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
            <Calendar className="h-3.5 w-3.5 text-primary" />
          </div>
          Calendar Sync
          <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Live</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Subscribe to your lesson calendar in Google Calendar, Apple Calendar, or Outlook. 
          Your bookings will sync automatically.
        </p>

        <div className="flex gap-2">
          <Button size="sm" className="h-8 text-xs flex-1" onClick={handleGoogleCalendar}>
            <ExternalLink className="h-3 w-3 mr-1" /> Google Calendar
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={handleAppleCalendar}>
            Apple / iCal
          </Button>
          <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={handleOutlook}>
            Outlook
          </Button>
        </div>

        <div className="flex gap-2">
          <Input
            readOnly
            value={feedUrl}
            className="h-8 text-[10px] bg-secondary/50 font-mono"
          />
          <Button size="sm" variant="ghost" className="h-8 px-2 shrink-0" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>

        <p className="text-[10px] text-muted-foreground">
          This link updates automatically. Add it once and your calendar stays in sync.
        </p>
      </CardContent>
    </Card>
  );
};

export default CalendarSync;
