import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { Star, MapPin, Search, SlidersHorizontal, ArrowUpDown, LayoutGrid, List, Users, ChevronRight, Shield, Building2, Clock, BookOpen, Car, BadgeCheck, Banknote, Headphones, ShieldCheck, CreditCard, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { allInstructors, Instructor } from "@/data/instructors";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import RequestLessonDialog from "@/components/RequestLessonDialog";
import FavoriteButton from "@/components/FavoriteButton";
import VerifiedBadge from "@/components/VerifiedBadge";
import PageHero from "@/components/PageHero";
import findHeroBg from "@/assets/hero-driver.jpg";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";

type SortOption = "rating" | "price-low" | "price-high" | "reviews";

const sortInstructors = (instructors: Instructor[], sort: SortOption) => {
  const sorted = [...instructors];
  switch (sort) {
    case "rating": return sorted.sort((a, b) => b.rating - a.rating);
    case "price-low": return sorted.sort((a, b) => a.price - b.price);
    case "price-high": return sorted.sort((a, b) => b.price - a.price);
    case "reviews": return sorted.sort((a, b) => b.reviews - a.reviews);
    default: return sorted;
  }
};

const FilterPanel = ({
  nameSearch, setNameSearch, location, setLocation, transmission, setTransmission,
  minPrice, setMinPrice, maxPrice, setMaxPrice, minRating, setMinRating,
  gender, setGender,
}: any) => (
  <div className="space-y-4">
    <div>
      <label htmlFor="filter-name" className="text-[11px] font-semibold text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">Instructor Name</label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
        <Input id="filter-name" aria-label="Search by instructor name" placeholder="Search by name" value={nameSearch} onChange={(e: any) => setNameSearch(e.target.value)} className="bg-muted/30 border-border/40 pl-10 h-10 rounded-xl text-sm focus:bg-background transition-colors" />
      </div>
    </div>
    <div>
      <label htmlFor="filter-location" className="text-[11px] font-semibold text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">Location</label>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
        <Input id="filter-location" aria-label="Search by postcode or city" placeholder="Postcode or city" value={location} onChange={(e: any) => setLocation(e.target.value)} className="bg-muted/30 border-border/40 pl-10 h-10 rounded-xl text-sm focus:bg-background transition-colors" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label htmlFor="filter-transmission" className="text-[11px] font-semibold text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">Transmission</label>
        <Select value={transmission} onValueChange={setTransmission}>
          <SelectTrigger id="filter-transmission" aria-label="Filter by transmission" className="bg-muted/30 border-border/40 h-10 rounded-xl text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="manual">Manual</SelectItem>
            <SelectItem value="automatic">Automatic</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label htmlFor="filter-gender" className="text-[11px] font-semibold text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">Gender</label>
        <Select value={gender} onValueChange={setGender}>
          <SelectTrigger id="filter-gender" aria-label="Filter by gender" className="bg-muted/30 border-border/40 h-10 rounded-xl text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="female">Female</SelectItem>
            <SelectItem value="male">Male</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <div>
      <label htmlFor="filter-min-price" className="text-[11px] font-semibold text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">Price per hour (£)</label>
      <div className="flex gap-2">
        <Input id="filter-min-price" aria-label="Minimum price per hour in pounds" placeholder="Min" value={minPrice} onChange={(e: any) => setMinPrice(e.target.value)} className="bg-muted/30 border-border/40 h-10 rounded-xl text-sm focus:bg-background transition-colors" />
        <Input id="filter-max-price" aria-label="Maximum price per hour in pounds" placeholder="Max" value={maxPrice} onChange={(e: any) => setMaxPrice(e.target.value)} className="bg-muted/30 border-border/40 h-10 rounded-xl text-sm focus:bg-background transition-colors" />
      </div>
    </div>
    <div>
      <label htmlFor="filter-min-rating" className="text-[11px] font-semibold text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">Min. rating</label>
      <Select value={minRating} onValueChange={setMinRating}>
        <SelectTrigger id="filter-min-rating" aria-label="Filter by minimum rating" className="bg-muted/30 border-border/40 h-10 rounded-xl text-sm"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="any">Any</SelectItem>
          <SelectItem value="4">4+ stars</SelectItem>
          <SelectItem value="4.5">4.5+ stars</SelectItem>
          <SelectItem value="5">5 stars only</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
);

interface SchoolWithCourses {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  brand_color: string | null;
  courses: {
    id: string;
    title: string;
    description: string | null;
    hours: number;
    price: number;
    transmission_type: string;
    area: string | null;
  }[];
}

const FindInstructors = () => {
  useSEO({
    title: "Find Driving Instructors Near You",
    description: "Compare DVSA-verified driving instructors by price, reviews & availability. Filter by location, transmission type, and rating. Book your first lesson online.",
    path: "/find-instructors",
    breadcrumbs: [{ name: "Find Instructors", path: "/find-instructors" }],
    ogImage: "https://visualdrive.co.uk/og/og-find-instructors.jpg",
  });
  const [searchParams] = useSearchParams();
  const [nameSearch, setNameSearch] = useState(searchParams.get("name") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [transmission, setTransmission] = useState(searchParams.get("transmission") || "any");
  const [gender, setGender] = useState("any");
  const [mobileSearch, setMobileSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("any");
  const [sort, setSort] = useState<SortOption>("rating");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [dbInstructors, setDbInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"instructors" | "schools">("instructors");
  const [schools, setSchools] = useState<SchoolWithCourses[]>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(true);
  const [bookCourseDialog, setBookCourseDialog] = useState<{ school: SchoolWithCourses; course: SchoolWithCourses["courses"][0] } | null>(null);
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Find Driving Instructors Near You | Visual Drive";
    return () => { document.title = "Visual Drive — Find Your Perfect Driving Instructor"; };
  }, []);

  useEffect(() => {
    const fetchPublished = async () => {
      setLoading(true);
      const [profilesRes, reviewsRes] = await Promise.all([
        supabase
          .from("profiles_public").select("*")
          .eq("verification_status", "verified")
          .or(`subscription_active.eq.true,trial_ends_at.gte.${new Date().toISOString()}`),
        supabase.from("reviews").select("instructor_id, rating"),
      ]);

      const data = profilesRes.data;
      const reviewData = reviewsRes.data;

      if (data) {
        const userIdSet = new Set(data.map((p) => p.user_id));
        const statsMap: Record<string, { total: number; count: number }> = {};
        reviewData?.forEach((r) => {
          if (!userIdSet.has(r.instructor_id)) return;
          if (!statsMap[r.instructor_id]) statsMap[r.instructor_id] = { total: 0, count: 0 };
          statsMap[r.instructor_id].total += r.rating;
          statsMap[r.instructor_id].count += 1;
        });
        const mapped: Instructor[] = data.map((p) => {
          const stats = statsMap[p.user_id!];
          const slug = p.custom_slug || `db-${p.user_id}`;
          const postcodes = Array.isArray((p as any).postcodes) ? (p as any).postcodes : [];
          const areaList = [
            ...(p.location ? [p.location] : []),
            ...postcodes,
          ];
          return {
            id: slug, name: p.full_name || "Instructor", school: "",
            transmission: p.transmission_type || "Manual", price: Number(p.hourly_rate) || 30,
            areas: areaList.length > 0 ? areaList : ["UK"],
            rating: stats ? Math.round((stats.total / stats.count) * 10) / 10 : 0,
            reviews: stats?.count || 0, car: p.car_type || "", about: p.bio || "",
            passRate: p.pass_rate ? `${p.pass_rate}%` : "N/A", avatar: p.avatar_url || "", testimonials: [],
            isDbProfile: true, userId: p.user_id, gender: (p as any).gender || undefined,
            evAvailable: Boolean((p as any).ev_available),
          };
        });
        setDbInstructors(mapped as any);
      }
      setLoading(false);
    };
    fetchPublished();
  }, []);

  useEffect(() => {
    const fetchSchools = async () => {
      setSchoolsLoading(true);
      const { data: schoolsData } = await supabase
        .from("driving_schools")
        .select("id, name, description, logo_url, brand_color, website")
        .eq("verification_status", "verified")
        .eq("published", true)
        .or(`subscription_active.eq.true,trial_ends_at.gte.${new Date().toISOString()}`);

      if (schoolsData && schoolsData.length > 0) {
        const schoolIds = schoolsData.map(s => s.id);
        const { data: coursesData } = await supabase
          .from("school_courses")
          .select("id, school_id, title, description, hours, price, transmission_type, area")
          .in("school_id", schoolIds)
          .eq("active", true);

        const coursesBySchool = new Map<string, SchoolWithCourses["courses"]>();
        (coursesData || []).forEach((c: any) => {
          if (!coursesBySchool.has(c.school_id)) coursesBySchool.set(c.school_id, []);
          coursesBySchool.get(c.school_id)!.push(c);
        });

        setSchools(
          schoolsData.map(s => ({ ...s, courses: coursesBySchool.get(s.id) || [] }))
        );
      }
      setSchoolsLoading(false);
    };
    fetchSchools();
  }, []);

  const handleBookCourse = async () => {
    if (!user || !bookCourseDialog) {
      toast({ title: "Please log in to book a course", variant: "destructive" });
      return;
    }
    setBookingSubmitting(true);
    const { data: profile } = await supabase.from("profiles").select("full_name").eq("user_id", user.id).single();
    const { error } = await supabase.from("school_course_bookings").insert({
      course_id: bookCourseDialog.course.id,
      school_id: bookCourseDialog.school.id,
      student_id: user.id,
      student_name: profile?.full_name || user.email || "Student",
      student_email: user.email || "",
      student_phone: bookingPhone || null,
      notes: bookingNotes || null,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Course booked!", description: "The driving school will review your booking and assign an instructor." });
      setBookCourseDialog(null);
      setBookingNotes("");
      setBookingPhone("");
    }
    setBookingSubmitting(false);
  };

  const combined = [...dbInstructors];
  const filtered = sortInstructors(
    combined.filter((inst) => {
      // Mobile combined search: match name OR location
      if (mobileSearch) {
        const q = mobileSearch.toLowerCase();
        const matchesName = inst.name.toLowerCase().includes(q);
        const matchesLocation = inst.areas.some((a) => a.toLowerCase().includes(q));
        if (!matchesName && !matchesLocation) return false;
      }
      // Desktop separate filters
      if (!mobileSearch && nameSearch && !inst.name.toLowerCase().includes(nameSearch.toLowerCase())) return false;
      if (!mobileSearch && location && !inst.areas.some((a) => a.toLowerCase().includes(location.toLowerCase()))) return false;
      if (transmission !== "any" && inst.transmission.toLowerCase() !== transmission) return false;
      if (gender !== "any" && inst.gender && inst.gender !== gender) return false;
      if (minPrice && inst.price < Number(minPrice)) return false;
      if (maxPrice && inst.price > Number(maxPrice)) return false;
      if (minRating !== "any" && inst.rating < Number(minRating)) return false;
      return true;
    }), sort
  );

  const filterProps = { nameSearch, setNameSearch, location, setLocation, transmission, setTransmission, minPrice, setMinPrice, maxPrice, setMaxPrice, minRating, setMinRating, gender, setGender };
  const activeFilterCount = [nameSearch, location, transmission !== "any" ? transmission : "", gender !== "any" ? gender : "", minPrice, maxPrice, minRating !== "any" ? minRating : ""].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <PageHero
          eyebrow="All instructors verified & DBS checked"
          eyebrowIcon={Shield}
          title={<>Find your <span className="italic font-medium text-accent">instructor</span></>}
          subtitle="Compare profiles, read reviews, and book lessons with qualified instructors near you."
          backgroundImage={findHeroBg}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="inline-flex bg-white/10 backdrop-blur-sm border border-white/20 rounded-full p-1">
              <button
                onClick={() => setActiveTab("instructors")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "instructors" ? "bg-white text-primary" : "text-white/80 hover:text-white"}`}
              >
                <Users className="h-3.5 w-3.5 inline mr-1.5" />Instructors
              </button>
              <button
                onClick={() => setActiveTab("schools")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "schools" ? "bg-white text-primary" : "text-white/80 hover:text-white"}`}
              >
                <Building2 className="h-3.5 w-3.5 inline mr-1.5" />Driving Schools
              </button>
            </div>

            {activeTab === "instructors" && (
              <div className="flex gap-2 w-full max-w-md lg:hidden">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <Input
                    placeholder="Search by name or location..."
                    value={mobileSearch}
                    onChange={(e) => setMobileSearch(e.target.value)}
                    className="pl-10 h-11 rounded-full border-white/20 bg-white/10 text-white placeholder:text-white/50"
                  />
                </div>
              </div>
            )}
          </div>
        </PageHero>

        {/* Trust strip — styled like homepage StatsSection */}
        <section className="relative isolate overflow-hidden border-b border-border/60 bg-background py-14 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-primary/[0.06] blur-[140px]" />
          <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-[360px] w-[360px] rounded-full bg-primary/[0.05] blur-[120px]" />

          <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
            <div className="relative isolate grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.25)] sm:grid-cols-2 sm:divide-y-0 sm:[&>*:nth-child(2)]:border-l sm:[&>*:nth-child(2)]:border-white/10 sm:[&>*:nth-child(3)]:border-t sm:[&>*:nth-child(3)]:border-white/10 sm:[&>*:nth-child(4)]:border-l sm:[&>*:nth-child(4)]:border-t sm:[&>*:nth-child(4)]:border-white/10 lg:grid-cols-4 lg:divide-y-0 lg:[&>*]:border-l lg:[&>*]:border-white/10 lg:[&>*]:border-t-0 lg:[&>*:first-child]:border-l-0">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />

              {[
                { num: "01", icon: ShieldCheck, value: "100%", label: "DVSA verified", sub: "Every instructor manually checked before going live." },
                { num: "02", icon: BadgeCheck, value: "78%", label: "Avg pass rate", sub: "Across all listed instructors in the last 12 months." },
                { num: "03", icon: Clock, value: "< 2h", label: "Reply time", sub: "Average response from instructors during work hours." },
                { num: "04", icon: Star, value: "62%", label: "First-time pass", sub: "Of students booking 30+ hours with a listed instructor." },
              ].map((t, i) => (
                <motion.div key={t.label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "120px" }} transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }} className="group relative flex flex-col p-5 transition-colors duration-500 hover:bg-white/[0.04] sm:p-7">
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-white/70 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.32em] tabular-nums text-primary-foreground/50">{t.num}</span>
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-primary-foreground ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-primary group-hover:ring-white">
                      <t.icon className="h-5 w-5" strokeWidth={1.75} />
                      <span aria-hidden className="absolute inset-0 rounded-xl bg-accent/0 blur-md transition-all duration-500 group-hover:bg-accent/40" />
                    </span>
                  </div>
                  <p className="mt-5 font-display text-[2rem] font-semibold leading-none tracking-[-0.035em] text-primary-foreground tabular-nums sm:mt-6 sm:text-[2.75rem]">{t.value}</p>
                  <div className="mt-5 h-px w-7 bg-accent transition-all duration-500 group-hover:w-12" />
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground">{t.label}</p>
                  <p className="mt-1.5 text-[12.5px] leading-[1.55] text-primary-foreground/70">{t.sub}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-6 sm:py-10">
          <div className="container px-4">
            {activeTab === "instructors" ? (
              <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
                {/* Desktop Filters */}
                <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="hidden lg:block w-72 shrink-0">
                  <div className="rounded-2xl border border-border/40 bg-card shadow-sm sticky top-20 overflow-hidden">
                    <div className="bg-gradient-to-r from-primary to-primary/80 px-5 py-3.5 flex items-center justify-between">
                      <h3 className="font-display font-semibold text-sm flex items-center gap-2 text-primary-foreground">
                        <SlidersHorizontal className="h-4 w-4" /> Filters
                      </h3>
                      {activeFilterCount > 0 && (
                        <Badge className="bg-white/20 text-primary-foreground border-0 text-[10px] hover:bg-white/30">
                          {activeFilterCount} active
                        </Badge>
                      )}
                    </div>
                    <div className="p-5">
                      <FilterPanel {...filterProps} />
                      {activeFilterCount > 0 && (
                        <Button variant="outline" size="sm" className="w-full mt-4 text-xs rounded-xl h-9"
                          onClick={() => { setNameSearch(""); setLocation(""); setTransmission("any"); setGender("any"); setMinPrice(""); setMaxPrice(""); setMinRating("any"); }}>
                          Clear all filters
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.aside>

                {/* Results */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">{filtered.length}</span> instructor{filtered.length !== 1 ? "s" : ""} found
                      </p>
                      {activeFilterCount > 0 && (
                        <Badge variant="secondary" className="text-[10px]">{activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button variant="outline" size="sm" className="lg:hidden h-9 gap-1.5 rounded-xl">
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[300px] p-6">
                          <SheetHeader className="mb-6"><SheetTitle className="font-display">Filters</SheetTitle></SheetHeader>
                          <FilterPanel {...filterProps} />
                        </SheetContent>
                      </Sheet>
                      <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                        <SelectTrigger className="h-9 w-[140px] sm:w-[160px] bg-card border-border/50 text-xs rounded-xl">
                          <ArrowUpDown className="h-3 w-3 mr-1.5 text-muted-foreground shrink-0" />
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rating">Highest rated</SelectItem>
                          <SelectItem value="reviews">Most reviews</SelectItem>
                          <SelectItem value="price-low">Price: low → high</SelectItem>
                          <SelectItem value="price-high">Price: high → low</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="hidden sm:flex rounded-xl border border-border/50 overflow-hidden">
                        <button onClick={() => setView("grid")} className={`p-2 transition-colors ${view === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                          <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button onClick={() => setView("list")} className={`p-2 transition-colors ${view === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                          <List className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="rounded-2xl border border-border/50 bg-card/80 p-6 animate-pulse">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="h-14 w-14 rounded-full bg-secondary" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-secondary rounded w-2/3" />
                              <div className="h-3 bg-secondary rounded w-1/2" />
                            </div>
                          </div>
                          <div className="h-3 bg-secondary rounded w-full mb-2" />
                          <div className="h-3 bg-secondary rounded w-3/4" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={view === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-5" : "space-y-4"}>
                      {filtered.map((inst, i) => {
                        const isDb = inst.id.startsWith("db-");
                        const profileLink = `/instructor/${inst.id}`;
                        return view === "grid" ? (
                          <motion.div key={inst.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 + i * 0.03 }}
                            className="group relative rounded-2xl border border-border/60 overflow-hidden bg-background hover:border-primary/30 hover:shadow-xl transition-all duration-300 flex flex-col">
                            {/* Accent bar */}
                            <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/40" />

                            <div className="p-5 sm:p-6 flex flex-col flex-1">
                              {/* Header */}
                              <div className="flex items-start gap-3 sm:gap-4 mb-4">
                                <div className="relative shrink-0">
                                  <Avatar className="h-12 w-12 sm:h-14 sm:w-14 ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                                    {inst.avatar ? (
                                      <AvatarImage src={inst.avatar} alt={inst.name} className="object-cover" />
                                    ) : null}
                                    <AvatarFallback className="bg-primary text-primary-foreground font-bold text-sm">
                                      {inst.name.split(" ").map(n => n[0]).join("")}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="absolute bottom-0 right-0 bg-background rounded-full p-0.5">
                                    <div className="bg-green-500 h-2.5 w-2.5 rounded-full border-2 border-background" />
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h3 className="font-display text-[15px] sm:text-base font-bold truncate">{inst.name}</h3>
                                    {isDb && <VerifiedBadge size="sm" />}
                                  </div>
                                  {inst.school && <p className="text-[11px] text-muted-foreground mt-0.5">{inst.school}</p>}
                                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <MapPin className="h-3 w-3 shrink-0 text-primary/60" />{inst.areas.join(", ")}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end gap-1.5 shrink-0">
                                  <p className="font-display text-xl font-extrabold text-foreground">
                                    £{inst.price}<span className="text-[10px] font-normal text-muted-foreground">/hr</span>
                                  </p>
                                  {isDb && (inst as any).userId && <FavoriteButton instructorId={(inst as any).userId} />}
                                </div>
                              </div>

                              {/* Rating bar */}
                              {inst.rating > 0 && (
                                <div className="flex items-center gap-2 mb-3 bg-muted/50 rounded-lg px-3 py-2">
                                  <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, j) => (
                                      <Star
                                        key={j}
                                        className={`h-3.5 w-3.5 ${
                                          j < Math.floor(inst.rating)
                                            ? "fill-yellow-400 text-yellow-400"
                                            : "fill-muted text-muted"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-sm font-bold text-foreground">{inst.rating}</span>
                                  <span className="text-xs text-muted-foreground">({inst.reviews} reviews)</span>
                                </div>
                              )}

                              {inst.about && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{inst.about}</p>}

                              {/* Tags */}
                              <div className="flex items-center gap-1.5 flex-wrap mb-4">
                                <Badge variant="secondary" className="text-[10px] sm:text-xs h-7 rounded-full px-3 gap-1">
                                  <Car className="h-3 w-3" />{inst.transmission}
                                </Badge>
                                {inst.passRate !== "N/A" && (
                                  <Badge variant="secondary" className="text-[10px] sm:text-xs h-7 rounded-full px-3 gap-1">
                                    <Shield className="h-3 w-3" />{inst.passRate} pass rate
                                  </Badge>
                                )}
                                {inst.car && (
                                  <Badge variant="outline" className="text-[10px] sm:text-xs h-7 rounded-full px-3 text-muted-foreground">
                                    {inst.car}
                                  </Badge>
                                )}
                              </div>

                              {/* CTA */}
                              <div className="flex gap-2 mt-auto pt-4 border-t border-border/50">
                                <Button variant="outline" size="sm" className="flex-1 h-10 text-xs sm:text-sm rounded-full font-semibold" asChild>
                                  <Link to={profileLink}>View Profile</Link>
                                </Button>
                                {isDb ? (
                                  <RequestLessonDialog instructorName={inst.name} instructorUserId={(inst as any).userId} price={inst.price}>
                                    <Button size="sm" className="flex-1 h-10 text-xs sm:text-sm rounded-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-shadow">Book Now</Button>
                                  </RequestLessonDialog>
                                ) : (
                                  <Button size="sm" className="flex-1 h-10 text-xs sm:text-sm rounded-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20" asChild>
                                    <Link to={profileLink}>Book Now</Link>
                                  </Button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          /* List view */
                          <motion.div key={inst.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 + i * 0.02 }}
                            className="group rounded-2xl border border-border/60 bg-background overflow-hidden hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                            <div className="h-0.5 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/40" />
                            <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                              <Avatar className="h-11 w-11 ring-2 ring-primary/20 ring-offset-1 ring-offset-background shrink-0">
                                {inst.avatar ? <AvatarImage src={inst.avatar} alt={inst.name} className="object-cover" /> : null}
                                <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs">
                                  {inst.name.split(" ").map(n => n[0]).join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-display font-bold text-sm sm:text-base">{inst.name}</h3>
                                  {isDb && <VerifiedBadge size="sm" />}
                                  {inst.rating > 0 && (
                                    <span className="flex items-center gap-1 text-xs">
                                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                                      <span className="font-bold">{inst.rating}</span>
                                      <span className="text-muted-foreground">({inst.reviews})</span>
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                                  <MapPin className="h-3 w-3 shrink-0 text-primary/60" /> {inst.areas.join(", ")} · {inst.transmission}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                {inst.passRate !== "N/A" && <Badge variant="secondary" className="text-[10px] rounded-full">{inst.passRate}</Badge>}
                                <p className="font-display text-lg font-extrabold text-foreground">
                                  £{inst.price}<span className="text-xs font-normal text-muted-foreground">/hr</span>
                                </p>
                                {isDb ? (
                                  <RequestLessonDialog instructorName={inst.name} instructorUserId={(inst as any).userId} price={inst.price}>
                                    <Button size="sm" className="h-9 rounded-full font-bold shadow-md shadow-primary/20">Book</Button>
                                  </RequestLessonDialog>
                                ) : (
                                  <Button size="sm" className="h-9 rounded-full font-bold shadow-md shadow-primary/20" asChild>
                                    <Link to={`/instructor/${inst.id}`}>View</Link>
                                  </Button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                  {!loading && filtered.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 rounded-2xl border border-border/50 bg-card/80 mt-4">
                      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                        <Search className="h-8 w-8 text-muted-foreground/40" />
                      </div>
                      <p className="font-display text-lg font-semibold mb-1">No instructors found</p>
                      <p className="text-sm text-muted-foreground mb-4">Try adjusting your filters or searching a different area.</p>
                      <Button variant="outline" size="sm" className="rounded-xl"
                        onClick={() => { setNameSearch(""); setLocation(""); setTransmission("any"); setGender("any"); setMinPrice(""); setMaxPrice(""); setMinRating("any"); }}>
                        Clear all filters
                      </Button>
                    </motion.div>
                  )}
                </div>
              </div>
            ) : (
              /* ══════ SCHOOLS TAB ══════ */
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{schools.length}</span> driving school{schools.length !== 1 ? "s" : ""} with courses
                  </p>
                </div>

                {schoolsLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map(i => (
                      <div key={i} className="rounded-2xl border border-border/50 bg-card/80 p-6 animate-pulse">
                        <div className="h-6 bg-secondary rounded w-1/3 mb-4" />
                        <div className="h-4 bg-secondary rounded w-2/3 mb-3" />
                        <div className="grid grid-cols-2 gap-3">
                          <div className="h-24 bg-secondary rounded-xl" />
                          <div className="h-24 bg-secondary rounded-xl" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : schools.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 rounded-2xl border border-border/50 bg-card/80">
                    <Building2 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="font-display text-lg font-semibold mb-1">No driving schools yet</p>
                    <p className="text-sm text-muted-foreground">Published driving schools will appear here.</p>
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    {schools.map((school, si) => (
                      <motion.div key={school.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.05 }}
                        className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                        <div className="p-5 sm:p-6 border-b border-border/50">
                          <div className="flex items-start gap-3">
                            <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: (school.brand_color || "#6366f1") + "20" }}>
                              {school.logo_url ? (
                                <img src={school.logo_url} alt="" className="h-12 w-12 rounded-xl object-cover" />
                              ) : (
                                <Building2 className="h-6 w-6" style={{ color: school.brand_color || "#6366f1" }} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-display text-lg font-bold">{school.name}</h3>
                              {school.description && <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{school.description}</p>}
                              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                                {(school as any).phone && (
                                  <span className="text-[10px] text-muted-foreground">📞 {(school as any).phone}</span>
                                )}
                                {(school as any).email && (
                                  <span className="text-[10px] text-muted-foreground">✉️ {(school as any).email}</span>
                                )}
                                {(school as any).website && (
                                  <a href={(school as any).website.startsWith("http") ? (school as any).website : `https://${(school as any).website}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary hover:underline">
                                    🌐 Website
                                  </a>
                                )}
                              </div>
                            </div>
                            <Badge variant="secondary" className="ml-auto text-[10px] shrink-0">
                              {school.courses.length} course{school.courses.length !== 1 ? "s" : ""}
                            </Badge>
                          </div>
                        </div>
                        {school.courses.length > 0 ? (
                          <div className="p-5 sm:p-6">
                            <div className="grid gap-3 sm:grid-cols-2">
                              {school.courses.map(course => (
                                <Card key={course.id} className="border-border/50 hover:border-primary/30 hover:shadow-sm transition-all">
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <h4 className="text-sm font-semibold flex-1">{course.title}</h4>
                                      <p className="text-lg font-bold text-primary ml-2">£{course.price}</p>
                                    </div>
                                    {course.description && <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{course.description}</p>}
                                    <div className="flex items-center gap-1.5 flex-wrap mb-3">
                                      <Badge variant="outline" className="text-[9px]"><Clock className="h-2.5 w-2.5 mr-0.5" />{course.hours}h</Badge>
                                      <Badge variant="outline" className="text-[9px]">{course.transmission_type}</Badge>
                                      {course.area && <Badge variant="outline" className="text-[9px]"><MapPin className="h-2.5 w-2.5 mr-0.5" />{course.area}</Badge>}
                                    </div>
                                    <Button size="sm" className="w-full h-8 text-xs rounded-lg" onClick={() => setBookCourseDialog({ school, course })}>
                                      Book This Course
                                    </Button>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="p-5 sm:p-6 text-center">
                            <p className="text-sm text-muted-foreground">No courses listed yet. Contact the school directly for availability.</p>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Book Course Dialog */}
      <Dialog open={!!bookCourseDialog} onOpenChange={(open) => { if (!open) setBookCourseDialog(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Book Course</DialogTitle>
          </DialogHeader>
          {bookCourseDialog && (
            <div className="space-y-4">
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <p className="text-sm font-semibold">{bookCourseDialog.school.name}</p>
                  </div>
                  <h3 className="text-base font-bold">{bookCourseDialog.course.title}</h3>
                  {bookCourseDialog.course.description && <p className="text-xs text-muted-foreground mt-1">{bookCourseDialog.course.description}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-[10px]">{bookCourseDialog.course.hours}h</Badge>
                    <Badge variant="outline" className="text-[10px]">{bookCourseDialog.course.transmission_type}</Badge>
                    {bookCourseDialog.course.area && <Badge variant="outline" className="text-[10px]">{bookCourseDialog.course.area}</Badge>}
                  </div>
                  <p className="text-xl font-bold text-primary mt-3">£{bookCourseDialog.course.price}</p>
                </CardContent>
              </Card>

              {!user ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-3">Please log in to book this course</p>
                  <Button asChild><Link to="/login">Log In</Link></Button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Phone (optional)</label>
                    <Input value={bookingPhone} onChange={e => setBookingPhone(e.target.value)} className="h-9 text-sm mt-1" placeholder="07..." />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
                    <Textarea value={bookingNotes} onChange={e => setBookingNotes(e.target.value)} className="mt-1 text-sm" rows={2} placeholder="Any preferences or requirements..." />
                  </div>
                  <Button className="w-full h-10" onClick={handleBookCourse} disabled={bookingSubmitting}>
                    {bookingSubmitting ? "Booking..." : `Book Course — £${bookCourseDialog.course.price}`}
                  </Button>
                  <p className="text-[10px] text-muted-foreground text-center">The driving school will confirm your booking and assign an instructor.</p>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default FindInstructors;
