import { useEffect, useState } from "react";
import { Rocket, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Props {
  onLaunched?: () => void;
}

const LaunchPlatformButton = ({ onLaunched }: Props) => {
  const { toast } = useToast();
  const [launched, setLaunched] = useState<boolean | null>(null);
  const [waitlistCount, setWaitlistCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchState = async () => {
    const { data } = await supabase
      .from("platform_settings")
      .select("value")
      .eq("key", "platform_launched")
      .maybeSingle();
    setLaunched(data?.value === true);

    const { count } = await supabase
      .from("profiles")
      .select("user_id", { count: "exact", head: true })
      .eq("waitlisted", true);
    setWaitlistCount(count || 0);
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handleLaunch = async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("launch-platform");
    setLoading(false);
    if (error) {
      toast({ title: "Launch failed", description: error.message, variant: "destructive" });
      return;
    }
    const granted = (data as any)?.granted ?? 0;
    const emailsSent = (data as any)?.emailsSent ?? 0;
    toast({
      title: "🚀 Platform launched!",
      description: `${granted} instructor${granted === 1 ? "" : "s"} unlocked • ${emailsSent} launch email${emailsSent === 1 ? "" : "s"} sent.`,
    });
    fetchState();
    onLaunched?.();
  };

  if (launched === null) {
    return (
      <div className="rounded-xl bg-secondary/40 px-4 py-2.5 flex items-center gap-2">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
        <span className="text-xs text-muted-foreground">Checking launch state…</span>
      </div>
    );
  }

  if (launched) {
    return (
      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 flex items-center gap-2">
        <Rocket className="h-4 w-4 text-emerald-500" />
        <span className="text-xs font-semibold text-emerald-500">Platform is live</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Badge variant="secondary" className="gap-1.5">
        <Lock className="h-3 w-3" /> Pre-launch • {waitlistCount} on waitlist
      </Badge>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button size="sm" className="rounded-full font-semibold gap-1.5 shadow-sm">
            <Rocket className="h-3.5 w-3.5" /> Launch & grant trials
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Launch Visual Drive?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm">
                <p>This will:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Grant a <span className="font-semibold text-foreground">7-day free trial</span> to all <span className="font-semibold text-foreground">{waitlistCount}</span> waitlisted instructor{waitlistCount === 1 ? "" : "s"}.</li>
                  <li>Unlock their dashboards immediately.</li>
                  <li>Mark the platform as launched — new instructor signups from now on will <span className="font-semibold text-foreground">not</span> get a trial and must subscribe to use the platform.</li>
                </ul>
                <p className="text-muted-foreground">This action cannot be undone from the UI.</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLaunch} disabled={loading}>
              {loading ? "Launching…" : "Yes, launch now"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default LaunchPlatformButton;
