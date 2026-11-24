import { useState } from "react";
import { Link2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface ShareProfileLinkProps {
  currentSlug?: string | null;
  userId: string;
}

const ShareProfileLink = ({ currentSlug, userId }: ShareProfileLinkProps) => {
  const { user } = useAuth();
  const [slug, setSlug] = useState(currentSlug || "");
  const [saved, setSaved] = useState(!!currentSlug);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const profileUrl = cleanSlug
    ? `https://visualdrive.co.uk/instructor/${cleanSlug}`
    : "";

  const saveSlug = async () => {
    if (!user || !slug.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ custom_slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") })
      .eq("user_id", user.id);

    if (error) {
      toast({ title: "Error", description: error.message.includes("unique") ? "This URL is already taken" : error.message, variant: "destructive" });
    } else {
      setSaved(true);
      toast({ title: "Profile link saved!" });
    }
    setSaving(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Link copied!" });
  };

  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">Shareable Profile Link</span>
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="your-name"
          value={slug}
          onChange={(e) => { setSlug(e.target.value); setSaved(false); }}
          className="bg-secondary border-border text-sm"
        />
        {!saved ? (
          <Button size="sm" onClick={saveSlug} disabled={saving || !slug.trim()}>
            {saving ? "Saving..." : "Save"}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={copyLink}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        )}
      </div>
      {saved && profileUrl && (
        <p className="text-[10px] text-muted-foreground break-all">{profileUrl}</p>
      )}
    </div>
  );
};

export default ShareProfileLink;
