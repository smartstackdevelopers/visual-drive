import { useState } from "react";
import { Palmtree } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface HolidayModeToggleProps {
  initialValue: boolean;
  onToggle?: (newValue: boolean) => void;
}

const HolidayModeToggle = ({ initialValue, onToggle }: HolidayModeToggleProps) => {
  const { user } = useAuth();
  const [active, setActive] = useState(initialValue);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!user) return;
    setLoading(true);
    const newVal = !active;
    const { error } = await supabase
      .from("profiles")
      .update({ holiday_mode: newVal, published: !newVal })
      .eq("user_id", user.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setActive(newVal);
      onToggle?.(newVal);
      // Notify students if holiday mode is turned ON
      if (newVal) {
        supabase.functions.invoke('notify-user', {
          body: { action: 'notify-holiday-mode', instructorId: user.id },
        });
      }
      toast({
        title: newVal ? "Holiday mode ON 🏖️" : "Holiday mode OFF",
        description: newVal
          ? "Your profile is now hidden from search. Re-enable anytime."
          : "Your profile is visible to students again.",
      });
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
      <div className="flex items-center gap-3">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${active ? "bg-amber-500/15" : "bg-primary/10"}`}>
          <Palmtree className={`h-5 w-5 ${active ? "text-amber-500" : "text-primary"}`} />
        </div>
        <div>
          <Label className="text-sm font-medium cursor-pointer" htmlFor="holiday-toggle">Holiday Mode</Label>
          <p className="text-[11px] text-muted-foreground">
            {active ? "Your profile is hidden from search" : "Toggle to temporarily hide your profile"}
          </p>
        </div>
      </div>
      <Switch id="holiday-toggle" checked={active} onCheckedChange={toggle} disabled={loading} />
    </div>
  );
};

export default HolidayModeToggle;
