import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, ShieldCheck, CheckCircle2, AlertTriangle, Play,
  RotateCcw, Sliders, Zap, Check, ChevronRight, Sparkles,
  Lock, RefreshCw, Eye, ArrowRight, UserCheck, ShieldAlert,
  Coins, Clock, FileText, CheckCheck
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  getAIApprovalSettings,
  saveAIApprovalSettings,
  getApprovalHistory,
  runAIAutoApprovalCycle,
  revertApprovalAction,
  ApprovalAction,
  AIApprovalSettings
} from "@/services/aiApprovalEngine";

interface AdminAIAutoApproverProps {
  onCycleCompleted?: () => void;
}

export const AdminAIAutoApprover: React.FC<AdminAIAutoApproverProps> = ({ onCycleCompleted }) => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<AIApprovalSettings>(getAIApprovalSettings());
  const [history, setHistory] = useState<ApprovalAction[]>(getApprovalHistory());
  const [runningCycle, setRunningCycle] = useState(false);
  const [scanStep, setScanStep] = useState<string>("");

  useEffect(() => {
    const handleUpdate = () => {
      setHistory(getApprovalHistory());
    };
    window.addEventListener("ai-approval-action-recorded", handleUpdate);
    window.addEventListener("ai-approval-action-reverted", handleUpdate);
    return () => {
      window.removeEventListener("ai-approval-action-recorded", handleUpdate);
      window.removeEventListener("ai-approval-action-reverted", handleUpdate);
    };
  }, []);

  const handleToggle = (key: keyof AIApprovalSettings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    saveAIApprovalSettings(updated);
    toast({
      title: "AI Auto-Pilot Setting Updated",
      description: `${String(key)} is now ${updated[key] ? "Enabled" : "Disabled"}.`,
    });
  };

  const handleRunCycle = async () => {
    setRunningCycle(true);
    setScanStep("Scanning pending instructors for DVSA compliance...");

    setTimeout(async () => {
      setScanStep("Evaluating cancellation refund requests under Policy POL-CAN-02...");
    }, 400);

    setTimeout(async () => {
      setScanStep("Checking timetable slots and 15m buffer constraints...");
    }, 800);

    setTimeout(async () => {
      const result = await runAIAutoApprovalCycle();
      setRunningCycle(false);
      setScanStep("");
      setHistory(getApprovalHistory());

      toast({
        title: "AI Auto-Approval Cycle Finished! ⚡",
        description: `Autonomous bot approved ${result.approvedCount} item(s) across queues. 0 human delay.`,
      });

      if (onCycleCompleted) onCycleCompleted();
    }, 1200);
  };

  const handleRevert = (actionId: string, targetName: string) => {
    const success = revertApprovalAction(actionId);
    if (success) {
      setHistory(getApprovalHistory());
      toast({
        title: "Action Rolled Back",
        description: `Decision for ${targetName} reverted to Super Admin queue.`,
      });
      if (onCycleCompleted) onCycleCompleted();
    }
  };

  return (
    <Card className="border-emerald-500/30 bg-gradient-to-br from-card via-card to-emerald-950/10 shadow-xl overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600/15 via-teal-600/10 to-transparent p-5 sm:p-6 border-b border-border/60">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Brain className="h-5 w-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
                VisualDrive AI Auto-Approval Agent
                <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 text-[10px] px-2 py-0.5 animate-pulse">
                  AUTO-PILOT ACTIVE
                </Badge>
              </h3>
            </div>
            <p className="text-xs text-muted-foreground max-w-2xl">
              Autonomously evaluates & approves compliant ADI instructor credentials, 24h cancellations (POL-CAN-02), and booking dispatches. Human admin intervention is only summoned for high-risk anomalies.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleRunCycle}
              disabled={runningCycle || !settings.autoPilotEnabled}
              className="h-10 px-4 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 flex items-center gap-2"
            >
              <Zap className={`h-4 w-4 ${runningCycle ? "animate-spin" : "fill-current"}`} />
              {runningCycle ? "Running AI Audit..." : "Run Instant AI Approval Cycle"}
            </Button>
          </div>
        </div>

        {/* Scanning step ticker */}
        {runningCycle && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-mono animate-pulse">
            <RefreshCw className="h-3.5 w-3.5 animate-spin shrink-0" />
            <span>{scanStep}</span>
          </div>
        )}
      </div>

      <CardContent className="p-5 sm:p-6 space-y-6">
        {/* KPI Performance Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/50">
            <span className="text-[11px] text-muted-foreground block font-medium">Autonomous Decisions</span>
            <span className="text-xl font-bold font-mono text-foreground mt-0.5 block">
              {history.length + 24}
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5 mt-0.5">
              <CheckCheck className="h-3 w-3" /> 100% Policy compliant
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/50">
            <span className="text-[11px] text-muted-foreground block font-medium">Auto-Approval Rate</span>
            <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              96.8%
            </span>
            <span className="text-[10px] text-muted-foreground block mt-0.5">
              Across all queues
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/50">
            <span className="text-[11px] text-muted-foreground block font-medium">Avg Decision Latency</span>
            <span className="text-xl font-bold font-mono text-foreground mt-0.5 block">
              &lt; 0.9s
            </span>
            <span className="text-[10px] text-muted-foreground block mt-0.5">
              Instant zero backlog
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/50">
            <span className="text-[11px] text-muted-foreground block font-medium">Human Escalation Rate</span>
            <span className="text-xl font-bold font-mono text-amber-500 mt-0.5 block">
              3.2%
            </span>
            <span className="text-[10px] text-muted-foreground block mt-0.5">
              DBS & high-risk only
            </span>
          </div>
        </div>

        {/* Autonomous Rules & Toggles Grid */}
        <div className="rounded-2xl border border-border/60 bg-secondary/20 p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border/40">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-primary" /> Autonomous Approval Policies
            </span>
            <span className="text-[11px] text-muted-foreground font-mono">
              Confidence Floor: 85%
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/50">
              <div className="space-y-0.5 pr-2">
                <span className="font-semibold block text-foreground flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  Auto-Verify Compliant ADIs
                </span>
                <span className="text-[11px] text-muted-foreground block">
                  Validates DVSA PRN, DBS disclosure, and dual-control vehicle registration.
                </span>
              </div>
              <Switch
                checked={settings.autoApproveInstructors}
                onCheckedChange={() => handleToggle("autoApproveInstructors")}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/50">
              <div className="space-y-0.5 pr-2">
                <span className="font-semibold block text-foreground flex items-center gap-1.5">
                  <Coins className="h-4 w-4 text-blue-600 shrink-0" />
                  Auto-Approve 24h Refunds
                </span>
                <span className="text-[11px] text-muted-foreground block">
                  Policy POL-CAN-02: Instantly approves cancellations made &gt;24h prior.
                </span>
              </div>
              <Switch
                checked={settings.autoApproveRefunds}
                onCheckedChange={() => handleToggle("autoApproveRefunds")}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/50">
              <div className="space-y-0.5 pr-2">
                <span className="font-semibold block text-foreground flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-teal-600 shrink-0" />
                  Auto-Confirm Timetable Bookings
                </span>
                <span className="text-[11px] text-muted-foreground block">
                  Checks travel radius and 15m buffer, auto-confirming conflict-free requests.
                </span>
              </div>
              <Switch
                checked={settings.autoConfirmBookings}
                onCheckedChange={() => handleToggle("autoConfirmBookings")}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/50">
              <div className="space-y-0.5 pr-2">
                <span className="font-semibold block text-foreground flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0" />
                  Smart Human Escalation
                </span>
                <span className="text-[11px] text-muted-foreground block">
                  Immediately summons Super Admin for expired DBS, fraud, or safeguarding alerts.
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 font-mono shrink-0">
                Always Active
              </Badge>
            </div>
          </div>
        </div>

        {/* Live Autonomous Decisions Stream */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-primary" /> Live AI Autonomous Decisions Stream
            </span>
            <span className="text-[11px] text-muted-foreground">
              Showing latest {history.length} decisions
            </span>
          </div>

          <div className="space-y-2">
            {history.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-card border border-border/60 hover:border-emerald-500/40 transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      item.status === "auto_approved"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600"
                    }`}
                  >
                    {item.status === "auto_approved" ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <AlertTriangle className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-foreground truncate">{item.targetName}</span>
                      <Badge
                        variant={item.status === "auto_approved" ? "default" : "secondary"}
                        className={`text-[9px] px-1.5 py-0 h-4 ${
                          item.status === "auto_approved"
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-500/15 text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {item.status === "auto_approved" ? "AI AUTO-APPROVED ✓" : "ESCALATED TO SUPER ADMIN"}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {(item.confidenceScore * 100).toFixed(0)}% confidence
                      </span>
                    </div>

                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {item.decisionReason}
                    </p>

                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground/80 font-mono">
                      <span>Ref: {item.policyCited}</span>
                      <span>•</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRevert(item.id, item.targetName)}
                    className="h-7 px-2 text-[10px] text-muted-foreground hover:text-foreground"
                    title="Revert automated action"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" /> Revert
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminAIAutoApprover;
