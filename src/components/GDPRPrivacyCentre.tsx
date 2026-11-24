import { useState } from "react";
import { Shield, Download, Trash2, CheckCircle2, AlertTriangle, FileText, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export const GDPRPrivacyCentre = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleExportData = async () => {
    if (!user) return;
    setDownloading(true);

    try {
      const { data, error } = await supabase.rpc("export_my_user_data");
      if (error) throw error;

      // Create downloadable JSON blob
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `visualdrive-dsar-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "DSAR Data Export Complete",
        description: "Your complete personal data export has been downloaded in JSON format.",
      });
    } catch (err: any) {
      toast({
        title: "Export Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleRequestDeletion = async () => {
    setDeleteLoading(true);
    try {
      // Log account erasure request in admin activity log
      await supabase.from("admin_activity_log").insert({
        admin_id: user?.id,
        action: "gdpr_erasure_requested",
        details: { user_id: user?.id, email: user?.email, requested_at: new Date().toISOString() },
      });

      toast({
        title: "Account Deletion Requested",
        description: "Your request has been queued under UK GDPR Article 17. Our Data Protection Officer will process erasure within 30 days.",
      });

      setDeleteDialogOpen(false);
    } catch (err: any) {
      toast({
        title: "Deletion Request Failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Card className="rounded-2xl border-border bg-card shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> UK GDPR & Privacy Rights Centre
          </CardTitle>
          <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
            DPA 2018 Compliant
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Manage your personal data, exercise your UK GDPR rights, or download a full machine-readable Data Subject Access Request (DSAR).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* DSAR Export Card */}
          <div className="p-4 rounded-xl bg-secondary/40 border border-border/60 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileText className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold text-foreground">Export My Personal Data (DSAR)</h4>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Download a complete copy of your account profile, bookings, lesson records, parent links, and reviews in JSON format (UK GDPR Art. 15 & 20).
              </p>
            </div>
            <Button
              onClick={handleExportData}
              disabled={downloading}
              size="sm"
              variant="outline"
              className="text-xs rounded-xl self-start"
            >
              <Download className="h-3.5 w-3.5 mr-1.5" />
              {downloading ? "Preparing Export..." : "Download JSON Data"}
            </Button>
          </div>

          {/* Right to Erasure Card */}
          <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Trash2 className="h-4 w-4 text-destructive" />
                <h4 className="text-sm font-semibold text-destructive">Right to Erasure (Delete Account)</h4>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Permanently request the erasure of your personal data and account records (UK GDPR Art. 17).
              </p>
            </div>
            <Button
              onClick={() => setDeleteDialogOpen(true)}
              size="sm"
              variant="destructive"
              className="text-xs rounded-xl self-start"
            >
              Request Account Deletion
            </Button>
          </div>
        </div>

        {/* Legal notice banner */}
        <div className="flex items-start gap-2 p-3 rounded-xl bg-secondary/30 border border-border/40 text-[11px] text-muted-foreground">
          <Info className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
          <span>
            Under the UK Data Protection Act 2018, certain financial records and DVSA lesson audits are retained securely for statutory compliance (HMRC & DVSA requirements) before final purging.
          </span>
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" /> Confirm Account Erasure Request
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed pt-2">
              Are you sure you wish to request deletion of your VisualDrive account?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
            <p>
              Once submitted, our Data Protection Officer will review your request. Active lesson bookings will be cancelled and refunded according to our cancellation policy.
            </p>
            <div className="p-3 bg-destructive/10 text-destructive rounded-xl text-[11px]">
              ⚠️ This action cannot be undone once processed after the statutory 30-day window.
            </div>
          </div>

          <DialogFooter className="pt-3">
            <Button variant="outline" size="sm" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={deleteLoading}
              onClick={handleRequestDeletion}
              className="rounded-xl"
            >
              {deleteLoading ? "Submitting..." : "Confirm Deletion Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default GDPRPrivacyCentre;
