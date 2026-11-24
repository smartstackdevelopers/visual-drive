import { useMemo } from "react";
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Trophy, Calendar, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { MOCK_PASS_MARK, MOCK_TEST_COUNT } from "@/data/theory-questions";
import type { MockHistoryEntry } from "@/hooks/useTheoryProgress";

interface MockTestHistoryProps {
  history: MockHistoryEntry[];
  onBack: () => void;
}

const MockTestHistory = ({ history, onBack }: MockTestHistoryProps) => {
  const stats = useMemo(() => {
    if (history.length === 0) return null;
    const passRate = Math.round((history.filter(h => h.passed).length / history.length) * 100);
    const avgScore = Math.round(history.reduce((s, h) => s + h.percentage, 0) / history.length);
    const best = Math.max(...history.map(h => h.percentage));
    const latest = history[history.length - 1];
    const prev = history.length > 1 ? history[history.length - 2] : null;
    const trend = prev ? latest.percentage - prev.percentage : 0;
    return { passRate, avgScore, best, trend, total: history.length };
  }, [history]);

  const chartData = useMemo(() =>
    history.map((h, i) => ({
      attempt: i + 1,
      score: h.percentage,
      label: new Date(h.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    })),
  [history]);

  const passMark = Math.round((MOCK_PASS_MARK / MOCK_TEST_COUNT) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft className="h-5 w-5" /></Button>
        <div>
          <h1 className="font-display text-xl font-bold">Mock Test History</h1>
          <p className="text-xs text-muted-foreground">{history.length} attempts recorded</p>
        </div>
      </div>

      {history.length === 0 ? (
        <Card><CardContent className="p-8 text-center">
          <Trophy className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-semibold">No mock tests yet</p>
          <p className="text-sm text-muted-foreground mt-1">Complete a mock test to see your history and trends here.</p>
        </CardContent></Card>
      ) : (
        <>
          {/* Stats cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card><CardContent className="p-3.5 text-center">
              <Target className="h-4 w-4 text-primary mx-auto mb-1" />
              <p className="text-xl font-bold font-display">{stats!.avgScore}%</p>
              <p className="text-[10px] text-muted-foreground">Average</p>
            </CardContent></Card>
            <Card><CardContent className="p-3.5 text-center">
              <Trophy className="h-4 w-4 text-primary mx-auto mb-1" />
              <p className="text-xl font-bold font-display">{stats!.best}%</p>
              <p className="text-[10px] text-muted-foreground">Best Score</p>
            </CardContent></Card>
            <Card><CardContent className="p-3.5 text-center">
              <Calendar className="h-4 w-4 text-primary mx-auto mb-1" />
              <p className="text-xl font-bold font-display">{stats!.passRate}%</p>
              <p className="text-[10px] text-muted-foreground">Pass Rate</p>
            </CardContent></Card>
            <Card><CardContent className="p-3.5 text-center">
              {stats!.trend > 0 ? <TrendingUp className="h-4 w-4 text-primary mx-auto mb-1" /> :
               stats!.trend < 0 ? <TrendingDown className="h-4 w-4 text-destructive mx-auto mb-1" /> :
               <Minus className="h-4 w-4 text-muted-foreground mx-auto mb-1" />}
              <p className={`text-xl font-bold font-display ${stats!.trend > 0 ? "text-primary" : stats!.trend < 0 ? "text-destructive" : ""}`}>
                {stats!.trend > 0 ? "+" : ""}{stats!.trend}%
              </p>
              <p className="text-[10px] text-muted-foreground">Last Trend</p>
            </CardContent></Card>
          </div>

          {/* Score trend chart */}
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-semibold mb-3">Score Trend</p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                      formatter={(value: number) => [`${value}%`, "Score"]}
                    />
                    <ReferenceLine y={passMark} stroke="hsl(var(--destructive))" strokeDasharray="5 5" label={{ value: `Pass: ${passMark}%`, fontSize: 10, fill: "hsl(var(--destructive))" }} />
                    <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* History list */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">All Attempts</p>
            {[...history].reverse().map((entry, i) => (
              <Card key={i} className={entry.passed ? "border-primary/20" : "border-destructive/20"}>
                <CardContent className="p-3 flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${entry.passed ? "bg-primary/10" : "bg-destructive/10"}`}>
                    <span className={`text-sm font-bold ${entry.passed ? "text-primary" : "text-destructive"}`}>{entry.percentage}%</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{entry.score}/{entry.total}</p>
                      <Badge variant={entry.passed ? "default" : "destructive"} className="text-[9px] h-4">
                        {entry.passed ? "PASS" : "FAIL"}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(entry.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MockTestHistory;
