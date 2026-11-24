import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface FunnelData {
  visits: number;
  signups: number;
  bookings: number;
}

const ConversionFunnel = () => {
  const [data, setData] = useState<FunnelData>({ visits: 0, signups: 0, bookings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: events } = await supabase
        .from("conversion_events" as any)
        .select("event_type")
        .gte("created_at", thirtyDaysAgo.toISOString());

      if (events) {
        const counts = { visits: 0, signups: 0, bookings: 0 };
        (events as any[]).forEach((e) => {
          if (e.event_type === "page_visit") counts.visits++;
          else if (e.event_type === "signup") counts.signups++;
          else if (e.event_type === "first_booking") counts.bookings++;
        });
        setData(counts);
      }
      setLoading(false);
    };
    load();
  }, []);

  const chartData = [
    { name: "Page Visits", value: data.visits, fill: "hsl(var(--primary))" },
    { name: "Signups", value: data.signups, fill: "hsl(var(--accent))" },
    { name: "First Booking", value: data.bookings, fill: "hsl(var(--ring))" },
  ];

  const visitToSignup = data.visits > 0 ? ((data.signups / data.visits) * 100).toFixed(1) : "0";
  const signupToBooking = data.signups > 0 ? ((data.bookings / data.signups) * 100).toFixed(1) : "0";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="h-6 w-6 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h3 className="font-display text-lg font-semibold">Conversion Funnel (Last 30 Days)</h3>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{data.visits}</p>
            <p className="text-xs text-muted-foreground">Page Visits</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold text-primary">{data.signups}</p>
            <p className="text-xs text-muted-foreground">Signups</p>
            <p className="text-[10px] text-muted-foreground mt-1">{visitToSignup}% of visits</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{data.bookings}</p>
            <p className="text-xs text-muted-foreground">First Bookings</p>
            <p className="text-[10px] text-muted-foreground mt-1">{signupToBooking}% of signups</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Funnel Visualization</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={100} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConversionFunnel;
