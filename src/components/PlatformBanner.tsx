import { useState, useEffect } from "react";
import { AlertTriangle, Megaphone, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const PlatformBanner = () => {
  const [announcement, setAnnouncement] = useState("");
  const [maintenance, setMaintenance] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("key, value")
        .in("key", ["announcement", "maintenance_mode"]);

      if (data) {
        for (const setting of data) {
          if (setting.key === "announcement" && typeof setting.value === "string" && setting.value.trim()) {
            setAnnouncement(setting.value);
          }
          if (setting.key === "maintenance_mode" && setting.value === true) {
            setMaintenance(true);
          }
        }
      }
    };
    fetchSettings();
  }, []);

  if (!announcement && !maintenance) return null;
  if (dismissed && !maintenance) return null;

  return (
    <div className="fixed top-16 left-0 right-0 z-40 flex flex-col">
      {maintenance && (
        <div className="bg-destructive text-destructive-foreground px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>The platform is currently undergoing maintenance. Some features may be unavailable.</span>
        </div>
      )}
      {announcement && !dismissed && (
        <div className="bg-primary text-primary-foreground px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-2">
          <Megaphone className="h-4 w-4 shrink-0" />
          <span>{announcement}</span>
          <button
            onClick={() => setDismissed(true)}
            className="ml-2 rounded-full p-0.5 hover:bg-primary-foreground/20 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PlatformBanner;
