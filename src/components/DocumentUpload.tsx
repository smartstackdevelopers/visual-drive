import { useState, useEffect } from "react";
import { Upload, FileText, CheckCircle, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface Doc {
  id: string;
  document_type: string;
  file_name: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
}

const DOC_TYPES = [
  { value: "adi_badge", label: "ADI Badge (Driving Instructor Licence)" },
  { value: "photo_id", label: "Photo ID (Passport / Driving Licence)" },
  { value: "insurance", label: "Car Insurance Certificate" },
  { value: "dbs_check", label: "DBS Check Certificate" },
];

const DocumentUpload = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [docType, setDocType] = useState("adi_badge");
  const [uploading, setUploading] = useState(false);

  const fetchDocs = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("instructor_documents")
      .select("*")
      .eq("instructor_id", user.id)
      .order("created_at", { ascending: false });
    setDocs((data as Doc[]) || []);
  };

  useEffect(() => { fetchDocs(); }, [user]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);

    const filePath = `${user.id}/${Date.now()}_${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("instructor-documents")
      .upload(filePath, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const docId = crypto.randomUUID();
    const { error: insertError } = await supabase.from("instructor_documents").insert({
      id: docId,
      instructor_id: user.id,
      document_type: docType,
      file_name: file.name,
      file_url: filePath,
    });

    if (insertError) {
      toast({ title: "Error", description: insertError.message, variant: "destructive" });
    } else {
      // Send document upload confirmation email
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      const docLabel = DOC_TYPES.find((d) => d.value === docType)?.label || docType;

      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'document-uploaded',
          recipientEmail: user.email!,
          idempotencyKey: `doc-upload-${docId}`,
          templateData: {
            instructorName: profile?.full_name || 'there',
            documentType: docLabel,
            fileName: file.name,
          },
        },
      });

      toast({ title: "Document uploaded!", description: "It will be reviewed by our team." });
      fetchDocs();
    }
    setUploading(false);
    e.target.value = "";
  };

  const statusIcon = (status: string) => {
    if (status === "approved") return <CheckCircle className="h-4 w-4 text-green-400" />;
    if (status === "rejected") return <XCircle className="h-4 w-4 text-destructive" />;
    return <Clock className="h-4 w-4 text-amber-400" />;
  };

  const statusColor = (status: string) => {
    if (status === "approved") return "border-green-500/30 bg-green-500/5";
    if (status === "rejected") return "border-destructive/30 bg-destructive/5";
    return "border-amber-500/30 bg-amber-500/5";
  };

  return (
    <Card className="border-border bg-card-gradient">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" /> Verification Documents
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={docType} onValueChange={setDocType}>
            <SelectTrigger className="bg-secondary border-border flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOC_TYPES.map((d) => (
                <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <label className="shrink-0">
            <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleUpload} disabled={uploading} />
            <Button variant="outline" className="gap-2 w-full sm:w-auto" disabled={uploading} asChild>
              <span><Upload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload"}</span>
            </Button>
          </label>
        </div>

        {docs.length > 0 && (
          <div className="space-y-2">
            {docs.map((doc) => (
              <div key={doc.id} className={`rounded-lg border p-3 flex items-center gap-3 ${statusColor(doc.status)}`}>
                {statusIcon(doc.status)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{doc.file_name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {DOC_TYPES.find((d) => d.value === doc.document_type)?.label} · {new Date(doc.created_at).toLocaleDateString()}
                  </p>
                  {doc.admin_notes && <p className="text-xs text-muted-foreground mt-1">Note: {doc.admin_notes}</p>}
                </div>
                <Badge variant="secondary" className="text-[10px] capitalize">{doc.status}</Badge>
              </div>
            ))}
          </div>
        )}

        {docs.length === 0 && (
          <p className="text-xs text-muted-foreground">No documents uploaded yet. Upload your verification documents above.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentUpload;
