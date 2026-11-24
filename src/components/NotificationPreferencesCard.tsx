import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, MessageSquare, Phone, ShieldCheck, Check, RefreshCw } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { notificationPreferenceApi, type NotificationPreferences } from "@/lib/api-client";

interface Props {
  role?: "instructor" | "student" | "parent";
}

const defaultPreferences: NotificationPreferences = {
  user_id: "",
  email_booking_confirmations: true,
  email_reminders: true,
  email_cancellations: true,
  email_marketing: false,
  sms_reminders: false,
  sms_booking_confirmations: false,
  whatsapp_reminders: false,
  in_app_notifications: true,
  reminder_24h: true,
  reminder_2h: true,
  parent_updates_enabled: true,
};

export const NotificationPreferencesCard = ({ role = "student" }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<NotificationPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      setLoading(true);
      const res = await notificationPreferenceApi.getPreferences(user.id);
      if (res.success && res.data) {
        setPrefs(res.data);
      }
      setLoading(false);
    })();
  }, [user]);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const res = await notificationPreferenceApi.updatePreferences(user.id, prefs);
      if (res.success) {
        toast({
          title: "Preferences Saved",
          description: "Your notification settings have been updated.",
        });
      } else {
        throw new Error(res.error?.message || "Could not save preferences");
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update notification settings.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-border/50">
        <CardContent className="p-6 flex items-center justify-center text-muted-foreground text-sm">
          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
          Loading notification preferences...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Bell className="h-4 w-4 text-primary" />
              </div>
              Notification & Reminder Settings
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Control when and how you receive lesson reminders and booking updates.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">UK Standard</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Reminder Scheduling */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider text-muted-foreground">
            Automated Lesson Reminders
          </h4>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="space-y-0.5">
                <Label htmlFor="rem-24h" className="text-sm font-medium text-foreground cursor-pointer">
                  24-Hour Reminder
                </Label>
                <p className="text-xs text-muted-foreground">
                  Receive an alert 24 hours prior to your scheduled driving lesson.
                </p>
              </div>
              <Switch
                id="rem-24h"
                checked={prefs.reminder_24h}
                onCheckedChange={() => handleToggle("reminder_24h")}
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="space-y-0.5">
                <Label htmlFor="rem-2h" className="text-sm font-medium text-foreground cursor-pointer">
                  2-Hour Reminder
                </Label>
                <p className="text-xs text-muted-foreground">
                  Receive a prompt alert 2 hours before lesson start time.
                </p>
              </div>
              <Switch
                id="rem-2h"
                checked={prefs.reminder_2h}
                onCheckedChange={() => handleToggle("reminder_2h")}
              />
            </div>
          </div>
        </div>

        {/* Communication Channels */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider text-muted-foreground">
            Delivery Channels
          </h4>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-primary" />
                <div className="space-y-0.5">
                  <Label htmlFor="ch-email" className="text-sm font-medium text-foreground cursor-pointer">
                    Email Notifications
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Booking confirmations, invoices, and schedule adjustments via email.
                  </p>
                </div>
              </div>
              <Switch
                id="ch-email"
                checked={prefs.email_booking_confirmations}
                onCheckedChange={() => handleToggle("email_booking_confirmations")}
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-primary" />
                <div className="space-y-0.5">
                  <Label htmlFor="ch-inapp" className="text-sm font-medium text-foreground cursor-pointer">
                    In-App Notifications
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Show notification badge and popup alerts inside your dashboard.
                  </p>
                </div>
              </div>
              <Switch
                id="ch-inapp"
                checked={prefs.in_app_notifications}
                onCheckedChange={() => handleToggle("in_app_notifications")}
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div className="space-y-0.5">
                  <Label htmlFor="ch-sms" className="text-sm font-medium text-foreground cursor-pointer">
                    SMS Reminders (UK Mobile)
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Direct text alerts to your verified UK phone number.
                  </p>
                </div>
              </div>
              <Switch
                id="ch-sms"
                checked={prefs.sms_reminders}
                onCheckedChange={() => handleToggle("sms_reminders")}
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-4 w-4 text-emerald-600" />
                <div className="space-y-0.5">
                  <Label htmlFor="ch-wa" className="text-sm font-medium text-foreground cursor-pointer">
                    WhatsApp Updates
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Instant lesson confirmations and reminder messages on WhatsApp.
                  </p>
                </div>
              </div>
              <Switch
                id="ch-wa"
                checked={prefs.whatsapp_reminders}
                onCheckedChange={() => handleToggle("whatsapp_reminders")}
              />
            </div>
          </div>
        </div>

        {/* Parent / Guardian Sync (for student role) */}
        {role === "student" && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider text-muted-foreground">
              Parent & Guardian Updates
            </h4>
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-card">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-blue-500" />
                <div className="space-y-0.5">
                  <Label htmlFor="ch-parent" className="text-sm font-medium text-foreground cursor-pointer">
                    Share Lesson Schedule with Linked Guardian
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Send booking confirmation and 24h reminder updates to linked parent account.
                  </p>
                </div>
              </div>
              <Switch
                id="ch-parent"
                checked={prefs.parent_updates_enabled}
                onCheckedChange={() => handleToggle("parent_updates_enabled")}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button onClick={handleSave} disabled={saving} size="sm" className="gap-1.5">
            {saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationPreferencesCard;
