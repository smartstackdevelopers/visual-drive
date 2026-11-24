import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Users, Link2, Copy, Check, Eye, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface ParentLink {
  id: string;
  parent_id: string;
  student_id: string;
  status: string;
  invite_code: string;
  created_at: string;
}

const ParentAccess = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [links, setLinks] = useState<ParentLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [inviteCode, setInviteCode] = useState("");

  useEffect(() => {
    if (user) fetchLinks();
  }, [user]);

  const fetchLinks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("parent_student_links")
      .select("*")
      .eq("student_id", user.id)
      .order("created_at", { ascending: false });
    setLinks((data as ParentLink[]) || []);
    setLoading(false);
  };

  const generateInvite = async () => {
    if (!user) return;
    // Create a placeholder parent link - parent will claim it with the invite code
    const { data, error } = await supabase
      .from("parent_student_links")
      .insert({
        parent_id: user.id, // Temporary - will be updated when parent claims
        student_id: user.id,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Invite created!" });
    setInviteCode((data as ParentLink).invite_code);
    fetchLinks();
  };

  const handleCopyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast({ title: "Code copied!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemoveLink = async (id: string) => {
    const { error } = await supabase.from("parent_student_links").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Link removed" });
    fetchLinks();
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
            <Users className="h-3.5 w-3.5 text-primary" />
          </div>
          Parent Access
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Let your parent or guardian track your driving progress. Generate an invite code they can use to link their account.
        </p>

        <Button size="sm" className="h-8 text-xs" onClick={generateInvite}>
          <Link2 className="h-3 w-3 mr-1" /> Generate Invite Code
        </Button>

        {inviteCode && (
          <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-xl border border-primary/20">
            <code className="text-lg font-bold font-mono tracking-widest flex-1 text-center">{inviteCode}</code>
            <Button size="sm" variant="ghost" className="h-8" onClick={() => handleCopyCode(inviteCode)}>
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        )}

        {links.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Active Links</p>
            {links.map(link => (
              <div key={link.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/30">
                <div className="flex items-center gap-2">
                  <Badge variant={link.status === "active" ? "default" : "secondary"} className="text-[9px]">
                    {link.status}
                  </Badge>
                  <code className="text-xs font-mono">{link.invite_code}</code>
                </div>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleRemoveLink(link.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ParentAccess;
