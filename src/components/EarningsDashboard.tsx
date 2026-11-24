import { useState, useEffect, useMemo } from "react";
import { DollarSign, TrendingUp, XCircle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format, subDays, startOfWeek, endOfWeek, eachWeekOfInterval, startOfMonth, endOfMonth, eachMonthOfInterval } from "date-fns";

interface Booking {
  booking_date: string;
  price: number;
  status: string;
}

const EarningsDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("bookings")
      .select("booking_date, price, status")
      .eq("instructor_id", user.id)
      .order("booking_date", { ascending: true })
      .then(({ data }) => setBookings(data || []));
  }, [user]);

  const completed = bookings.filter((b) => b.status === "completed" || b.status === "confirmed");
  const cancelled = bookings.filter((b) => b.status === "cancelled" || b.status === "declined");

  const totalEarnings = completed.reduce((s, b) => s + Number(b.price), 0);
  const cancelledValue = cancelled.reduce((s, b) => s + Number(b.price), 0);
  const avgPerLesson = completed.length > 0 ? totalEarnings / completed.length : 0;

  const chartData = useMemo(() => {
    if (bookings.length === 0) return [];

    const now = new Date();

    if (period === "weekly") {
      const start = subDays(now, 84); // last 12 weeks
      const weeks = eachWeekOfInterval({ start, end: now }, { weekStartsOn: 1 });
      return weeks.map((weekStart) => {
        const wEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
        const weekBookings = completed.filter((b) => {
          const d = new Date(b.booking_date);
          return d >= weekStart && d <= wEnd;
        });
        const weekCancelled = cancelled.filter((b) => {
          const d = new Date(b.booking_date);
          return d >= weekStart && d <= wEnd;
        });
        return {
          label: format(weekStart, "dd MMM"),
          earnings: weekBookings.reduce((s, b) => s + Number(b.price), 0),
          cancelled: weekCancelled.length,
          completed: weekBookings.length,
        };
      });
    } else {
      const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      const months = eachMonthOfInterval({ start, end: now });
      return months.map((monthStart) => {
        const mEnd = endOfMonth(monthStart);
        const monthBookings = completed.filter((b) => {
          const d = new Date(b.booking_date);
          return d >= monthStart && d <= mEnd;
        });
        const monthCancelled = cancelled.filter((b) => {
          const d = new Date(b.booking_date);
          return d >= monthStart && d <= mEnd;
        });
        return {
          label: format(monthStart, "MMM yyyy"),
          earnings: monthBookings.reduce((s, b) => s + Number(b.price), 0),
          cancelled: monthCancelled.length,
          completed: monthBookings.length,
        };
      });
    }
  }, [bookings, period]);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold leading-none">£{totalEarnings.toFixed(0)}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Total earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold leading-none">£{avgPerLesson.toFixed(0)}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Avg per lesson</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <CheckCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold leading-none">{completed.length}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xl font-bold leading-none">{cancelled.length}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Cancelled</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="bg-card border-border/60">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-display flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Earnings Overview
            </CardTitle>
            <Select value={period} onValueChange={(v) => setPeriod(v as any)}>
              <SelectTrigger className="w-[120px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">No booking data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210 20% 18%)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(210 12% 55%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(210 12% 55%)" }} tickFormatter={(v) => `£${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(210 25% 11%)",
                    border: "1px solid hsl(210 20% 18%)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "hsl(210 20% 92%)",
                  }}
                  formatter={(value: number, name: string) => [
                    name === "earnings" ? `£${value}` : value,
                    name === "earnings" ? "Earnings" : name === "completed" ? "Lessons" : "Cancelled",
                  ]}
                />
                <Bar dataKey="earnings" fill="hsl(168 55% 45%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EarningsDashboard;
