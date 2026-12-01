import React, { useState, useEffect, useCallback } from "react";
import {
  LifeBuoy, Search, Filter, AlertCircle, CheckCircle2, Clock, User,
  MessageSquare, Send, ChevronRight, RefreshCw, ShieldAlert, Sparkles,
  Tag, ArrowUpRight, Check, X, Shield, Paperclip
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { aiApi, type SupportTicket, type SupportTicketMessage } from "@/lib/api-client";
import { format } from "date-fns";

interface Props {
  schoolId?: string;
  isStaff?: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  payment: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  booking: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  dispute: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  safeguarding: "bg-red-500/10 text-red-600 border-red-500/20",
  account: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  instructor_verification: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  technical: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
  subscription: "bg-pink-500/10 text-pink-600 border-pink-500/20",
  general: "bg-gray-500/10 text-gray-600 border-gray-500/20",
};

const PRIORITY_BADGES: Record<string, { label: string; class: string }> = {
  urgent: { label: "URGENT", class: "bg-red-500 text-white" },
  high: { label: "HIGH", class: "bg-amber-500 text-white" },
  medium: { label: "MEDIUM", class: "bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30" },
  low: { label: "LOW", class: "bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30" },
};

const DEFAULT_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: "ticket-adi-001",
    ticket_number: "TKT-8491",
    subject: "ADI Badge Renewal Verification Request",
    description: "I have uploaded my renewed green ADI badge and updated DBS certificate. Please verify so my profile appears active for learner searches.",
    status: "open",
    priority: "high",
    category: "instructor_verification",
    user_id: "instructor-001",
    metadata: { user_email: "marcus.vance@visualdrive.co.uk", user_name: "Marcus Vance (ADI)", user_role: "instructor" },
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "ticket-pupil-002",
    ticket_number: "TKT-8492",
    subject: "24-Hour Notice Lesson Cancellation & Escrow Credit",
    description: "My instructor had a mechanical breakdown today. I cancelled with full 24h notice under POL-CAN-02. Please ensure my £75 escrow balance is credited.",
    status: "assigned",
    priority: "medium",
    category: "payment",
    user_id: "student-001",
    metadata: { user_email: "alex.thompson@gmail.com", user_name: "Alex Thompson (Learner)", user_role: "student" },
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    id: "ticket-school-003",
    ticket_number: "TKT-8493",
    subject: "Custom Domain DNS Verification for Fleet Portal",
    description: "We configured CNAME records for learn.apexdriving.co.uk. Please run the automated SSL check so our pupils see our white-label portal.",
    status: "open",
    priority: "urgent",
    category: "technical",
    user_id: "school-001",
    metadata: { user_email: "fleet@apexdriving.co.uk", user_name: "Apex Driving Academy", user_role: "school_owner" },
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "ticket-parent-004",
    ticket_number: "TKT-8494",
    subject: "UK ICO Children's Code Consent Confirmation",
    description: "I am confirming parental consent for Emily Watson (17). I verified identity via Gov.uk ID link. Please confirm practical booking permissions.",
    status: "resolved",
    priority: "low",
    category: "safeguarding",
    user_id: "parent-001",
    metadata: { user_email: "helen.watson@gmail.com", user_name: "Helen Watson (Parent)", user_role: "parent" },
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
];

export const SupportTicketDashboard: React.FC<Props> = ({ schoolId, isStaff = true }) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  // Selected ticket for thread dialog
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [ticketMessages, setTicketMessages] = useState<SupportTicketMessage[]>([]);
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    let loaded: SupportTicket[] = [];

    try {
      const res = await aiApi.getSupportTickets({
        status: statusFilter !== "all" ? statusFilter : undefined,
        priority: priorityFilter !== "all" ? priorityFilter : undefined,
        schoolId: schoolId || undefined,
      });

      if (res.success && res.data && res.data.length > 0) {
        loaded = res.data;
      }
    } catch {
      // Graceful fallback to local persistent store
    }

    if (loaded.length === 0) {
      if (typeof window !== "undefined") {
        const cached = localStorage.getItem("vd_support_tickets");
        if (cached) {
          try {
            loaded = JSON.parse(cached);
          } catch {
            loaded = DEFAULT_SUPPORT_TICKETS;
          }
        } else {
          loaded = DEFAULT_SUPPORT_TICKETS;
          localStorage.setItem("vd_support_tickets", JSON.stringify(DEFAULT_SUPPORT_TICKETS));
        }
      } else {
        loaded = DEFAULT_SUPPORT_TICKETS;
      }
    }

    // Apply active filters
    let filtered = loaded;
    if (statusFilter !== "all") {
      filtered = filtered.filter(t => t.status === statusFilter);
    }
    if (priorityFilter !== "all") {
      filtered = filtered.filter(t => t.priority === priorityFilter);
    }

    setTickets(filtered);
    setLoading(false);
  }, [statusFilter, priorityFilter, schoolId]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleOpenTicket = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    const res = await aiApi.getTicketDetails(ticket.id);
    if (res.success && res.data) {
      setTicketMessages(res.data.messages);
    }
  };

  const handleSendReply = async () => {
    if (!selectedTicket || !replyMessage.trim() || sendingReply) return;
    setSendingReply(true);

    const res = await aiApi.replyTicket(selectedTicket.id, replyMessage.trim());
    if (res.success && res.data) {
      setTicketMessages((prev) => [...prev, res.data.message]);
      setReplyMessage("");
      toast({ title: "Reply sent", description: "Customer will receive the response." });
      fetchTickets();
    } else {
      toast({ title: "Failed to send reply", description: res.error, variant: "destructive" });
    }
    setSendingReply(false);
  };

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    const res = await aiApi.updateTicketStatus({ ticketId, status: newStatus });
    if (res.success && res.data) {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus as any } : t))
      );
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket((prev) => (prev ? { ...prev, status: newStatus as any } : null));
      }
      toast({ title: "Status Updated", description: `Ticket marked as ${newStatus}` });
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      t.ticket_number.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchSearch;
  });

  const openCount = tickets.filter((t) => t.status === "open").length;
  const pendingCount = tickets.filter((t) => t.status === "pending" || t.status === "assigned").length;
  const urgentCount = tickets.filter((t) => (t.priority === "urgent" || t.priority === "high") && t.status !== "resolved").length;
  const resolvedCount = tickets.filter((t) => t.status === "resolved").length;

  return (
    <div className="space-y-6">
      {/* ─── METRICS BAR ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/70 border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold">Open Tickets</p>
              <p className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">{openCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
              <LifeBuoy className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/70 border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold">In Progress</p>
              <p className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">{pendingCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/70 border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold">Urgent Escalations</p>
              <p className="text-2xl font-bold mt-1 text-red-600 dark:text-red-400">{urgentCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-red-500/10 flex items-center justify-center">
              <ShieldAlert className="h-5 w-5 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/70 border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold">Resolved Cases</p>
              <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">{resolvedCount}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ─── FILTERS & SEARCH ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tickets, subject, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={fetchTickets} disabled={loading} className="h-9 px-3">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* ─── TICKETS LIST ────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        {loading && tickets.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
            Loading customer support tickets...
          </div>
        )}

        {!loading && filteredTickets.length === 0 && (
          <Card className="border-border/50 text-center py-12">
            <CardContent>
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
              <p className="font-semibold text-base">No support tickets found</p>
              <p className="text-xs text-muted-foreground mt-1">
                {searchQuery || statusFilter !== "all" || priorityFilter !== "all"
                  ? "Try adjusting your filter criteria."
                  : "All inquiries have been addressed. Great work!"}
              </p>
            </CardContent>
          </Card>
        )}

        {filteredTickets.map((t) => {
          const priorityInfo = PRIORITY_BADGES[t.priority] || PRIORITY_BADGES.medium;
          const catClass = CATEGORY_COLORS[t.category] || CATEGORY_COLORS.general;

          return (
            <Card
              key={t.id}
              className="border-border/60 hover:border-primary/50 transition-all cursor-pointer bg-card/80 backdrop-blur-sm shadow-sm"
              onClick={() => handleOpenTicket(t)}
            >
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-primary">{t.ticket_number}</span>
                      <Badge className={`text-[10px] uppercase font-bold py-0.5 px-2 ${priorityInfo.class}`}>
                        {priorityInfo.label}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] uppercase font-semibold ${catClass}`}>
                        {t.category.replace("_", " ")}
                      </Badge>
                      {t.escalation_reason && (
                        <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                          ⚠️ Escalated: {t.escalation_reason.replace("_", " ")}
                        </Badge>
                      )}
                      <span className="text-[11px] text-muted-foreground">
                        {format(new Date(t.created_at), "dd MMM yyyy, HH:mm")}
                      </span>
                    </div>

                    <h4 className="font-semibold text-sm truncate">{t.subject}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{t.description}</p>

                    {t.ai_summary && (
                      <div className="flex items-center gap-1.5 text-[11px] text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 px-2.5 py-1 rounded-md border border-indigo-200/40 dark:border-indigo-800/40 mt-1">
                        <Sparkles className="h-3 w-3 shrink-0" />
                        <span className="truncate">AI Context: {t.ai_summary}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                    <Select
                      value={t.status}
                      onValueChange={(val) => {
                        handleStatusChange(t.id, val);
                      }}
                    >
                      <SelectTrigger
                        className="h-8 text-xs w-28 capitalize"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent onClick={(e) => e.stopPropagation()}>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                      View <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ─── TICKET DETAILS & REPLY DIALOG ────────────────────────────────────── */}
      <Dialog open={!!selectedTicket} onOpenChange={(open) => !open && setSelectedTicket(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          {selectedTicket && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-mono text-sm font-bold text-primary">{selectedTicket.ticket_number}</span>
                  <Badge className={`text-[10px] uppercase font-bold ${PRIORITY_BADGES[selectedTicket.priority]?.class}`}>
                    {selectedTicket.priority}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] capitalize">
                    {selectedTicket.category.replace("_", " ")}
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] capitalize">
                    Status: {selectedTicket.status}
                  </Badge>
                </div>
                <DialogTitle className="text-lg">{selectedTicket.subject}</DialogTitle>
                <DialogDescription className="text-xs">
                  Created {format(new Date(selectedTicket.created_at), "dd MMM yyyy HH:mm")} • SLA: 4 hours
                </DialogDescription>
              </DialogHeader>

              {/* AI Context Card */}
              {selectedTicket.ai_summary && (
                <div className="bg-indigo-50/60 dark:bg-indigo-950/30 p-3 rounded-lg border border-indigo-200/50 dark:border-indigo-800/50 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-indigo-300">
                    <Sparkles className="h-3.5 w-3.5" /> AI Conversation Summary & Escalation Context
                  </div>
                  <p className="text-muted-foreground">{selectedTicket.ai_summary}</p>
                </div>
              )}

              {/* Messages Thread */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 py-2 border-y border-border/50 max-h-72">
                <div className="p-3 bg-secondary/40 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between items-center text-muted-foreground font-semibold">
                    <span>Customer Original Inquiry</span>
                    <span>{format(new Date(selectedTicket.created_at), "HH:mm")}</span>
                  </div>
                  <p className="text-foreground">{selectedTicket.description}</p>
                </div>

                {ticketMessages.map((m) => {
                  const isAgent = m.sender_role === "agent";
                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg text-xs space-y-1 max-w-[85%] ${
                        isAgent
                          ? "ml-auto bg-primary text-primary-foreground"
                          : "mr-auto bg-muted/80 text-foreground"
                      }`}
                    >
                      <div className="flex justify-between items-center font-semibold text-[10px] opacity-80 gap-3">
                        <span>{isAgent ? "Support Agent" : "Customer"}</span>
                        <span>{format(new Date(m.created_at), "HH:mm")}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{m.message}</p>
                    </div>
                  );
                })}
              </div>

              {/* Reply Box */}
              <div className="space-y-2 pt-2">
                <Textarea
                  placeholder="Type official human support response..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="text-xs resize-none h-20"
                />
                <div className="flex justify-between items-center gap-2">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs h-8"
                      onClick={() => handleStatusChange(selectedTicket.id, "resolved")}
                    >
                      <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" /> Mark Resolved
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    className="text-xs h-8 px-4"
                    disabled={!replyMessage.trim() || sendingReply}
                    onClick={handleSendReply}
                  >
                    <Send className="h-3.5 w-3.5 mr-1.5" />
                    {sendingReply ? "Sending..." : "Send Response"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SupportTicketDashboard;
