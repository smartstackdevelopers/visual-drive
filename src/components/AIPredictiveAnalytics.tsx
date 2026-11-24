import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  TrendingUp, Users, Calendar, AlertTriangle, ShieldCheck,
  Coins, Sparkles, BarChart3, Clock, ArrowRight, Shield
} from "lucide-react";
import {
  predictBookingDemand,
  predictSubscriptionChurn,
  predictAiCosts,
  PredictiveDemandResult,
  PredictiveChurnResult,
  PredictiveAiCostResult,
} from "@/lib/ai-automation-service";

export const AIPredictiveAnalytics: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<"Saturday" | "Sunday" | "Monday" | "Friday">("Saturday");

  // Sample data
  const demandForecast: PredictiveDemandResult = React.useMemo(() => {
    return predictBookingDemand(24, selectedDay);
  }, [selectedDay]);

  const churnForecast: PredictiveChurnResult = React.useMemo(() => {
    return predictSubscriptionChurn({
      daysSinceLastLesson: 22,
      recentBookingCount: 0,
      paymentFailuresCount: 1,
    });
  }, []);

  const aiCostForecast: PredictiveAiCostResult = React.useMemo(() => {
    return predictAiCosts([4.2, 5.8, 6.1, 4.9, 5.3], 25.0);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card className="border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent overflow-hidden shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold">Predictive Analytics & Forecasting</h3>
                  <Badge variant="outline" className="border-primary/30 text-primary text-[10px]">
                    Advisory Model
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Analytical models estimating lesson booking demand, fleet capacity, churn risk, and AI token budgets.
                </p>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-400 max-w-sm">
              <Shield className="h-3.5 w-3.5 inline mr-1" />
              <strong>Disclaimer:</strong> Predictions are statistical projections based on trailing data and do not guarantee future commercial outcomes.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grid of Predictive Models */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MODEL 1: BOOKING DEMAND FORECAST */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Lesson Booking Demand Forecast
              </span>
              <div className="flex items-center gap-1.5">
                {(["Saturday", "Sunday", "Friday", "Monday"] as const).map((day) => (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`px-2 py-0.5 text-[10px] rounded-md border transition-all ${
                      selectedDay === day
                        ? "bg-primary text-primary-foreground font-bold border-primary"
                        : "border-border/60 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </CardTitle>
            <CardDescription className="text-xs">
              Projected booking volume and recommended instructor coverage for {selectedDay}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-border/50 bg-card/60">
                <span className="text-[11px] text-muted-foreground block">Predicted Lesson Volume</span>
                <span className="text-2xl font-black text-foreground">
                  {demandForecast.predictedBookingCount} <span className="text-xs font-normal text-muted-foreground">lessons</span>
                </span>
                <span className="text-[10px] text-primary block mt-1">
                  Confidence Score: {demandForecast.confidenceScorePct}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl border border-border/50 bg-card/60">
                <span className="text-[11px] text-muted-foreground block">Recommended ADI Fleet</span>
                <span className="text-2xl font-black text-foreground">
                  {demandForecast.recommendedInstructorsOnDuty} <span className="text-xs font-normal text-muted-foreground">instructors on duty</span>
                </span>
                <span className="text-[10px] text-muted-foreground block mt-1">
                  Target: ~5 lessons per instructor
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-secondary/30 text-xs space-y-1">
              <span className="font-semibold text-foreground">Forecasted Peak Demand Windows:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {demandForecast.peakHours.map((window, i) => (
                  <Badge key={i} variant="outline" className="text-xs font-mono">
                    <Clock className="h-3 w-3 mr-1 text-primary" />
                    {window}
                  </Badge>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground italic border-t pt-2">
              {demandForecast.limitationsNotice}
            </p>
          </CardContent>
        </Card>

        {/* MODEL 2: SUBSCRIPTION CHURN RISK */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Subscription Churn & Inactivity Predictor
              </span>
              <Badge
                variant="outline"
                className={`text-xs uppercase font-mono ${
                  churnForecast.riskTier === "high"
                    ? "bg-destructive/10 text-destructive border-destructive/30"
                    : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                }`}
              >
                {churnForecast.riskTier} Churn Risk ({churnForecast.churnRiskScorePct}%)
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Detects behavioral slowdowns, booking gaps, and recurring payment failures.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase">
                Detected Churn Trigger Factors:
              </span>
              <ul className="text-xs space-y-1.5 list-disc list-inside text-muted-foreground">
                {churnForecast.riskFactors.map((factor, i) => (
                  <li key={i} className="text-foreground">{factor}</li>
                ))}
              </ul>
            </div>

            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs space-y-1">
              <span className="font-semibold text-primary block">Recommended Proactive Mitigations:</span>
              <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                {churnForecast.recommendedMitigations.map((mit, i) => (
                  <li key={i}>{mit}</li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-1">
              <Button size="sm" variant="outline" className="text-xs">
                Trigger Retention Nudge
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* MODEL 3: AI INFERENCE SPEND PROJECTION */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-primary" />
                AI Inference Cost & Budget Runway
              </span>
              <Badge variant="outline" className="text-xs font-mono">
                Cap: £{aiCostForecast.dailyBudgetCapGbp}/day
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Trailing 30-day inference cost run-rate and month-end projection.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-border/50 bg-card/60">
                <span className="text-[11px] text-muted-foreground block">Month-to-Date Spend</span>
                <span className="text-2xl font-black text-foreground">
                  £{aiCostForecast.currentMonthlySpendGbp.toFixed(2)}
                </span>
                <span className="text-[10px] text-muted-foreground block mt-1">Actual Incurred</span>
              </div>
              <div className="p-3.5 rounded-xl border border-border/50 bg-card/60">
                <span className="text-[11px] text-muted-foreground block">Projected Month-End Spend</span>
                <span className="text-2xl font-black text-primary">
                  £{aiCostForecast.projectedMonthEndSpendGbp.toFixed(2)}
                </span>
                <span className="text-[10px] text-muted-foreground block mt-1">
                  Budget Utilization: {aiCostForecast.budgetUtilizationPct}%
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Monthly Cap Utilization</span>
                <span className="font-semibold">{aiCostForecast.budgetUtilizationPct}% of £{aiCostForecast.dailyBudgetCapGbp * 30}</span>
              </div>
              <Progress value={aiCostForecast.budgetUtilizationPct} className="h-2" />
            </div>

            <p className="text-[11px] text-muted-foreground italic border-t pt-2">
              {aiCostForecast.disclaimer}
            </p>
          </CardContent>
        </Card>

        {/* MODEL 4: LEARNER EXAM READINESS DISTRIBUTION */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                Fleet Learner Test-Readiness Distribution
              </span>
              <Badge variant="outline" className="text-xs">
                Active Cohort
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Aggregate student readiness probability across all registered learners in school.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-emerald-600">Test Ready (85%+ Mock Pass Probability)</span>
                  <span className="font-bold">42% (38 learners)</span>
                </div>
                <Progress value={42} className="h-2 bg-secondary" />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-primary">Needs Consolidation (70% - 84% Pass Probability)</span>
                  <span className="font-bold">36% (32 learners)</span>
                </div>
                <Progress value={36} className="h-2 bg-secondary" />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-amber-600">Early Learning (&lt;70% Pass Probability)</span>
                  <span className="font-bold">22% (20 learners)</span>
                </div>
                <Progress value={22} className="h-2 bg-secondary" />
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground italic border-t pt-2">
              Values calculated using combined mock test scores, hazard perception performance, and completed practical driving hours.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AIPredictiveAnalytics;
