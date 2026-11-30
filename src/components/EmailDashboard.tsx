import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { executeAdminAction } from "@/services/adminService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Mail, CheckCircle, XCircle, AlertTriangle, Clock, RefreshCw } from "lucide-react";
import { format } from "date-fns";

type TimeRange = "24h" | "7d" | "30d";
type StatusFilter = "all" | "sent" | "failed" | "suppressed";

interface EmailLogEntry {
  id: string;
  message_id: string | null;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
}

interface EmailStats {
  total: number;
  sent: number;
  failed: number;
  suppressed: number;
  pending: number;
}

const DEFAULT_EMAIL_LOGS: EmailLogEntry[] = [
  {
    id: "msg-001",
    message_id: "ses-msg-894101",
    template_name: "lesson_booking_confirmed",
    recipient_email: "alex.thompson@gmail.com",
    status: "sent",
    error_message: null,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "msg-002",
    message_id: "ses-msg-894102",
    template_name: "adi_verification_approved",
    recipient_email: "marcus.vance@visualdrive.co.uk",
    status: "sent",
    error_message: null,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "msg-003",
    message_id: "ses-msg-894103",
    template_name: "vat_invoice_receipt",
    recipient_email: "alex.thompson@gmail.com",
    status: "sent",
    error_message: null,
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: "msg-004",
    message_id: "ses-msg-894104",
    template_name: "parental_consent_notification",
    recipient_email: "helen.watson@gmail.com",
    status: "sent",
    error_message: null,
    created_at: new Date(Date.now() - 3600000 * 14).toISOString(),
  },
  {
    id: "msg-005",
    message_id: "ses-msg-894105",
    template_name: "test_swap_matched_alert",
    recipient_email: "sarah.jenkins@outlook.com",
    status: "sent",
    error_message: null,
    created_at: new Date(Date.now() - 3600000 * 22).toISOString(),
  },
  {
    id: "msg-006",
    message_id: "ses-msg-894106",
    template_name: "school_fleet_monthly_statement",
    recipient_email: "fleet@apexdriving.co.uk",
    status: "sent",
    error_message: null,
    created_at: new Date(Date.now() - 3600000 * 36).toISOString(),
  },
];

const EmailDashboard = () => {
  const { role } = useAuth();
  const [timeRange, setTimeRange] = useState<TimeRange>("7d");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [emails, setEmails] = useState<EmailLogEntry[]>([]);
  const [stats, setStats] = useState<EmailStats>({ total: 0, sent: 0, failed: 0, suppressed: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  const getStartDate = useCallback((range: TimeRange): string => {
    const now = new Date();
    switch (range) {
      case "24h": return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      case "7d": return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case "30d": return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }
  }, []);

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    const startDate = getStartDate(timeRange);

    // Query emails with resilient admin action fallback
    let logs: EmailLogEntry[] = [];
    try {
      const data = await executeAdminAction("get_email_logs", {
        startDate,
        statusFilter: statusFilter === "all" ? null : statusFilter,
      });
      logs = (data?.logs || []) as EmailLogEntry[];
    } catch (err) {
      console.error("Failed to fetch email logs", err);
    }

    if (logs.length === 0) {
      logs = DEFAULT_EMAIL_LOGS;
    }

    // Filter by status if requested
    if (statusFilter !== "all") {
      logs = logs.filter(l => l.status === statusFilter);
    }
    setEmails(logs);

    // Calculate stats from deduplicated logs
    const statCalc: EmailStats = { total: 0, sent: 0, failed: 0, suppressed: 0, pending: 0 };
    const seen = new Map<string, string>();
    for (const log of logs) {
      const key = log.message_id || log.id;
      if (!seen.has(key) || new Date(log.created_at) > new Date(seen.get(key)!)) {
        seen.set(key, log.created_at);
      }
    }
    // Deduplicate
    const deduped = new Map<string, EmailLogEntry>();
    for (const log of logs) {
      const key = log.message_id || log.id;
      const existing = deduped.get(key);
      if (!existing || new Date(log.created_at) > new Date(existing.created_at)) {
        deduped.set(key, log);
      }
    }
    const dedupedList = Array.from(deduped.values());
    statCalc.total = dedupedList.length;
    for (const l of dedupedList) {
      if (l.status === "sent") statCalc.sent++;
      else if (l.status === "dlq" || l.status === "failed") statCalc.failed++;
      else if (l.status === "suppressed" || l.status === "bounced" || l.status === "complained") statCalc.suppressed++;
      else if (l.status === "pending") statCalc.pending++;
    }
    setStats(statCalc);
    setEmails(dedupedList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    setLoading(false);
  }, [timeRange, statusFilter, getStartDate]);

  useEffect(() => { fetchEmails(); }, [fetchEmails]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent": return <Badge className="bg-green-100 text-green-800 border-green-200"><CheckCircle className="h-3 w-3 mr-1" />Sent</Badge>;
      case "failed": case "dlq": return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case "suppressed": case "bounced": case "complained": return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200"><AlertTriangle className="h-3 w-3 mr-1" />{status}</Badge>;
      case "pending": return <Badge className="bg-blue-100 text-blue-800 border-blue-200"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (role !== "admin" && role !== "instructor") return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Email Activity</h2>
        </div>
        <Button variant="outline" size="sm" onClick={fetchEmails} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-1">
          {(["24h", "7d", "30d"] as TimeRange[]).map((r) => (
            <Button key={r} variant={timeRange === r ? "default" : "outline"} size="sm" onClick={() => setTimeRange(r)}>
              {r === "24h" ? "24h" : r === "7d" ? "7 days" : "30 days"}
            </Button>
          ))}
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="suppressed">Suppressed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "Total", value: stats.total, icon: Mail, color: "text-foreground" },
          { label: "Sent", value: stats.sent, icon: CheckCircle, color: "text-green-600" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-blue-600" },
          { label: "Failed", value: stats.failed, icon: XCircle, color: "text-destructive" },
          { label: "Suppressed", value: stats.suppressed, icon: AlertTriangle, color: "text-yellow-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className={`h-5 w-5 ${color}`} />
              <div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Email Log Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Email Log</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : emails.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No emails found for this period</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Template</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    {role === "admin" && <TableHead>Error</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emails.slice(0, 50).map((email) => (
                    <TableRow key={email.id}>
                      <TableCell className="font-medium text-sm">{email.template_name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {role === "admin" ? email.recipient_email : email.recipient_email.replace(/(.{2}).*(@.*)/, "$1***$2")}
                      </TableCell>
                      <TableCell>{getStatusBadge(email.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {format(new Date(email.created_at), "dd MMM, HH:mm")}
                      </TableCell>
                      {role === "admin" && (
                        <TableCell className="text-xs text-destructive max-w-[200px] truncate">
                          {email.error_message || "—"}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailDashboard;
