import { useState, useEffect } from "react";
import { Award, Star, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

interface TopInstructor {
  id: string; name: string; location: string; avatar_url: string | null;
  rating: number; reviewCount: number; passRate: number | null; transmission: string;
}

const InstructorOfTheMonth = () => {
  const [instructor, setInstructor] = useState<TopInstructor | null>(null);

  useEffect(() => {
    const fetchTop = async () => {
      const { data: profiles } = await supabase
        .from("profiles_safe")
        .select("user_id, full_name, location, avatar_url, pass_rate, transmission_type, subscription_active, trial_ends_at")
        .eq("published", true).eq("verification_status", "verified")
        .or(`subscription_active.eq.true,trial_ends_at.gte.${new Date().toISOString()}`);
      if (!profiles || profiles.length === 0) return;
      const userIds = profiles.map((p) => p.user_id);
      const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const { data: reviews } = await supabase.from("reviews").select("instructor_id, rating").in("instructor_id", userIds).gte("created_at", thirtyDaysAgo.toISOString());
      if (!reviews || reviews.length === 0) {
        const { data: allReviews } = await supabase.from("reviews").select("instructor_id, rating").in("instructor_id", userIds);
        if (!allReviews || allReviews.length === 0) return;
        pickBest(profiles, allReviews); return;
      }
      pickBest(profiles, reviews);
    };
    const pickBest = (profiles: any[], reviews: { instructor_id: string; rating: number }[]) => {
      const stats: Record<string, { total: number; count: number }> = {};
      reviews.forEach((r) => { if (!stats[r.instructor_id]) stats[r.instructor_id] = { total: 0, count: 0 }; stats[r.instructor_id].total += r.rating; stats[r.instructor_id].count += 1; });
      let bestId = ""; let bestScore = -1;
      Object.entries(stats).forEach(([id, s]) => { const score = (s.total / s.count) * Math.log2(s.count + 1); if (score > bestScore) { bestScore = score; bestId = id; } });
      const profile = profiles.find((p) => p.user_id === bestId); if (!profile) return;
      const s = stats[bestId];
      setInstructor({ id: bestId, name: profile.full_name || "Instructor", location: profile.location || "UK", avatar_url: profile.avatar_url, rating: Math.round((s.total / s.count) * 10) / 10, reviewCount: s.count, passRate: profile.pass_rate, transmission: profile.transmission_type || "Manual" });
    };
    fetchTop();
  }, []);

  if (!instructor) return null;

  return (
    <section className="py-20 sm:py-24 lg:py-28 bg-secondary">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3 flex items-center gap-1.5 justify-center">
            <Award className="h-4 w-4" /> Instructor of the Month
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
            Meet our top performer
          </h2>
        </div>

        <div className="bg-background border border-border rounded-2xl p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 max-w-2xl mx-auto shadow-card">
          <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-primary flex items-center justify-center text-2xl font-bold text-primary-foreground overflow-hidden shrink-0">
            {instructor.avatar_url ? <img src={instructor.avatar_url} alt={instructor.name} className="h-full w-full object-cover" /> : instructor.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl font-bold mb-1 text-foreground">{instructor.name}</h3>
            <p className="text-muted-foreground text-sm flex items-center gap-1 justify-center sm:justify-start mb-4">
              <MapPin className="h-3.5 w-3.5" /> {instructor.location}
            </p>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start mb-5">
              <Badge variant="secondary" className="gap-1 text-xs font-medium h-6"><Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />{instructor.rating} ({instructor.reviewCount})</Badge>
              <Badge variant="secondary" className="text-xs font-medium h-6">{instructor.transmission}</Badge>
              {instructor.passRate && <Badge variant="secondary" className="text-xs font-medium h-6">{instructor.passRate}% pass</Badge>}
            </div>
            <Button size="sm" className="h-9 text-[13px] font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6" asChild>
              <Link to={`/instructor/db-${instructor.id}`}>View Profile</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstructorOfTheMonth;
