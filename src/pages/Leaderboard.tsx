import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { motion } from "framer-motion";
import { Trophy, Medal, Award, Star, BookOpen, Target, Flame, Crown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface LeaderboardEntry {
  user_id: string;
  full_name: string;
  lesson_count: number;
  badges: { key: string; label: string }[];
}

const BADGE_DEFINITIONS = [
  { key: "first_lesson", label: "First Lesson", icon: Star, threshold: 1, color: "text-amber-500" },
  { key: "5_lessons", label: "5 Lessons", icon: BookOpen, threshold: 5, color: "text-blue-500" },
  { key: "10_lessons", label: "10 Lessons", icon: Target, threshold: 10, color: "text-emerald-500" },
  { key: "25_lessons", label: "25 Lessons", icon: Flame, threshold: 25, color: "text-orange-500" },
  { key: "50_lessons", label: "Road Warrior", icon: Crown, threshold: 50, color: "text-primary" },
];

const Leaderboard = () => {
  useSEO({
    title: "Theory Practice Leaderboard",
    description: "See who's topping the theory practice charts. Compete with other learners and climb the Visual Drive leaderboard.",
    path: "/leaderboard",
    breadcrumbs: [{ name: "Leaderboard", path: "/leaderboard" }],
    ogImage: "https://visualdrive.co.uk/og/og-leaderboard.jpg",
  });
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    // Get all completed bookings grouped by student
    const { data: bookings } = await supabase
      .from("bookings")
      .select("student_id")
      .eq("status", "completed");

    if (!bookings) { setLoading(false); return; }

    const countMap = new Map<string, number>();
    bookings.forEach((b) => {
      countMap.set(b.student_id, (countMap.get(b.student_id) || 0) + 1);
    });

    const userIds = [...countMap.keys()];
    if (userIds.length === 0) { setLoading(false); return; }

    const { data: profiles } = await supabase
      .from("profiles_safe")
      .select("user_id, full_name")
      .in("user_id", userIds);

    const nameMap = new Map(profiles?.map((p) => [p.user_id, p.full_name]) || []);

    // Get existing achievements
    const { data: achievements } = await supabase
      .from("achievements")
      .select("user_id, badge_key, badge_label");

    const achMap = new Map<string, { key: string; label: string }[]>();
    achievements?.forEach((a: any) => {
      if (!achMap.has(a.user_id)) achMap.set(a.user_id, []);
      achMap.get(a.user_id)!.push({ key: a.badge_key, label: a.badge_label });
    });

    // Auto-award badges for current user via edge function (service role)
    if (user && countMap.has(user.id)) {
      const myCount = countMap.get(user.id) || 0;
      const myBadges = achMap.get(user.id) || [];
      const myBadgeKeys = new Set(myBadges.map((b) => b.key));

      const badgesToAward = BADGE_DEFINITIONS
        .filter((def) => myCount >= def.threshold && !myBadgeKeys.has(def.key))
        .map((def) => ({ key: def.key, label: def.label }));

      if (badgesToAward.length > 0) {
        await supabase.functions.invoke("notify-user", {
          body: { action: "award-achievements", badgesToAward },
        });
        for (const badge of badgesToAward) {
          if (!achMap.has(user.id)) achMap.set(user.id, []);
          achMap.get(user.id)!.push(badge);
        }
      }
    }

    const leaderboard: LeaderboardEntry[] = userIds
      .map((uid) => ({
        user_id: uid,
        full_name: nameMap.get(uid) || "Student",
        lesson_count: countMap.get(uid) || 0,
        badges: achMap.get(uid) || [],
      }))
      .sort((a, b) => b.lesson_count - a.lesson_count);

    setEntries(leaderboard);
    setLoading(false);
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-amber-500" />;
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />;
    if (index === 2) return <Award className="h-5 w-5 text-amber-700" />;
    return <span className="text-sm font-bold text-muted-foreground w-5 text-center">{index + 1}</span>;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 pt-24 pb-16 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Achievements</span>
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Leaderboard</h1>
          <p className="text-muted-foreground mb-8">Track your progress and earn badges as you learn to drive.</p>

          {/* Badge Legend */}
          <Card className="border-border bg-card mb-8">
            <CardContent className="p-5">
              <h3 className="font-display font-semibold text-sm mb-3">Badges to Earn</h3>
              <div className="flex flex-wrap gap-3">
                {BADGE_DEFINITIONS.map((def) => {
                  const Icon = def.icon;
                  return (
                    <div key={def.key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Icon className={`h-4 w-4 ${def.color}`} />
                      <span>{def.label} ({def.threshold}+)</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : entries.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No completed lessons yet. Start learning to appear here!</p>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, i) => (
                <motion.div key={entry.user_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card className={`border-border hover:shadow-sm transition-shadow ${
                    user?.id === entry.user_id ? "ring-1 ring-primary/30 bg-primary/5" : "bg-card"
                  }`}>
                    <CardContent className="py-4 px-5 flex items-center gap-4">
                      <div className="shrink-0 w-8 flex justify-center">{getRankIcon(i)}</div>
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                        {entry.full_name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">{entry.full_name}</p>
                          {user?.id === entry.user_id && <Badge variant="secondary" className="text-[10px]">You</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">{entry.lesson_count} lesson{entry.lesson_count !== 1 ? "s" : ""} completed</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        {entry.badges.map((badge) => {
                          const def = BADGE_DEFINITIONS.find((d) => d.key === badge.key);
                          if (!def) return null;
                          const Icon = def.icon;
                          return <Icon key={badge.key} className={`h-4 w-4 ${def.color}`} aria-label={badge.label} />;
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Leaderboard;
