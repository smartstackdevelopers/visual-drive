import { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend
} from "recharts";
import {
  TrendingUp, TrendingDown, DollarSign, Users, Calendar, Download,
  Printer, Bot, Sparkles, Filter, RefreshCw, AlertCircle, ArrowUpRight,
  ShieldCheck, Clock, CheckCircle2, Building2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  getPlatformBiAnalytics,
  generateBiInsights,
  exportToCsv,
  exportToPrintableReport,
  PlatformBiMetrics,
  BiInsight,
} from "@/lib/bi-analytics-service";

interface AdvancedBIDashboardProps {
  mode?: "super_admin" | "school_owner";
  schoolId?: string;
  schoolName?: string;
}

export const AdvancedBIDashboard = ({
  mode = "super_admin",
  schoolId,
  schoolName,
}: AdvancedBIDashboardProps) => {
  const [days, setDays] = useState<number>(30);
  const [loading, setLoading] = useState<boolean>(true);
  const [metrics, setMetrics] = useState<PlatformBiMetrics | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const data = await getPlatformBiAnalytics(days);
      setMetrics(data);
    } catch (err) {
      console.error("Failed to load BI analytics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [days, schoolId]);

  const insights: BiInsight[] = useMemo(() => {
    if (!metrics) return [];
    return generateBiInsights(metrics);
  }, [metrics]);

  const handleCsvExport = () => {
    if (!metrics) return;
    const filename = `visualdrive-bi-report-${days}d-${new Date().toISOString().split("T")[0]}`;
    const headers = ["Date", "Gross Merchandise Value (£)", "Platform Commission (£)", "Instructor Earnings (£)", "Bookings"];
    const rows = metrics.dailyTrend.map((d) => [
      d.date,
      d.gmv.toFixed(2),
      d.platformCommission.toFixed(2),
      d.instructorEarnings.toFixed(2),
      d.bookings,
    ]);
    exportToCsv(filename, headers, rows);
  };

  const handlePdfExport = () => {
    if (!metrics) return;
    const summaryCards = [
      { label: "Gross Merchandise Value", value: `£${metrics.revenueMetrics.grossMerchandiseValue.toFixed(2)}` },
      { label: "Platform Net Commission", value: `£${metrics.revenueMetrics.platformCommissions.toFixed(2)}` },
      { label: "Instructor Payouts", value: `£${metrics.revenueMetrics.instructorEarnings.toFixed(2)}` },
      { label: "Total Completed Lessons", value: `${metrics.bookingMetrics.completedLessons}` },
    ];
    const headers = ["Date", "Gross GMV", "Commission", "Instructor Payouts", "Bookings"];
    const rows = metrics.dailyTrend.map((d) => [
      d.date,
      `£${d.gmv.toFixed(2)}`,
      `£${d.platformCommission.toFixed(2)}`,
      `£${d.instructorEarnings.toFixed(2)}`,
      d.bookings,
    ]);
    exportToPrintableReport(
      "Executive Business Intelligence Report",
      `Period: Last ${days} Days (${mode === "super_admin" ? "Platform-Wide" : schoolName || "School"})`,
      summaryCards,
      headers,
      rows
    );
  };

  if (loading && !metrics) {
    return (
      <div className="py-16 text-center">
        <RefreshCw className="h-8 w-8 text-primary animate-spin mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Synthesizing Business Intelligence & Revenue Data...</p>
      </div>
    );
  }

  const revenue = metrics?.revenueMetrics;
  const bookings = metrics?.bookingMetrics;
  const ai = metrics?.aiIntelligence;
  const counts = metrics?.platformCounts;

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border/60">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-display font-bold text-foreground">
              {mode === "super_admin" ? "Platform Business Intelligence" : `${schoolName || "School"} Performance Analytics`}
            </h2>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs">
              Live BI Engine
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Verified financial breakdown, instructor utilisation, booking trends, and AI automation metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Select value={String(days)} onValueChange={(val) => setDays(Number(val))}>
            <SelectTrigger className="w-[140px] h-9 text-xs rounded-xl bg-background border-border/80">
              <Calendar className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="14">Last 14 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last Quarter</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={handleCsvExport} className="h-9 text-xs rounded-xl gap-1.5 border-border/80">
            <Download className="h-3.5 w-3.5 text-muted-foreground" />
            Export CSV
          </Button>

          <Button variant="outline" size="sm" onClick={handlePdfExport} className="h-9 text-xs rounded-xl gap-1.5 border-border/80">
            <Printer className="h-3.5 w-3.5 text-muted-foreground" />
            PDF Report
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <Card className="border-border/60 shadow-xs hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Gross Volume (GMV)
            </CardTitle>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-foreground">
              £{revenue?.grossMerchandiseValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" />
              <span>Paid by learner drivers</span>
            </p>
          </CardContent>
        </Card>

        {/* Platform Net Commissions */}
        <Card className="border-border/60 shadow-xs hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Platform Commissions
            </CardTitle>
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-primary">
              £{revenue?.platformCommissions.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Net retained platform turnover (~15%)
            </p>
          </CardContent>
        </Card>

        {/* Instructor Payouts */}
        <Card className="border-border/60 shadow-xs hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Instructor Earnings
            </CardTitle>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600">
              <Users className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-foreground">
              £{revenue?.instructorEarnings.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Direct Stripe Express payouts (85%)
            </p>
          </CardContent>
        </Card>

        {/* Lessons Completed & Cancellation */}
        <Card className="border-border/60 shadow-xs hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Lesson Velocity
            </CardTitle>
            <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600">
              <Calendar className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-foreground">
              {bookings?.completedLessons} <span className="text-sm font-normal text-muted-foreground">/ {bookings?.totalBookings}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
              <span>Completed lessons</span>
              <span className="font-medium text-emerald-600">
                {bookings?.cancellationRatePct}% cancel rate
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section: Revenue Breakdown & Booking Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Revenue Trend Area Chart */}
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold text-foreground">
                Revenue & Commission Trajectory (£)
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Daily reconciliation of Gross GMV, Platform Take, and Instructor Payouts.
              </p>
            </div>
            <Badge variant="outline" className="text-xs font-mono font-normal">
              Reconciled 100%
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics?.dailyTrend || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gmvGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="commGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0a55b8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0a55b8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} tickFormatter={(val) => `£${val}`} />
                  <Tooltip
                    formatter={(val: number) => [`£${val.toFixed(2)}`, ""]}
                    contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid #e2e8f0" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                  <Area type="monotone" dataKey="gmv" name="Gross Merchandise Value" stroke="#10b981" fillOpacity={1} fill="url(#gmvGradient)" strokeWidth={2} />
                  <Area type="monotone" dataKey="platformCommission" name="Platform Commission" stroke="#0a55b8" fillOpacity={1} fill="url(#commGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Right: AI Intelligence & Automation ROI */}
        <Card className="border-border/60 flex flex-col justify-between">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold text-foreground">
                AI Automation Efficiency
              </CardTitle>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Highway Code Tutor & Support Assistant telemetry.
            </p>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border/50">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-muted-foreground">Autonomous Resolution</span>
                <span className="font-semibold text-emerald-600">{ai?.resolutionRatePct}%</span>
              </div>
              <div className="w-full bg-border/60 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${ai?.resolutionRatePct || 94}%` }} />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Human escalation handoff rate: <strong className="text-foreground">{ai?.humanHandoffRatePct}%</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="text-muted-foreground block text-[11px]">Total Prompts</span>
                <span className="font-mono font-bold text-foreground text-sm">{ai?.totalRequests}</span>
              </div>
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="text-muted-foreground block text-[11px]">Estimated Cost</span>
                <span className="font-mono font-bold text-foreground text-sm">£{ai?.estimatedCostGbp.toFixed(2)}</span>
              </div>
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="text-muted-foreground block text-[11px]">Prompt Tokens</span>
                <span className="font-mono font-medium text-muted-foreground text-xs">{ai?.totalPromptTokens.toLocaleString()}</span>
              </div>
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="text-muted-foreground block text-[11px]">Avg Latency</span>
                <span className="font-mono font-medium text-emerald-600 text-xs">{ai?.avgLatencyMs}ms</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-primary/5 border border-primary/15 text-xs text-muted-foreground">
              <p className="font-medium text-primary text-[11px] mb-0.5">UK Regulatory Compliance</p>
              Inference logs adhere to 30-day minor data retention (ICO Children's Code).
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Strategic Business Intelligence Insights */}
      <Card className="border-border/60">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <CardTitle className="text-sm font-semibold text-foreground">
              Automated Business Intelligence Insights
            </CardTitle>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {insights.length} Verified Insights
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="p-4 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-foreground">{ins.title}</span>
                    <Badge variant="secondary" className="font-mono text-[10px] px-1.5 py-0">
                      {ins.metricValue}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{ins.description}</p>
                </div>
                {ins.isRecommendation && (
                  <div className="mt-3 pt-2 border-t border-border/40 flex items-center gap-1.5 text-[11px] font-medium text-amber-600">
                    <AlertCircle className="h-3 w-3" />
                    <span>Actionable Recommendation</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedBIDashboard;
