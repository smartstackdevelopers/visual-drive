import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity, Server, Database, ShieldCheck, AlertTriangle, RefreshCw,
  Coins, RotateCcw, CheckCircle2, Clock, Layers, TrendingUp, ThumbsUp,
  Cpu, Wrench, Smartphone, Globe, CreditCard
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  evaluateSystemCapacity,
  evaluateServiceFailover,
  evaluateMaintenanceStatus,
  analyzeCostOptimization,
  prioritizeFeedbackBacklog,
  HIGH_AVAILABILITY_SLAS,
  FeedbackItem,
  MonthlyCostBreakdown,
} from "@/lib/scaling-monitoring-service";

interface DeadLetterJob {
  id: string;
  jobType: string;
  retries: number;
  lastError: string;
  status: "failed" | "retrying" | "resolved";
  createdAt: string;
}

const SAMPLE_DLQ_JOBS: DeadLetterJob[] = [
  {
    id: "dlq-001",
    jobType: "send_lesson_reminder",
    retries: 5,
    lastError: "Transient timeout reaching pupil mobile gateway (HTTP 504).",
    status: "failed",
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: "dlq-002",
    jobType: "stripe_webhook_processing",
    retries: 4,
    lastError: "Stripe signature validation clock skew >300s during deployment restart.",
    status: "failed",
    createdAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
  },
];

const SAMPLE_FEEDBACK_ITEMS: FeedbackItem[] = [
  {
    id: "fb-1",
    title: "Multi-branch territory breakdown in BI reports",
    feedbackType: "feature_request",
    moscowPriority: "must_have",
    votes: 34,
    status: "under_review",
  },
  {
    id: "fb-2",
    title: "Apple Wallet pass for student appointments",
    feedbackType: "feature_request",
    moscowPriority: "should_have",
    votes: 28,
    status: "planned",
  },
  {
    id: "fb-3",
    title: "Dark mode contrast improvements on Quiz cards",
    feedbackType: "improvement_idea",
    moscowPriority: "could_have",
    votes: 19,
    status: "in_progress",
  },
  {
    id: "fb-4",
    title: "In-car telematics sensor integration for instructors",
    feedbackType: "feature_request",
    moscowPriority: "wont_have",
    votes: 7,
    status: "under_review",
  },
];

const SAMPLE_COSTS: MonthlyCostBreakdown = {
  databaseGbp: 140.0,
  computeEdgeGbp: 45.0,
  storageS3Gbp: 65.0,
  aiInferenceGbp: 85.0,
  notificationsGbp: 40.0,
  thirdPartyToolsGbp: 40.0,
};

export const SystemOperationsDashboard: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"overview" | "failover" | "dlq" | "maintenance" | "costs" | "roadmap">("overview");
  const [dlqJobs, setDlqJobs] = useState<DeadLetterJob[]>(SAMPLE_DLQ_JOBS);
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>(SAMPLE_FEEDBACK_ITEMS);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  // Operational metrics evaluation
  const capacityAnalysis = evaluateSystemCapacity({
    concurrentUsers: 480,
    apiRequestsPerSecond: 64,
    dbPoolActiveConnections: 18,
    dbPoolMaxConnections: 60,
    redisCacheHitRatio: 95.2,
    frontendBundleSizeKb: 236.4,
    p95LatencyMs: 145,
  });

  const maintenance = evaluateMaintenanceStatus(3, 0.5, 30);
  const costOptimization = analyzeCostOptimization(SAMPLE_COSTS);
  const prioritizedFeedback = prioritizeFeedbackBacklog(feedbackItems);

  // Failover state
  const aiFailover = evaluateServiceFailover("ai_central", true);
  const emailFailover = evaluateServiceFailover("transactional_email", true);
  const stripeFailover = evaluateServiceFailover("payment_gateway", true);

  const handleRetryDlq = (jobId: string) => {
    setRetryingId(jobId);
    setTimeout(() => {
      setDlqJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status: "resolved" } : j))
      );
      setRetryingId(null);
      toast({
        title: "Dead-Letter Job Dispatched! 🚀",
        description: `Job ${jobId} successfully re-executed with exponential backoff.`,
      });
    }, 700);
  };

  const handleUpvote = (id: string) => {
    setFeedbackItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, votes: item.votes + 1 } : item))
    );
    toast({ title: "Feedback upvoted! 👍" });
  };

  return (
    <div className="space-y-6">
      {/* Top Operations Header */}
      <Card className="border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent overflow-hidden shadow-sm">
        <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Platform Operations & Scaling Control</h3>
                <Badge variant="outline" className="border-green-600/30 text-green-600 text-[10px]">
                  99.98% 30-Day Uptime
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                AWS London (eu-west-2) cluster • PostgREST Pooler • Cloudflare Edge • Redis Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              SLA: {HIGH_AVAILABILITY_SLAS.targetUptimePct}%
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              RTO: &lt;{HIGH_AVAILABILITY_SLAS.rtoMinutes}m
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              RPO: &lt;{HIGH_AVAILABILITY_SLAS.rpoMinutes}m
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid grid-cols-6 w-full max-w-3xl">
          <TabsTrigger value="overview" className="text-xs">
            Overview
          </TabsTrigger>
          <TabsTrigger value="failover" className="text-xs">
            Failover
          </TabsTrigger>
          <TabsTrigger value="dlq" className="text-xs">
            DLQ ({dlqJobs.filter((j) => j.status === "failed").length})
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="text-xs">
            Maintenance
          </TabsTrigger>
          <TabsTrigger value="costs" className="text-xs">
            Cost Saver
          </TabsTrigger>
          <TabsTrigger value="roadmap" className="text-xs">
            Backlog
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: OVERVIEW & CAPACITY */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-border/60">
              <CardContent className="p-4">
                <span className="text-[11px] text-muted-foreground uppercase font-medium">DB Connection Pool</span>
                <div className="text-2xl font-bold mt-1 text-foreground">
                  18 / 60 <span className="text-xs font-normal text-muted-foreground">(30% Saturation)</span>
                </div>
                <Progress value={30} className="h-1.5 mt-2" />
                <span className="text-[10px] text-emerald-600 block mt-1">✓ Healthy Headroom</span>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="p-4">
                <span className="text-[11px] text-muted-foreground uppercase font-medium">API Latency (P95)</span>
                <div className="text-2xl font-bold mt-1 text-foreground">
                  145 ms <span className="text-xs font-normal text-muted-foreground">(P50: 42ms)</span>
                </div>
                <Progress value={29} className="h-1.5 mt-2" />
                <span className="text-[10px] text-emerald-600 block mt-1">✓ Sub-200ms Target</span>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="p-4">
                <span className="text-[11px] text-muted-foreground uppercase font-medium">Redis Cache Hit Ratio</span>
                <div className="text-2xl font-bold mt-1 text-foreground">
                  95.2% <span className="text-xs font-normal text-muted-foreground">Hit Rate</span>
                </div>
                <Progress value={95.2} className="h-1.5 mt-2" />
                <span className="text-[10px] text-emerald-600 block mt-1">✓ Optimal Caching</span>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="p-4">
                <span className="text-[11px] text-muted-foreground uppercase font-medium">Frontend Entry Bundle</span>
                <div className="text-2xl font-bold mt-1 text-foreground">
                  236 kB <span className="text-xs font-normal text-muted-foreground">gzipped</span>
                </div>
                <Progress value={67} className="h-1.5 mt-2" />
                <span className="text-[10px] text-emerald-600 block mt-1">✓ Below 350 kB Budget</span>
              </CardContent>
            </Card>
          </div>

          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center justify-between">
                <span>Capacity Bottleneck Analysis & Recommendations</span>
                <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-500/30">
                  {capacityAnalysis.isHealthy ? "Operating Normally" : "Bottleneck Warning"}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <ul className="space-y-1.5 list-disc list-inside text-muted-foreground">
                {capacityAnalysis.recommendations.map((rec, i) => (
                  <li key={i} className="text-foreground">{rec}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: SERVICE FAILOVER MATRIX */}
        <TabsContent value="failover" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold">Third-Party Service Redundancy & Failover Matrix</CardTitle>
              <CardDescription className="text-xs">
                Zero single-point-of-failure routing across AI intelligence, payments, and transactional communications.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[aiFailover, emailFailover, stripeFailover].map((fo, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-border/60 bg-card/60 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground capitalize">
                        {fo.service.replace("_", " ")}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 border-emerald-500/30">
                        {fo.status}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted-foreground block">
                      Active Provider: <strong className="text-primary">{fo.activeProvider}</strong>
                    </span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {fo.fallbackAvailable ? "Automatic Fallback Ready" : "Manual Recovery"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: DEAD-LETTER QUEUE (DLQ) */}
        <TabsContent value="dlq" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center justify-between">
                <span>Background Job Dead-Letter Queue (DLQ)</span>
                <Badge variant="outline" className="text-xs font-mono">
                  {dlqJobs.filter((j) => j.status === "failed").length} Unresolved
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Failed asynchronous background jobs with exponential backoff retry controls.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {dlqJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-3.5 rounded-xl border border-border/60 bg-muted/20 space-y-2 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-foreground font-mono">{job.jobType}</span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] uppercase font-mono ${
                        job.status === "resolved"
                          ? "bg-green-600/10 text-green-600 border-green-600/30"
                          : "bg-destructive/10 text-destructive border-destructive/30"
                      }`}
                    >
                      {job.status} (Retry #{job.retries})
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{job.lastError}</p>
                  <div className="flex justify-between items-center pt-1 border-t border-border/40">
                    <span className="text-[10px] text-muted-foreground">
                      Failed at: {new Date(job.createdAt).toLocaleTimeString()}
                    </span>
                    {job.status !== "resolved" && (
                      <Button
                        size="sm"
                        onClick={() => handleRetryDlq(job.id)}
                        disabled={retryingId === job.id}
                        className="text-xs h-7 bg-primary"
                      >
                        <RefreshCw className={`h-3 w-3 mr-1 ${retryingId === job.id ? "animate-spin" : ""}`} />
                        Retry Job Now
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: MAINTENANCE & AUDIT CHECKLIST */}
        <TabsContent value="maintenance" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold">Standard Maintenance & Audit Checklist</CardTitle>
              <CardDescription className="text-xs">
                Regular database optimization, backup integrity verification, and UK GDPR log retention compliance.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl border border-border/60 bg-card/60">
                  <span className="text-muted-foreground block text-[11px]">PostgreSQL Table Vacuum</span>
                  <span className="font-bold text-foreground">VACUUM ANALYZE (3d ago)</span>
                  <span className="text-[10px] text-emerald-600 block mt-1">✓ Statistics Current</span>
                </div>
                <div className="p-3 rounded-xl border border-border/60 bg-card/60">
                  <span className="text-muted-foreground block text-[11px]">S3 WAL Backup Verification</span>
                  <span className="font-bold text-foreground">Continuous Archiving</span>
                  <span className="text-[10px] text-emerald-600 block mt-1">✓ RPO &lt;5 min Verified</span>
                </div>
                <div className="p-3 rounded-xl border border-border/60 bg-card/60">
                  <span className="text-muted-foreground block text-[11px]">Log Retention Mandate</span>
                  <span className="font-bold text-foreground">30-Day Purge Window</span>
                  <span className="text-[10px] text-emerald-600 block mt-1">✓ UK GDPR Compliant</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-secondary/30 text-muted-foreground">
                <span className="font-semibold text-foreground block mb-1">Maintenance Recommendations:</span>
                <ul className="list-disc list-inside space-y-0.5">
                  {maintenance.recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 5: COST OPTIMISATION */}
        <TabsContent value="costs" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center justify-between">
                <span>Infrastructure Cost Optimisation Analysis</span>
                <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-xs">
                  Save £{costOptimization.monthlySavingsGbp}/month ({costOptimization.savingsPercentage}%)
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Cost reduction opportunities across AWS, Supabase, and LLM token usage without compromising reliability.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-border/50 bg-card/60">
                  <span className="text-[11px] text-muted-foreground uppercase block">Current Monthly Spend</span>
                  <span className="text-2xl font-black text-foreground">
                    £{costOptimization.currentTotalMonthlyGbp.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-muted-foreground block mt-1">On-demand billing baseline</span>
                </div>
                <div className="p-3.5 rounded-xl border border-border/50 bg-emerald-500/5 border-emerald-500/20">
                  <span className="text-[11px] text-muted-foreground uppercase block">Optimized Monthly Spend</span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    £{costOptimization.optimizedTotalMonthlyGbp.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-emerald-600 block mt-1">
                    Annualized Savings: £{(costOptimization.monthlySavingsGbp * 12).toFixed(2)}/yr
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase text-muted-foreground">Concrete Optimization Measures:</span>
                {costOptimization.breakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-border/50 bg-secondary/20 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold text-foreground">{item.category}</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{item.action}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-muted-foreground line-through mr-1">£{item.currentGbp}</span>
                      <span className="font-bold text-emerald-600">£{item.optimizedGbp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 6: PRODUCT IMPROVEMENT & ROADMAP */}
        <TabsContent value="roadmap" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center justify-between">
                <span>Continuous Product Improvement (MoSCoW Backlog)</span>
                <Badge variant="outline" className="text-xs">
                  {feedbackItems.length} Tracked Proposals
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Prioritised development backlog compiled from instructor, learner, and school administrator feedback.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {feedbackItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-border/60 bg-card/60 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">{item.title}</span>
                      <Badge
                        variant="outline"
                        className={`text-[9px] uppercase font-mono ${
                          item.moscowPriority === "must_have"
                            ? "bg-primary/10 text-primary border-primary/30"
                            : item.moscowPriority === "should_have"
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.moscowPriority.replace("_", " ")}
                      </Badge>
                      <Badge variant="outline" className="text-[9px] capitalize">
                        {item.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted-foreground capitalize block">
                      Type: {item.feedbackType.replace("_", " ")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-7 gap-1"
                      onClick={() => handleUpvote(item.id)}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      {item.votes}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Future Expansion Proposals Card */}
          <Card className="border-border/60 bg-gradient-to-r from-primary/5 via-card to-background">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Future Expansion Roadmap Proposals (Advisory / Strategic)
              </CardTitle>
              <CardDescription className="text-xs">
                Candidate growth initiatives proposed for post-launch commercial scaling.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-border/50 bg-background space-y-1">
                <Smartphone className="h-4 w-4 text-primary mb-1" />
                <span className="font-bold text-foreground block">Native Mobile Apps</span>
                <p className="text-[11px] text-muted-foreground">React Native / Expo pupil and instructor mobile companions with offline GPS routes.</p>
              </div>

              <div className="p-3 rounded-lg border border-border/50 bg-background space-y-1">
                <CreditCard className="h-4 w-4 text-primary mb-1" />
                <span className="font-bold text-foreground block">Alternative Payments</span>
                <p className="text-[11px] text-muted-foreground">Klarna Buy-Now-Pay-Later and direct BACS Direct Debit for intensive driving packages.</p>
              </div>

              <div className="p-3 rounded-lg border border-border/50 bg-background space-y-1">
                <Cpu className="h-4 w-4 text-primary mb-1" />
                <span className="font-bold text-foreground block">Telematics Integration</span>
                <p className="text-[11px] text-muted-foreground">OBD-II dashcam sensor telematics tracking harsh braking, speed adherence, and smooth steering.</p>
              </div>

              <div className="p-3 rounded-lg border border-border/50 bg-background space-y-1">
                <Globe className="h-4 w-4 text-primary mb-1" />
                <span className="font-bold text-foreground block">Territory Expansion</span>
                <p className="text-[11px] text-muted-foreground">Expansion to Northern Ireland DVA syllabus, Republic of Ireland (RSA), and Australia.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SystemOperationsDashboard;
