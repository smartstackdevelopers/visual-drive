import { useState, useMemo, useEffect } from "react";
import { FileText, Download, Calendar, TrendingUp, PoundSterling, Receipt, Printer, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, startOfMonth, endOfMonth, subMonths, startOfWeek, endOfWeek, eachWeekOfInterval, isWithinInterval } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const esc = (s: unknown): string =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  price: number;
  status: string;
  student_name: string | null;
  duration: number;
}

const EarningsReports = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [period, setPeriod] = useState<string>("this-month");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("bookings")
      .select("id, booking_date, booking_time, price, status, student_name, duration")
      .eq("instructor_id", user.id)
      .order("booking_date", { ascending: false })
      .then(({ data }) => setBookings(data || []));
  }, [user]);

  const { dateRange, filteredBookings, summary, weeklyBreakdown } = useMemo(() => {
    const now = new Date();
    let start: Date, end: Date;

    switch (period) {
      case "this-week": start = startOfWeek(now, { weekStartsOn: 1 }); end = endOfWeek(now, { weekStartsOn: 1 }); break;
      case "this-month": start = startOfMonth(now); end = endOfMonth(now); break;
      case "last-month": start = startOfMonth(subMonths(now, 1)); end = endOfMonth(subMonths(now, 1)); break;
      case "last-3-months": start = startOfMonth(subMonths(now, 2)); end = endOfMonth(now); break;
      case "last-6-months": start = startOfMonth(subMonths(now, 5)); end = endOfMonth(now); break;
      case "this-year": start = new Date(now.getFullYear(), 0, 1); end = now; break;
      default: start = startOfMonth(now); end = endOfMonth(now);
    }

    const filtered = bookings.filter(b => {
      const d = new Date(b.booking_date);
      return isWithinInterval(d, { start, end }) && ["confirmed", "completed"].includes(b.status);
    });

    const cancelled = bookings.filter(b => {
      const d = new Date(b.booking_date);
      return isWithinInterval(d, { start, end }) && ["cancelled", "declined"].includes(b.status);
    });

    const totalEarnings = filtered.reduce((s, b) => s + Number(b.price), 0);
    const totalHours = filtered.reduce((s, b) => s + Number(b.duration), 0);
    const avgPerHour = totalHours > 0 ? totalEarnings / totalHours : 0;
    const estimatedTax = totalEarnings * 0.20;
    const netAfterTax = totalEarnings - estimatedTax;
    const cancelledValue = cancelled.reduce((s, b) => s + Number(b.price), 0);

    const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });
    const weeklyData = weeks.map(weekStart => {
      const wEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const weekBookings = filtered.filter(b => {
        const d = new Date(b.booking_date);
        return d >= weekStart && d <= wEnd;
      });
      return {
        label: `${format(weekStart, "dd MMM")} – ${format(wEnd, "dd MMM")}`,
        lessons: weekBookings.length,
        hours: weekBookings.reduce((s, b) => s + Number(b.duration), 0),
        earnings: weekBookings.reduce((s, b) => s + Number(b.price), 0),
      };
    }).filter(w => w.lessons > 0);

    return {
      dateRange: { start, end },
      filteredBookings: filtered,
      summary: { totalEarnings, totalHours, avgPerHour, estimatedTax, netAfterTax, totalLessons: filtered.length, cancelledLessons: cancelled.length, cancelledValue },
      weeklyBreakdown: weeklyData,
    };
  }, [bookings, period]);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>Earnings Report – ${format(dateRange.start, "MMM yyyy")}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #1a1a1a; max-width: 800px; margin: 0 auto; }
        h1 { font-size: 22px; margin-bottom: 4px; } h2 { font-size: 16px; margin-top: 28px; margin-bottom: 12px; color: #333; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; }
        .subtitle { color: #666; font-size: 13px; margin-bottom: 24px; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
        .stat { padding: 14px; border: 1px solid #e5e7eb; border-radius: 8px; }
        .stat-label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-value { font-size: 22px; font-weight: 700; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
        th, td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #f0f0f0; }
        th { background: #f9fafb; font-weight: 600; color: #555; text-transform: uppercase; font-size: 10px; letter-spacing: 0.5px; }
        .text-right { text-align: right; } .text-center { text-align: center; }
        .note { background: #fffbeb; border: 1px solid #fde68a; padding: 12px; border-radius: 8px; margin-top: 24px; font-size: 11px; color: #92400e; }
        .footer { margin-top: 32px; font-size: 10px; color: #aaa; text-align: center; }
      </style></head><body>
        <h1>Earnings Report</h1>
        <p class="subtitle">${format(dateRange.start, "dd MMMM yyyy")} — ${format(dateRange.end, "dd MMMM yyyy")}</p>
        <div class="grid">
          <div class="stat"><div class="stat-label">Gross Earnings</div><div class="stat-value">£${summary.totalEarnings.toFixed(2)}</div></div>
          <div class="stat"><div class="stat-label">Total Lessons</div><div class="stat-value">${summary.totalLessons}</div></div>
          <div class="stat"><div class="stat-label">Hours Taught</div><div class="stat-value">${summary.totalHours}</div></div>
        </div>
        <div class="grid">
          <div class="stat"><div class="stat-label">Avg/Hour</div><div class="stat-value">£${summary.avgPerHour.toFixed(2)}</div></div>
          <div class="stat"><div class="stat-label">Est. Tax (20%)</div><div class="stat-value">£${summary.estimatedTax.toFixed(2)}</div></div>
          <div class="stat"><div class="stat-label">Net After Tax</div><div class="stat-value">£${summary.netAfterTax.toFixed(2)}</div></div>
        </div>
        ${weeklyBreakdown.length > 0 ? `<h2>Weekly Breakdown</h2><table><thead><tr><th>Week</th><th class="text-center">Lessons</th><th class="text-center">Hours</th><th class="text-right">Earnings</th></tr></thead><tbody>${weeklyBreakdown.map(w => `<tr><td>${esc(w.label)}</td><td class="text-center">${w.lessons}</td><td class="text-center">${w.hours}h</td><td class="text-right">£${w.earnings.toFixed(2)}</td></tr>`).join("")}</tbody></table>` : ""}
        ${filteredBookings.length > 0 ? `<h2>Lesson Details</h2><table><thead><tr><th>Date</th><th>Time</th><th>Student</th><th class="text-center">Hrs</th><th class="text-right">Amount</th></tr></thead><tbody>${filteredBookings.map(b => `<tr><td>${esc(format(new Date(b.booking_date), "dd/MM/yy"))}</td><td>${esc(b.booking_time)}</td><td>${esc(b.student_name || "Student")}</td><td class="text-center">${b.duration}</td><td class="text-right">£${Number(b.price).toFixed(2)}</td></tr>`).join("")}</tbody></table>` : ""}
        <div class="note">⚠️ Tax estimates are indicative only (basic rate 20%). Please consult a qualified accountant for accurate tax calculations.</div>
        <div class="footer">Generated ${format(new Date(), "dd MMM yyyy, HH:mm")} · Visual Drive</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleCSVDownload = () => {
    if (filteredBookings.length === 0) return;
    const headers = "Date,Time,Student,Duration (hrs),Amount (£),Status\n";
    const rows = filteredBookings.map(b =>
      `${b.booking_date},${b.booking_time},"${b.student_name || "Student"}",${b.duration},${Number(b.price).toFixed(2)},${b.status}`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `earnings-${format(dateRange.start, "yyyy-MM")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasData = filteredBookings.length > 0 || summary.cancelledLessons > 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" /> Earnings Reports
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">Track income, tax estimates & export reports</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px] h-9 text-xs rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
              <SelectItem value="last-6-months">Last 6 Months</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
            </SelectContent>
          </Select>
          {hasData && (
            <>
              <Button variant="outline" size="sm" className="h-9 text-xs gap-1.5 rounded-xl" onClick={handleCSVDownload}>
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
              <Button variant="outline" size="sm" className="h-9 text-xs gap-1.5 rounded-xl" onClick={handlePrint}>
                <Printer className="h-3.5 w-3.5" /> Print
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Date Range Badge */}
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] font-normal gap-1.5">
          <Calendar className="h-3 w-3" />
          {format(dateRange.start, "dd MMM yyyy")} — {format(dateRange.end, "dd MMM yyyy")}
        </Badge>
      </div>

      {/* Empty State */}
      {!hasData && (
        <Card className="border-dashed border-2 border-border/40">
          <CardContent className="py-12 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-4">
              <BarChart3 className="h-8 w-8 text-primary/30" />
            </div>
            <h3 className="font-display font-semibold text-base mb-1">No earnings data</h3>
            <p className="text-xs text-muted-foreground max-w-[280px]">
              No completed lessons found for this period. Try selecting a different date range above.
            </p>
          </CardContent>
        </Card>
      )}

      {hasData && (
        <>
          {/* Summary Cards - 2 col mobile, 3 col tablet+ */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "Gross Earnings", value: `£${summary.totalEarnings.toFixed(0)}`, icon: PoundSterling, accent: true },
              { label: "Lessons", value: summary.totalLessons.toString(), icon: FileText, accent: false },
              { label: "Hours Taught", value: summary.totalHours.toString(), icon: Calendar, accent: false },
              { label: "Avg/Hour", value: `£${summary.avgPerHour.toFixed(0)}`, icon: TrendingUp, accent: false },
              { label: "Est. Tax (20%)", value: `£${summary.estimatedTax.toFixed(0)}`, icon: Receipt, accent: false },
              { label: "Net (est.)", value: `£${summary.netAfterTax.toFixed(0)}`, icon: PoundSterling, accent: false },
            ].map((stat, i) => (
              <Card key={i} className={`border-border/40 ${stat.accent ? "bg-primary/5 border-primary/20" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${stat.accent ? "bg-primary/15" : "bg-secondary/60"}`}>
                      <stat.icon className={`h-4 w-4 ${stat.accent ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                  </div>
                  <p className="text-xl font-bold leading-none">{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Cancelled lessons */}
          {summary.cancelledLessons > 0 && (
            <Card className="border-destructive/20 bg-destructive/5">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Cancelled Lessons</p>
                  <p className="text-xs text-muted-foreground">{summary.cancelledLessons} cancelled · £{summary.cancelledValue.toFixed(0)} lost revenue</p>
                </div>
                <Badge variant="destructive" className="text-xs">{summary.cancelledLessons}</Badge>
              </CardContent>
            </Card>
          )}

          {/* Weekly Breakdown */}
          {weeklyBreakdown.length > 0 && (
            <Card className="border-border/40">
              <CardHeader className="pb-2 px-4">
                <CardTitle className="text-sm font-display">Weekly Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[360px]">
                    <thead>
                      <tr className="border-b border-border/40">
                        <th className="text-left py-2.5 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Week</th>
                        <th className="text-center py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Lessons</th>
                        <th className="text-center py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Hours</th>
                        <th className="text-right py-2.5 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Earnings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {weeklyBreakdown.map((w, i) => (
                        <tr key={i} className="border-b border-border/10 last:border-0 hover:bg-secondary/30 transition-colors">
                          <td className="py-3 px-4 text-xs font-medium">{w.label}</td>
                          <td className="py-3 px-3 text-xs text-center">{w.lessons}</td>
                          <td className="py-3 px-3 text-xs text-center">{w.hours}h</td>
                          <td className="py-3 px-4 text-xs text-right font-bold">£{w.earnings.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lesson details */}
          <Card className="border-border/40">
            <CardHeader className="pb-2 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-display">Lesson Details</CardTitle>
                <Badge variant="secondary" className="text-[10px]">{filteredBookings.length} lessons</Badge>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[440px]">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="text-left py-2.5 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                      <th className="text-left py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
                      <th className="text-left py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Student</th>
                      <th className="text-center py-2.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Hrs</th>
                      <th className="text-right py-2.5 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="border-b border-border/10 last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="py-3 px-4 text-xs">{format(new Date(b.booking_date), "dd/MM/yy")}</td>
                        <td className="py-3 px-3 text-xs">{b.booking_time}</td>
                        <td className="py-3 px-3 text-xs font-medium">{b.student_name || "Student"}</td>
                        <td className="py-3 px-3 text-xs text-center">{b.duration}</td>
                        <td className="py-3 px-4 text-xs text-right font-bold">£{Number(b.price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Tax disclaimer */}
          <Card className="border-border/30 bg-secondary/30">
            <CardContent className="p-4">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                ⚠️ Tax estimates are indicative only (basic rate 20%). Self-employed driving instructors should consult a qualified accountant. You may deduct business expenses such as fuel, car maintenance, and insurance before calculating tax.
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default EarningsReports;
