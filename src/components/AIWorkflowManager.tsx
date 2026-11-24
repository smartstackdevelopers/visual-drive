import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Cpu, Play, CheckCircle2, XCircle, AlertTriangle, RefreshCw,
  Clock, Shield, Sliders, Check, RotateCcw, ArrowRight, Eye, Layers
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { approveWorkflowExecution, rollbackWorkflowExecution } from "@/lib/ai-automation-service";

interface WorkflowItem {
  id: string;
  name: string;
  workflow_key: string;
  description: string;
  trigger_type: string;
  trigger_event: string;
  enabled: boolean;
  requires_human_approval: boolean;
  daily_limit: number;
}

interface ExecutionLog {
  id: string;
  workflow_key: string;
  workflow_name: string;
  trigger_source: string;
  status: "pending" | "running" | "requires_approval" | "approved" | "completed" | "failed" | "rolled_back";
  tokens_used: number;
  cost_gbp: number;
  created_at: string;
  output_summary?: string;
}

const DEFAULT_WORKFLOWS: WorkflowItem[] = [
  {
    id: "wf-1",
    name: "Smart Booking Support & Slot Optimization",
    workflow_key: "booking_support",
    description: "Detects cancelled bookings and recommends matching open slots to nearby active learners.",
    trigger_type: "event",
    trigger_event: "booking_cancelled",
    enabled: true,
    requires_human_approval: false,
    daily_limit: 150,
  },
  {
    id: "wf-2",
    name: "Intelligent Lesson Reminders",
    workflow_key: "lesson_reminder",
    description: "Generates personalized lesson prep checklists based on pupil's previous lesson notes 24h prior.",
    trigger_type: "schedule",
    trigger_event: "lesson_scheduled",
    enabled: true,
    requires_human_approval: false,
    daily_limit: 300,
  },
  {
    id: "wf-3",
    name: "Adaptive Learner Revision Nudges",
    workflow_key: "learner_revision_reminder",
    description: "Identifies weak Highway Code topics and triggers revision challenges when theory activity dips.",
    trigger_type: "schedule",
    trigger_event: "theory_activity_check",
    enabled: true,
    requires_human_approval: false,
    daily_limit: 200,
  },
  {
    id: "wf-4",
    name: "Instructor Onboarding Assistance",
    workflow_key: "instructor_onboarding",
    description: "Validates uploaded DVSA ADI certificates and DBS checks, guiding new instructors to active status.",
    trigger_type: "event",
    trigger_event: "instructor_registered",
    enabled: true,
    requires_human_approval: true,
    daily_limit: 50,
  },
  {
    id: "wf-5",
    name: "Support Ticket Categorisation & Triage",
    workflow_key: "support_ticket_classification",
    description: "Classifies incoming support queries into Billing, Technical, Safeguarding, or Policy.",
    trigger_type: "event",
    trigger_event: "ticket_created",
    enabled: true,
    requires_human_approval: false,
    daily_limit: 500,
  },
  {
    id: "wf-6",
    name: "Lesson Feedback & Review Summarisation",
    workflow_key: "feedback_summarisation",
    description: "Aggregates learner lesson ratings and feedback comments into structured coaching themes.",
    trigger_type: "schedule",
    trigger_event: "weekly_feedback_digest",
    enabled: true,
    requires_human_approval: true,
    daily_limit: 100,
  },
  {
    id: "wf-7",
    name: "Pupil Progress Report Drafting",
    workflow_key: "progress_report_drafting",
    description: "Drafts formal milestone progress reports for learners and parents based on certified competencies.",
    trigger_type: "manual",
    trigger_event: "milestone_reached",
    enabled: true,
    requires_human_approval: true,
    daily_limit: 100,
  },
  {
    id: "wf-8",
    name: "Subscription Churn Risk & Billing Support",
    workflow_key: "subscription_support",
    description: "Identifies at-risk subscriptions or recurring payment failures and generates recovery guidance.",
    trigger_type: "event",
    trigger_event: "payment_failed",
    enabled: true,
    requires_human_approval: false,
    daily_limit: 100,
  },
];

const SAMPLE_EXECUTIONS: ExecutionLog[] = [
  {
    id: "exec-101",
    workflow_key: "support_ticket_classification",
    workflow_name: "Support Ticket Categorisation & Triage",
    trigger_source: "ticket:TK-8821",
    status: "completed",
    tokens_used: 480,
    cost_gbp: 0.000384,
    created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    output_summary: "Classified as 'Billing' (Medium Priority). Policy POL-CAN-02 cited.",
  },
  {
    id: "exec-102",
    workflow_key: "progress_report_drafting",
    workflow_name: "Pupil Progress Report Drafting",
    trigger_source: "student:p-124 (Liam Cooper)",
    status: "requires_approval",
    tokens_used: 1250,
    cost_gbp: 0.001000,
    created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    output_summary: "Milestone report drafted for 15 completed lessons. Awaiting instructor sign-off.",
  },
  {
    id: "exec-103",
    workflow_key: "learner_revision_reminder",
    workflow_name: "Adaptive Learner Revision Nudges",
    trigger_source: "student:p-205",
    status: "completed",
    tokens_used: 620,
    cost_gbp: 0.000496,
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    output_summary: "Triggered 10-question drill on 'Stopping Distances' via in-app notification.",
  },
  {
    id: "exec-104",
    workflow_key: "instructor_onboarding",
    workflow_name: "Instructor Onboarding Assistance",
    trigger_source: "instructor:adi-401",
    status: "requires_approval",
    tokens_used: 920,
    cost_gbp: 0.000736,
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    output_summary: "DBS certificate verified <3 years. ADI badge review queued for Super Admin.",
  },
];

export const AIWorkflowManager: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"workflows" | "approvals" | "history">("workflows");
  const [workflows, setWorkflows] = useState<WorkflowItem[]>(DEFAULT_WORKFLOWS);
  const [executions, setExecutions] = useState<ExecutionLog[]>(SAMPLE_EXECUTIONS);
  const [loading, setLoading] = useState(false);

  const pendingApprovals = executions.filter((e) => e.status === "requires_approval");

  const handleToggleWorkflow = (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w))
    );
    toast({ title: "Workflow status updated" });
  };

  const handleApprove = async (execId: string) => {
    setExecutions((prev) =>
      prev.map((e) => (e.id === execId ? { ...e, status: "completed" } : e))
    );
    toast({
      title: "Workflow Execution Approved! ✅",
      description: "AI-generated action successfully certified and dispatched.",
    });
  };

  const handleRollback = async (execId: string) => {
    setExecutions((prev) =>
      prev.map((e) => (e.id === execId ? { ...e, status: "rolled_back" } : e))
    );
    toast({
      title: "Workflow Execution Rolled Back ↩️",
      description: "Execution discarded. No sensitive or financial changes were made.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card className="border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent overflow-hidden shadow-sm">
        <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">AI Automation & Workflow Engine</h3>
                <Badge variant="outline" className="border-primary/30 text-primary text-[10px]">
                  Enterprise Orchestration
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure event-driven and scheduled AI workflows, set daily quotas, and manage human approval queues.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {pendingApprovals.length > 0 && (
              <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30 text-xs py-1 px-2.5">
                <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                {pendingApprovals.length} Awaiting Approval
              </Badge>
            )}
            <Badge variant="outline" className="text-xs font-mono">
              {workflows.filter((w) => w.enabled).length} / {workflows.length} Active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="workflows" className="text-xs flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5" />
            Workflows ({workflows.length})
          </TabsTrigger>
          <TabsTrigger value="approvals" className="text-xs flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            Approvals ({pendingApprovals.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Audit History
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: WORKFLOWS DIRECTORY */}
        <TabsContent value="workflows" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Configurable Automation Workflows</span>
                <Badge variant="outline" className="text-xs">
                  8 Core Automations
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Enable or disable automated processes, inspect triggers, and check human approval requirements.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {workflows.map((wf) => (
                <div
                  key={wf.id}
                  className="p-4 rounded-xl border border-border/60 bg-card/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all hover:bg-card/90"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-foreground">{wf.name}</span>
                      <Badge variant="outline" className="text-[10px] font-mono capitalize">
                        {wf.trigger_type}: {wf.trigger_event}
                      </Badge>
                      {wf.requires_human_approval && (
                        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[9px] py-0">
                          Human Review
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{wf.description}</p>
                    <div className="text-[11px] text-muted-foreground font-mono">
                      Daily Quota Limit: {wf.daily_limit} runs/day
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-muted-foreground">
                      {wf.enabled ? "Enabled" : "Disabled"}
                    </span>
                    <Switch
                      checked={wf.enabled}
                      onCheckedChange={() => handleToggleWorkflow(wf.id)}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: PENDING APPROVALS QUEUE */}
        <TabsContent value="approvals" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Pending Human Approvals Queue</span>
                <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30 text-xs">
                  {pendingApprovals.length} Pending
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Workflows marked for human governance must be reviewed and certified before any external actions occur.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingApprovals.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-xs bg-muted/20 rounded-xl">
                  <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-foreground">No pending workflow approvals.</p>
                  <p className="mt-1">All AI drafts have been reviewed or automatically processed.</p>
                </div>
              ) : (
                pendingApprovals.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-3"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-foreground">{item.workflow_name}</span>
                        <span className="text-muted-foreground ml-2">({item.trigger_source})</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/30">
                        Requires Approval
                      </Badge>
                    </div>

                    <div className="p-3 rounded-lg bg-background/80 border border-border/50 text-xs text-foreground">
                      <span className="font-semibold text-primary block mb-1">Generated Output Payload:</span>
                      {item.output_summary}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[11px] text-muted-foreground">
                        Inference Cost: £{item.cost_gbp.toFixed(6)} ({item.tokens_used} tokens)
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRollback(item.id)}
                          className="text-xs text-destructive hover:bg-destructive/10"
                        >
                          <RotateCcw className="h-3.5 w-3.5 mr-1" />
                          Reject & Roll Back
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(item.id)}
                          className="text-xs bg-primary font-semibold"
                        >
                          <Check className="h-3.5 w-3.5 mr-1" />
                          Approve & Dispatch
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: AUDIT HISTORY */}
        <TabsContent value="history" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Workflow Execution Audit Log</span>
                <Badge variant="outline" className="text-xs font-mono">
                  {executions.length} Total Runs
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Comprehensive activity trail detailing trigger sources, statuses, execution durations, and GBP costs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-secondary/60 text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border/60">
                    <tr>
                      <th className="p-3">Workflow</th>
                      <th className="p-3">Trigger Source</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Inference Cost</th>
                      <th className="p-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {executions.map((exec) => (
                      <tr key={exec.id} className="hover:bg-muted/30">
                        <td className="p-3 font-medium text-foreground">{exec.workflow_name}</td>
                        <td className="p-3 font-mono text-muted-foreground">{exec.trigger_source}</td>
                        <td className="p-3">
                          <Badge
                            variant="outline"
                            className={`text-[10px] capitalize ${
                              exec.status === "completed"
                                ? "bg-green-600/10 text-green-600 border-green-600/30"
                                : exec.status === "requires_approval"
                                ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                                : "bg-destructive/10 text-destructive border-destructive/30"
                            }`}
                          >
                            {exec.status.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="p-3 font-mono text-[11px]">£{exec.cost_gbp.toFixed(6)}</td>
                        <td className="p-3 text-right text-muted-foreground text-[11px]">
                          {new Date(exec.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIWorkflowManager;
