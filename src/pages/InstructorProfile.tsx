import { useState, useEffect, useMemo } from "react";
import { useSEO } from "@/hooks/useSEO";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Star, MapPin, ArrowLeft, Car, Award, MessageSquare, Send, RotateCw, Clock, CheckCircle, Shield, Phone, Calendar, Heart, Share2, Users, Zap, User } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import RequestLessonDialog from "@/components/RequestLessonDialog";
import RecurringBookingDialog from "@/components/RecurringBookingDialog";
import FavoriteButton from "@/components/FavoriteButton";
import VerifiedBadge from "@/components/VerifiedBadge";
import { allInstructors, Instructor } from "@/data/instructors";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  student_name: string;
}

const StarRating = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button key={star} type="button" onClick={() => onChange(star)} className="focus:outline-none">
        <Star
          className={`h-6 w-6 transition-colors ${
            star <= value ? "fill-primary text-primary" : "text-muted-foreground/30"
          }`}
        />
      </button>
    ))}
  </div>
);

const InstructorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbUserId, setDbUserId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [profileMeta, setProfileMeta] = useState<{
    rate_90min?: number;
    rate_120min?: number;
    test_day_fee?: number;
    postcodes?: string[];
    coverage_radius_miles?: number;
    ev_available?: boolean;
  }>({});
  const [lessonPackages, setLessonPackages] = useState<any[]>([]);

  const seoTitle = instructor ? `${instructor.name} — Driving Instructor` : "Driving Instructor";
  const seoDescription = useMemo(() => {
    if (!instructor) return "Find and book driving lessons with top-rated instructors on Visual Drive.";
    const parts = [`Book driving lessons with ${instructor.name}`];
    if (avgRating > 0) parts.push(`★ ${avgRating} rating`);
    if (instructor.passRate !== "N/A") parts.push(`${instructor.passRate} pass rate`);
    parts.push(`${instructor.transmission} • £${instructor.price.toFixed(2)}/hr`);
    if (instructor.areas.length > 0) parts.push(`in ${instructor.areas.join(", ")}`);
    return parts.join(" — ");
  }, [instructor, avgRating]);

  useSEO({
    title: seoTitle,
    description: seoDescription,
    path: `/instructor/${id || ""}`,
    ogType: "profile",
    twitterCard: "summary",
    ogImage: "https://visualdrive.co.uk/og/og-instructor.jpg",
    breadcrumbs: instructor ? [
      { name: "Find Instructors", path: "/find-instructors" },
      { name: instructor.name, path: `/instructor/${id}` },
    ] : undefined,
  });

  const fetchReviews = async (instructorUserId: string) => {
    const { data } = await supabase
      .from("reviews")
      .select("id, rating, comment, created_at, student_id")
      .eq("instructor_id", instructorUserId)
      .order("created_at", { ascending: false });

    if (data && data.length > 0) {
      const studentIds = [...new Set(data.map((r) => r.student_id))];
      const { data: profiles } = await supabase
        .from("profiles_safe")
        .select("user_id, full_name")
        .in("user_id", studentIds);

      const nameMap: Record<string, string> = {};
      profiles?.forEach((p) => {
        nameMap[p.user_id] = p.full_name || "Student";
      });

      const mapped: Review[] = data.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        created_at: r.created_at,
        student_name: nameMap[r.student_id] || "Student",
      }));

      setReviews(mapped);
      const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
      setAvgRating(Math.round(avg * 10) / 10);
    }
  };

  useEffect(() => {
    const load = async () => {
      const staticInst = allInstructors.find((i) => i.id === id);
      if (staticInst) {
        setInstructor(staticInst);
        setLoading(false);
        return;
      }

      if (id?.startsWith("db-")) {
        const userId = id.replace("db-", "");
        const { data } = await supabase
          .from("profiles_public")
          .select("*")
          .eq("user_id", userId)
          .single();

        if (data) {
          const p = data as any;
          setDbUserId(p.user_id!);
          setProfileMeta({
            rate_90min: p.rate_90min ? Number(p.rate_90min) : undefined,
            rate_120min: p.rate_120min ? Number(p.rate_120min) : undefined,
            test_day_fee: p.test_day_fee ? Number(p.test_day_fee) : undefined,
            postcodes: Array.isArray(p.postcodes) ? p.postcodes : [],
            coverage_radius_miles: p.coverage_radius_miles ? Number(p.coverage_radius_miles) : undefined,
            ev_available: Boolean(p.ev_available),
          });

          // Fetch active packages
          apiClient.instructor.getPackages(p.user_id).then((pkgRes) => {
            if (pkgRes.success && pkgRes.data) {
              setLessonPackages(pkgRes.data.filter((pk: any) => pk.is_active));
            }
          });

          setInstructor({
            id: `db-${p.user_id}`,
            name: p.full_name || "Instructor",
            school: "",
            transmission: p.transmission_type || "Manual",
            price: Number(p.hourly_rate) || 30,
            areas: p.location ? [p.location] : ["UK"],
            rating: 0,
            reviews: 0,
            car: p.car_type || "",
            about: p.bio || "",
            passRate: p.pass_rate ? `${p.pass_rate}%` : "N/A",
            avatar: "",
            gender: p.gender as "male" | "female" | "other" | undefined,
            testimonials: [],
          });
          await fetchReviews(p.user_id!);
          setLoading(false);
          return;
        }
      }

      if (id && !id.startsWith("db-")) {
        const { data } = await supabase
          .from("profiles_public")
          .select("*")
          .eq("custom_slug", id)
          .single();

        if (data) {
          const p = data as any;
          setDbUserId(p.user_id!);
          setProfileMeta({
            rate_90min: p.rate_90min ? Number(p.rate_90min) : undefined,
            rate_120min: p.rate_120min ? Number(p.rate_120min) : undefined,
            test_day_fee: p.test_day_fee ? Number(p.test_day_fee) : undefined,
            postcodes: Array.isArray(p.postcodes) ? p.postcodes : [],
            coverage_radius_miles: p.coverage_radius_miles ? Number(p.coverage_radius_miles) : undefined,
            ev_available: Boolean(p.ev_available),
          });

          // Fetch active packages
          apiClient.instructor.getPackages(p.user_id).then((pkgRes) => {
            if (pkgRes.success && pkgRes.data) {
              setLessonPackages(pkgRes.data.filter((pk: any) => pk.is_active));
            }
          });

          setInstructor({
            id: `db-${p.user_id}`,
            name: p.full_name || "Instructor",
            school: "",
            transmission: p.transmission_type || "Manual",
            price: Number(p.hourly_rate) || 30,
            areas: p.location ? [p.location] : ["UK"],
            rating: 0,
            reviews: 0,
            car: p.car_type || "",
            about: p.bio || "",
            passRate: p.pass_rate ? `${p.pass_rate}%` : "N/A",
            avatar: "",
            gender: p.gender as "male" | "female" | "other" | undefined,
            testimonials: [],
          });
          await fetchReviews(p.user_id!);
          setLoading(false);
          return;
        }
      }

      setLoading(false);
    };
    load();
  }, [id]);

  const handleSubmitReview = async () => {
    if (!user || !dbUserId) return;
    setSubmitting(true);
    const { error } = await supabase.from("reviews").insert({
      instructor_id: dbUserId,
      student_id: user.id,
      rating: reviewRating,
      comment: reviewComment.trim() || null,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Review submitted!", description: "Thanks for your feedback." });
      setReviewComment("");
      setReviewRating(5);
      await fetchReviews(dbUserId);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container px-4 pt-24 pb-16 flex justify-center">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!instructor) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container px-4 pt-24 pb-16 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Instructor not found</h1>
          <Button asChild>
            <Link to="/find-instructors">Back to search</Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const initials = instructor.name.split(" ").map((n) => n[0]).join("");
  const isDb = instructor.id.startsWith("db-");
  const displayRating = isDb ? avgRating : instructor.rating;
  const displayReviewCount = isDb ? reviews.length : instructor.reviews;
  const canReview = user && role === "student" && isDb && dbUserId !== user.id;


  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-20 pb-28 sm:pb-16">
        {/* Hero banner */}
        <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-b border-border">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.08),transparent_70%)]" />
          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <Link
              to="/find-instructors"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
            >
              <ArrowLeft className="h-4 w-4" /> Back to search
            </Link>

            <div className="flex flex-col sm:flex-row gap-5 sm:gap-8 items-start">
              {/* Avatar */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="h-24 w-24 sm:h-32 sm:w-32 shrink-0 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg ring-4 ring-background"
              >
                <span className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground">{initials}</span>
              </motion.div>

              {/* Name & key info */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex-1 min-w-0"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground">{instructor.name}</h1>
                  {isDb && <VerifiedBadge size="lg" />}
                </div>
                {instructor.school && (
                  <p className="text-sm text-muted-foreground mt-0.5">{instructor.school}</p>
                )}

                {/* Rating inline */}
                {displayRating > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < Math.round(displayRating) ? "fill-primary text-primary" : "text-muted-foreground/20"}`}
                        />
                      ))}
                    </div>
                    <span className="font-display font-bold text-sm">{displayRating}</span>
                    <span className="text-sm text-muted-foreground">({displayReviewCount} review{displayReviewCount !== 1 ? "s" : ""})</span>
                  </div>
                )}

                {/* Location badges */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {instructor.areas.map((area) => (
                    <Badge key={area} variant="secondary" className="gap-1 text-xs font-medium">
                      <MapPin className="h-3 w-3" /> {area}
                    </Badge>
                  ))}
                </div>
              </motion.div>

              {/* Price card - desktop */}
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="hidden sm:flex flex-col items-end gap-2"
              >
                <div className="text-right">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Per hour</p>
                  <p className="font-display text-4xl font-extrabold text-primary">£{instructor.price.toFixed(2)}</p>
                </div>
                {isDb && dbUserId && (
                  <FavoriteButton instructorId={dbUserId} variant="button" />
                )}
              </motion.div>
            </div>

            {/* Mobile price */}
            <div className="sm:hidden flex items-center justify-between mt-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Per hour</p>
                <p className="font-display text-3xl font-extrabold text-primary">£{instructor.price.toFixed(2)}</p>
              </div>
              {isDb && dbUserId && (
                <FavoriteButton instructorId={dbUserId} variant="button" />
              )}
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">

            {/* Left column — main content */}
            <div className="lg:col-span-2 space-y-5">

              {/* Stats strip */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3"
              >
                {instructor.passRate !== "N/A" && (
                  <div className="rounded-2xl bg-secondary/60 border border-border p-4 text-center">
                    <Award className="h-5 w-5 text-primary mx-auto mb-1.5" />
                    <p className="font-display text-lg font-bold">{instructor.passRate}</p>
                    <p className="text-[11px] text-muted-foreground">Pass rate</p>
                  </div>
                )}
                <div className="rounded-2xl bg-secondary/60 border border-border p-4 text-center">
                  <Car className="h-5 w-5 text-primary mx-auto mb-1.5" />
                  <p className="font-display text-lg font-bold">{instructor.transmission}</p>
                  <p className="text-[11px] text-muted-foreground">{instructor.car || "Vehicle"}</p>
                </div>
                <div className="rounded-2xl bg-secondary/60 border border-border p-4 text-center">
                  <Clock className="h-5 w-5 text-primary mx-auto mb-1.5" />
                  <p className="font-display text-lg font-bold">1-2 hrs</p>
                  <p className="text-[11px] text-muted-foreground">Lesson length</p>
                </div>
                {instructor.gender && (
                  <div className="rounded-2xl bg-secondary/60 border border-border p-4 text-center">
                    <User className="h-5 w-5 text-primary mx-auto mb-1.5" />
                    <p className="font-display text-lg font-bold capitalize">{instructor.gender}</p>
                    <p className="text-[11px] text-muted-foreground">Instructor</p>
                  </div>
                )}
              </motion.div>

              {/* About */}
              {instructor.about && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="rounded-2xl border border-border bg-card p-5 sm:p-6"
                >
                  <h2 className="font-display text-lg font-bold mb-3 flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    About {instructor.name.split(" ")[0]}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{instructor.about}</p>
                </motion.div>
              )}

              {/* Trust badges */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="grid grid-cols-2 gap-3"
              >
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">DBS Checked</p>
                    <p className="text-xs text-muted-foreground">Background verified</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">DVSA Approved</p>
                    <p className="text-xs text-muted-foreground">Licensed instructor</p>
                  </div>
                </div>
              </motion.div>

              {/* Reviews section */}
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg sm:text-xl font-bold">Reviews</h2>
                  {displayReviewCount > 0 && (
                    <span className="text-sm text-muted-foreground">{displayReviewCount} review{displayReviewCount !== 1 ? "s" : ""}</span>
                  )}
                </div>

                {canReview && (
                  <div className="rounded-2xl border border-border bg-card p-5 mb-4">
                    <h3 className="font-display font-semibold text-sm mb-3">Leave a Review</h3>
                    <StarRating value={reviewRating} onChange={setReviewRating} />
                    <Textarea
                      placeholder="Share your experience with this instructor..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="bg-secondary border-border mt-3"
                      rows={3}
                    />
                    <Button onClick={handleSubmitReview} disabled={submitting} size="sm" className="mt-3">
                      {submitting ? "Submitting..." : "Submit Review"}
                    </Button>
                  </div>
                )}

                {reviews.length > 0 && (
                  <div className="space-y-3">
                    {reviews.map((r) => (
                      <div key={r.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {r.student_name.split(" ").map((n) => n[0]).join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-sm truncate">{r.student_name}</p>
                              <span className="text-xs text-muted-foreground shrink-0">
                                {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                              </span>
                            </div>
                            <div className="flex items-center gap-0.5 mt-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-primary text-primary" : "text-muted-foreground/20"}`} />
                              ))}
                            </div>
                            {r.comment && <p className="text-sm text-muted-foreground leading-relaxed mt-2">{r.comment}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {instructor.testimonials.length > 0 && (
                  <div className="space-y-3 mt-3">
                    {instructor.testimonials.map((t, i) => (
                      <div key={i} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {t.name.split(" ").map((n) => n[0]).join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-semibold text-sm truncate">{t.name}</p>
                              <span className="text-xs text-muted-foreground shrink-0">{t.date}</span>
                            </div>
                            <div className="flex items-center gap-0.5 mt-0.5">
                              {Array.from({ length: 5 }).map((_, j) => (
                                <Star key={j} className={`h-3.5 w-3.5 ${j < t.rating ? "fill-primary text-primary" : "text-muted-foreground/20"}`} />
                              ))}
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed mt-2">{t.text}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {reviews.length === 0 && instructor.testimonials.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-border bg-secondary/30 p-8 text-center">
                    <Star className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No reviews yet. Be the first to leave one!</p>
                  </div>
                )}
              </motion.section>
            </div>

            {/* Right column — sticky booking card (desktop) */}
            <div className="hidden lg:block">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="sticky top-24 space-y-4"
              >
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <p className="text-center mb-1">
                    <span className="font-display text-3xl font-extrabold text-primary">£{instructor.price.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground"> / hour</span>
                  </p>

                  {/* Multi-duration rates */}
                  <div className="mt-3 pt-3 border-t border-border/50 text-xs space-y-1.5">
                    <div className="flex justify-between text-muted-foreground">
                      <span>1.5-Hour Lesson:</span>
                      <span className="font-semibold text-foreground font-mono">
                        £{(profileMeta.rate_90min ?? instructor.price * 1.5).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>2-Hour Lesson:</span>
                      <span className="font-semibold text-foreground font-mono">
                        £{(profileMeta.rate_120min ?? instructor.price * 2).toFixed(2)}
                      </span>
                    </div>
                    {profileMeta.test_day_fee && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Test Day Vehicle Hire:</span>
                        <span className="font-semibold text-foreground font-mono">
                          £{profileMeta.test_day_fee.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>

                  {profileMeta.ev_available && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 w-full justify-center">
                      <Zap className="h-3.5 w-3.5 text-emerald-500" /> EV Dual-Control Available
                    </div>
                  )}

                  <div className="space-y-2.5 mt-5">
                    {isDb && dbUserId ? (
                      <RequestLessonDialog instructorName={instructor.name} instructorUserId={dbUserId} price={instructor.price}>
                        <Button className="w-full h-12 text-sm font-bold rounded-xl gap-2">
                          <Calendar className="h-4 w-4" /> Book a Lesson
                        </Button>
                      </RequestLessonDialog>
                    ) : (
                      <RequestLessonDialog instructorName={instructor.name} price={instructor.price}>
                        <Button className="w-full h-12 text-sm font-bold rounded-xl gap-2">
                          <Calendar className="h-4 w-4" /> Book a Lesson
                        </Button>
                      </RequestLessonDialog>
                    )}

                    {isDb && dbUserId && user && role === "student" && (
                      <Button
                        variant="outline"
                        className="w-full h-11 rounded-xl gap-2"
                        onClick={() => setMessageOpen(true)}
                      >
                        <MessageSquare className="h-4 w-4" /> Send Message
                      </Button>
                    )}

                    {isDb && dbUserId && (
                      <RecurringBookingDialog instructorName={instructor.name} instructorUserId={dbUserId} price={instructor.price}>
                        <Button variant="outline" className="w-full h-11 rounded-xl gap-2">
                          <RotateCw className="h-4 w-4" /> Weekly Booking
                        </Button>
                      </RecurringBookingDialog>
                    )}
                  </div>
                </div>

                {/* Lesson Packages Card */}
                {lessonPackages.length > 0 && (
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <h3 className="font-display text-sm font-bold mb-3 flex items-center justify-between">
                      <span>Discount Packages</span>
                      <Badge variant="secondary" className="text-[10px]">Save with Bundles</Badge>
                    </h3>
                    <div className="space-y-2.5">
                      {lessonPackages.map((pkg) => (
                        <div key={pkg.id} className="rounded-xl border border-border/60 p-3 bg-muted/20">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">{pkg.title}</span>
                            <span className="text-xs font-bold text-primary font-mono">£{pkg.price}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {pkg.hours} hours &bull; £{(pkg.price / pkg.hours).toFixed(2)}/hr
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick facts card */}
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h3 className="font-display text-sm font-bold mb-3">Quick Facts</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <Car className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-muted-foreground">{instructor.transmission} • {instructor.car || "Car info TBC"}</span>
                    </div>
                    {instructor.passRate !== "N/A" && (
                      <div className="flex items-center gap-3 text-sm">
                        <Award className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-muted-foreground">{instructor.passRate} pass rate</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-muted-foreground">{instructor.areas.join(", ")}</span>
                    </div>
                    {profileMeta.postcodes && profileMeta.postcodes.length > 0 && (
                      <div className="flex items-start gap-3 text-sm">
                        <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <div>
                          <span className="text-muted-foreground text-xs block mb-1">Teaching Postcodes:</span>
                          <div className="flex flex-wrap gap-1">
                            {profileMeta.postcodes.map((code) => (
                              <Badge key={code} variant="outline" className="text-[10px] font-mono px-1.5 py-0">
                                {code}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-sm">
                      <Shield className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-muted-foreground">DBS checked & DVSA approved</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Mobile sticky bottom CTA */}
        <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-background/95 backdrop-blur-xl border-t border-border px-4 py-3 safe-area-inset-bottom">
          <div className="flex gap-2 max-w-lg mx-auto">
            {isDb && dbUserId ? (
              <RequestLessonDialog instructorName={instructor.name} instructorUserId={dbUserId} price={instructor.price}>
                <Button className="flex-1 h-12 text-sm font-bold rounded-xl gap-2">
                  <Calendar className="h-4 w-4" /> Book Lesson
                </Button>
              </RequestLessonDialog>
            ) : (
              <RequestLessonDialog instructorName={instructor.name} price={instructor.price}>
                <Button className="flex-1 h-12 text-sm font-bold rounded-xl gap-2">
                  <Calendar className="h-4 w-4" /> Book Lesson
                </Button>
              </RequestLessonDialog>
            )}
            {isDb && dbUserId && user && role === "student" && (
              <Button
                variant="outline"
                className="h-12 w-12 rounded-xl shrink-0"
                onClick={() => setMessageOpen(true)}
              >
                <MessageSquare className="h-5 w-5" />
              </Button>
            )}
            {isDb && dbUserId && (
              <RecurringBookingDialog instructorName={instructor.name} instructorUserId={dbUserId} price={instructor.price}>
                <Button variant="outline" className="h-12 w-12 rounded-xl shrink-0">
                  <RotateCw className="h-5 w-5" />
                </Button>
              </RecurringBookingDialog>
            )}
          </div>
        </div>

        {/* Message dialog */}
        <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" /> Message {instructor.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Textarea
                placeholder="Type your message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={4}
                className="bg-secondary border-border"
              />
              <Button
                className="w-full"
                disabled={sendingMessage || !messageText.trim()}
                onClick={async () => {
                  if (!user || !dbUserId || !messageText.trim()) return;
                  setSendingMessage(true);
                  const { error } = await supabase.from("messages").insert({
                    sender_id: user.id,
                    receiver_id: dbUserId,
                    content: messageText.trim(),
                  });
                  if (error) {
                    toast({ title: "Error", description: error.message, variant: "destructive" });
                  } else {
                    toast({ title: "Message sent!", description: `Your message to ${instructor.name} has been delivered.` });
                    supabase.functions.invoke('notify-user', {
                      body: { action: 'notify-message', receiverId: dbUserId, messageContent: messageText.trim() },
                    });
                    setMessageText("");
                    setMessageOpen(false);
                  }
                  setSendingMessage(false);
                }}
              >
                <Send className="h-4 w-4 mr-2" />
                {sendingMessage ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>

      <div className="lg:block hidden">
        <Footer />
      </div>
    </div>
  );
};

export default InstructorProfile;
