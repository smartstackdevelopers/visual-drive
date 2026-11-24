import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Building2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface SchoolBrandingProps {
  profile: any;
  onProfileUpdate: () => void;
}

const SchoolBranding = ({ profile, onProfileUpdate }: SchoolBrandingProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [schoolName, setSchoolName] = useState("");
  const [brandColor, setBrandColor] = useState("#6366f1");
  const [saving, setSaving] = useState(false);
  const [hasSchool, setHasSchool] = useState(false);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadBranding();
  }, [user]);

  const loadBranding = async () => {
    if (!user) return;
    setLoading(true);

    // Check if user owns a driving school
    const { data: schools } = await supabase
      .from("driving_schools")
      .select("id, name, brand_color")
      .eq("owner_id", user.id)
      .limit(1);

    if (schools && schools.length > 0) {
      setHasSchool(true);
      setSchoolId(schools[0].id);
      setSchoolName(schools[0].name || "");
      setBrandColor(schools[0].brand_color || "#6366f1");
    } else {
      setHasSchool(false);
      setSchoolId(null);
      setSchoolName(profile?.school_name || "");
      setBrandColor(profile?.brand_color || "#6366f1");
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    if (hasSchool && schoolId) {
      // Update driving_schools table
      const { error } = await supabase
        .from("driving_schools")
        .update({ name: schoolName, brand_color: brandColor })
        .eq("id", schoolId);

      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        // Also sync to profile for display on profile page
        await supabase
          .from("profiles")
          .update({ school_name: schoolName || null, brand_color: brandColor })
          .eq("user_id", user.id);
        toast({ title: "Branding updated!" });
        onProfileUpdate();
      }
    } else {
      // Solo instructor — save to profiles only
      const { error } = await supabase
        .from("profiles")
        .update({ school_name: schoolName || null, brand_color: brandColor })
        .eq("user_id", user.id);

      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Branding updated!" });
        onProfileUpdate();
      }
    }
    setSaving(false);
  };

  if (loading) return null;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
            <Building2 className="h-3.5 w-3.5 text-primary" />
          </div>
          {hasSchool ? "School Branding" : "Instructor Branding"}
          <Badge variant="secondary" className="text-[9px] px-1.5 py-0">
            {hasSchool ? "Driving School" : "White Label"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          {hasSchool
            ? "Customise how your driving school appears to students and instructors. Changes will sync across your school profile."
            : "Customise how your driving school appears to students. Your branding will show on your profile and student-facing pages."}
        </p>

        <div>
          <label className="text-xs font-medium text-muted-foreground">
            {hasSchool ? "School Name" : "School Name"}
          </label>
          <Input
            placeholder="e.g. Smith's School of Motoring"
            value={schoolName}
            onChange={e => setSchoolName(e.target.value)}
            className="h-9 text-sm mt-1"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">Brand Colour</label>
          <div className="flex items-center gap-2 mt-1">
            <input
              type="color"
              value={brandColor}
              onChange={e => setBrandColor(e.target.value)}
              className="h-9 w-12 rounded border border-input cursor-pointer"
            />
            <Input
              value={brandColor}
              onChange={e => setBrandColor(e.target.value)}
              className="h-9 text-sm font-mono flex-1"
              maxLength={7}
            />
          </div>
        </div>

        {/* Preview */}
        <div className="p-3 rounded-xl border border-border/50 bg-secondary/20">
          <p className="text-[10px] text-muted-foreground mb-2 uppercase tracking-wider">Preview</p>
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: brandColor }}
            >
              {schoolName ? schoolName.charAt(0).toUpperCase() : "S"}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: brandColor }}>
                {schoolName || "Your School Name"}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {hasSchool ? "Driving School" : "Driving Instructor"}
              </p>
            </div>
          </div>
        </div>

        <Button size="sm" className="w-full h-9 text-xs" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Branding"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default SchoolBranding;
