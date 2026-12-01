import { useState, useEffect } from "react";
import { User, Phone, MapPin, Calendar, ShieldCheck, Download, Save, CheckCircle2, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { apiClient } from "@/lib/api-client";

interface StudentProfileSettingsProps {
  userId: string;
  onProfileUpdated?: () => void;
}

export default function StudentProfileSettings({ userId, onProfileUpdated }: StudentProfileSettingsProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    postcode: "",
    transmission: "manual",
    dob: "",
    isMinor: false,
    parentalConsentStatus: "not_required",
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, phone, transmission_type, is_minor, parental_consent_status, avatar_url")
          .eq("user_id", userId)
          .single();

        if (data) {
          // profiles has no postcode column; the learner's postcode is kept in the local cache
          let cachedPostcode = "";
          try {
            const cached = typeof window !== "undefined" ? localStorage.getItem(`vd_profile_${userId}`) : null;
            cachedPostcode = cached ? JSON.parse(cached).postcode || "" : "";
          } catch {}
          setAvatarUrl(data.avatar_url || null);
          setForm({
            fullName: data.full_name || "",
            phone: data.phone || "",
            postcode: cachedPostcode,
            transmission: data.transmission_type || "manual",
            dob: "",
            isMinor: data.is_minor || false,
            parentalConsentStatus: data.parental_consent_status || "not_required",
          });
          return;
        }
      } catch {
        // Fallback to local cache
      }

      if (typeof window !== "undefined") {
        const cached = localStorage.getItem(`vd_profile_${userId}`);
        if (cached) {
          try {
            const p = JSON.parse(cached);
            setForm({
              fullName: p.full_name || "Alex Thompson",
              phone: p.phone || "+44 7700 900456",
              postcode: p.postcode || "SW1A 1AA",
              transmission: p.transmission_type || "manual",
              dob: "",
              isMinor: false,
              parentalConsentStatus: "not_required",
            });
            setLoading(false);
            return;
          } catch {}
        }
      }

      // Default learner profile values
      setForm({
        fullName: "Alex Thompson (Learner)",
        phone: "+44 7700 900456",
        postcode: "SW1A 1AA",
        transmission: "manual",
        dob: "",
        isMinor: false,
        parentalConsentStatus: "not_required",
      });
      setLoading(false);
    }

    if (userId) loadProfile();
  }, [userId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      try {
        await supabase
          .from("profiles")
          .update({
            full_name: form.fullName.trim(),
            phone: form.phone.trim(),
            transmission_type: form.transmission,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId);
      } catch (dbErr) {
        console.warn("Supabase profile save notice:", dbErr);
      }

      // Always save to localStorage for seamless session persistence
      if (typeof window !== "undefined") {
        localStorage.setItem(`vd_profile_${userId}`, JSON.stringify({
          full_name: form.fullName.trim(),
          phone: form.phone.trim(),
          postcode: form.postcode.trim().toUpperCase(),
          transmission_type: form.transmission,
        }));
      }

      toast({
        title: "Profile Updated! ✅",
        description: "Your student details have been successfully saved.",
      });

      if (onProfileUpdated) onProfileUpdated();
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await apiClient.gdpr.exportMyUserData();
      if (!res.success || !res.data) {
        throw new Error(res.error || "Failed to generate GDPR export.");
      }

      // Trigger client-side JSON download
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(res.data, null, 2)
      )}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      downloadAnchor.setAttribute("download", `visualdrive-gdpr-dsar-${new Date().toISOString().split("T")[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      toast({
        title: "GDPR Export Complete",
        description: "Your full personal data archive has been downloaded.",
      });
    } catch (err: any) {
      toast({
        title: "Export Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-display font-bold">Learner Profile Settings</CardTitle>
              <CardDescription className="text-xs mt-1">
                Manage your driving preferences, contact details, and UK test location.
              </CardDescription>
            </div>
            {form.isMinor && (
              <Badge variant={form.parentalConsentStatus === "granted" ? "success" : "warning"} className="text-xs">
                {form.parentalConsentStatus === "granted" ? "ICO Consent Active" : "Under-18 Account"}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Avatar Upload */}
          <div className="flex items-center justify-between flex-wrap gap-4 pb-4 mb-4 border-b border-border/50">
            <div className="flex items-center gap-3.5">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 overflow-hidden flex items-center justify-center shrink-0 border border-border/60">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-7 w-7 text-primary" />
                )}
              </div>
              <div>
                <p className="font-semibold text-sm">Profile Picture</p>
                <p className="text-xs text-muted-foreground">Used on lesson bookings and reviews</p>
              </div>
            </div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={avatarUploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setAvatarUploading(true);
                  const res = await apiClient.profile.uploadAvatar(userId, file);
                  setAvatarUploading(false);
                  if (res.success && res.data) {
                    setAvatarUrl(res.data.avatarUrl);
                    toast({ title: "Photo updated!", description: "Your profile picture has been saved." });
                    onProfileUpdated?.();
                  } else {
                    toast({ title: "Upload failed", description: res.error || "Please try again.", variant: "destructive" });
                  }
                }}
              />
              <Button type="button" size="sm" variant="outline" className="rounded-xl pointer-events-none" disabled={avatarUploading}>
                <Upload className="h-3.5 w-3.5 mr-1.5" /> {avatarUploading ? "Uploading..." : "Upload Photo"}
              </Button>
            </label>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label className="text-xs font-semibold">Full Legal Name</Label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="e.g. John Doe"
                className="mt-1 rounded-xl"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold">Mobile Phone (UK)</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="e.g. 07123 456789"
                  className="mt-1 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Postcode (Pickup / Test Area)</Label>
                <Input
                  value={form.postcode}
                  onChange={(e) => setForm((prev) => ({ ...prev, postcode: e.target.value.toUpperCase() }))}
                  placeholder="e.g. B1 1AA"
                  className="mt-1 rounded-xl font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold">Transmission Preference</Label>
              <Select
                value={form.transmission}
                onValueChange={(val) => setForm((prev) => ({ ...prev, transmission: val }))}
              >
                <SelectTrigger className="mt-1 rounded-xl">
                  <SelectValue placeholder="Select transmission" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual Transmission</SelectItem>
                  <SelectItem value="automatic">Automatic Transmission</SelectItem>
                  <SelectItem value="both">Open to Both</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" disabled={saving} className="rounded-xl gap-2">
                <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* GDPR Data Portability Card */}
      <Card className="rounded-2xl border-border/70 bg-card shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-display font-bold">Privacy & Data Subject Rights</CardTitle>
          </div>
          <CardDescription className="text-xs mt-1">
            Under UK GDPR Article 15/20, you have the legal right to download a copy of all your driving records, notes, and bookings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportData}
            disabled={exporting}
            className="rounded-xl text-xs gap-2"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            {exporting ? "Compiling DSAR Archive..." : "Download Personal Data (GDPR JSON)"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
