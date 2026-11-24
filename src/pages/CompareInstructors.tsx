import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { motion } from "framer-motion";
import { GitCompare, Plus, X, Star, MapPin, Car, Award } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Instructor } from "@/data/instructors";
import { supabase } from "@/integrations/supabase/client";

const CompareInstructors = () => {
  useSEO({
    title: "Compare Driving Instructors Side by Side",
    description: "Compare up to 3 driving instructors by price, rating, pass rate, and experience. Make an informed choice for your driving lessons.",
    path: "/compare",
    breadcrumbs: [{ name: "Compare", path: "/compare" }],
    ogImage: "https://visualdrive.co.uk/og/og-compare.jpg",
  });
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [selected, setSelected] = useState<(string | null)[]>([null, null, null]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("profiles_public")
        .select("*")
        .eq("verification_status", "verified")
        .or(`subscription_active.eq.true,trial_ends_at.gte.${new Date().toISOString()}`);

      if (data) {
        const userIds = data.map((p) => p.user_id);
        const { data: reviewData } = await supabase
          .from("reviews")
          .select("instructor_id, rating")
          .in("instructor_id", userIds);

        const statsMap: Record<string, { total: number; count: number }> = {};
        reviewData?.forEach((r) => {
          if (!statsMap[r.instructor_id]) statsMap[r.instructor_id] = { total: 0, count: 0 };
          statsMap[r.instructor_id].total += r.rating;
          statsMap[r.instructor_id].count += 1;
        });

        setInstructors(
          data.map((p) => {
            const stats = statsMap[p.user_id];
            return {
              id: p.user_id,
              name: p.full_name || "Instructor",
              school: "",
              transmission: p.transmission_type || "Manual",
              price: Number(p.hourly_rate) || 30,
              areas: p.location ? [p.location] : ["UK"],
              rating: stats ? Math.round((stats.total / stats.count) * 10) / 10 : 0,
              reviews: stats?.count || 0,
              car: p.car_type || "",
              about: p.bio || "",
              passRate: p.pass_rate ? `${p.pass_rate}%` : "N/A",
              avatar: "",
              testimonials: [],
            };
          })
        );
      }
    };
    fetch();
  }, []);

  const compared = selected.map((id) => (id ? instructors.find((i) => i.id === id) : null));

  const setSlot = (index: number, value: string | null) => {
    const next = [...selected];
    next[index] = value;
    setSelected(next);
  };

  const fields: { label: string; render: (inst: Instructor) => React.ReactNode }[] = [
    { label: "Price/hr", render: (i) => <span className="font-display text-lg font-bold text-primary">£{i.price}</span> },
    { label: "Rating", render: (i) => i.rating > 0 ? <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-primary text-primary" /> {i.rating}</span> : <span className="text-muted-foreground">—</span> },
    { label: "Reviews", render: (i) => <span>{i.reviews}</span> },
    { label: "Pass Rate", render: (i) => <span>{i.passRate}</span> },
    { label: "Transmission", render: (i) => <Badge variant="secondary">{i.transmission}</Badge> },
    { label: "Car", render: (i) => <span>{i.car || "—"}</span> },
    { label: "Areas", render: (i) => <span className="text-xs">{i.areas.join(", ")}</span> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 pt-24 pb-16 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            <GitCompare className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Side by Side</span>
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Compare Instructors</h1>
          <p className="text-muted-foreground mb-8">Select up to 3 instructors to compare side by side.</p>

          {instructors.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No instructors available to compare.</p>
          ) : (
            <>
              {/* Selector row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="rounded-xl border border-border bg-card-gradient p-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Instructor {idx + 1}</p>
                    <Select value={selected[idx] || ""} onValueChange={(v) => setSlot(idx, v || null)}>
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select instructor" />
                      </SelectTrigger>
                      <SelectContent>
                        {instructors
                          .filter((i) => !selected.includes(i.id) || i.id === selected[idx])
                          .map((i) => (
                            <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {selected[idx] && (
                      <Button variant="ghost" size="sm" className="mt-2 text-xs text-muted-foreground" onClick={() => setSlot(idx, null)}>
                        <X className="h-3 w-3 mr-1" /> Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Comparison table */}
              {compared.some(Boolean) && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="grid grid-cols-[140px_1fr_1fr_1fr] bg-secondary/40">
                    <div className="p-3 text-xs font-medium text-muted-foreground uppercase">Field</div>
                    {compared.map((inst, i) => (
                      <div key={i} className="p-3 text-center border-l border-border">
                        {inst ? (
                          <div>
                            <p className="font-display font-semibold text-sm">{inst.name}</p>
                            <Link to={`/instructor/db-${inst.id}`} className="text-[10px] text-primary hover:underline">View Profile</Link>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">—</p>
                        )}
                      </div>
                    ))}
                  </div>
                  {fields.map((field) => (
                    <div key={field.label} className="grid grid-cols-[140px_1fr_1fr_1fr] border-t border-border">
                      <div className="p-3 text-xs font-medium text-muted-foreground">{field.label}</div>
                      {compared.map((inst, i) => (
                        <div key={i} className="p-3 text-center text-sm border-l border-border flex items-center justify-center">
                          {inst ? field.render(inst) : <span className="text-muted-foreground">—</span>}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default CompareInstructors;
