import { useState, useEffect, useMemo } from "react";
import { useSEO } from "@/hooks/useSEO";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { BookOpen, Calendar, ArrowRight, Sparkles, Search, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import PageHero from "@/components/PageHero";
import SectionShell from "@/components/section/SectionShell";
import blogHeroBg from "@/assets/features-bg.jpg";
import coverLaunch from "@/assets/blog/launch.jpg";
import coverPassFirst from "@/assets/blog/pass-first-time.jpg";
import coverRoundabouts from "@/assets/blog/roundabouts.jpg";
import coverHighwayCode from "@/assets/blog/highway-code.jpg";
import coverManualAuto from "@/assets/blog/manual-vs-auto.jpg";
import coverParallel from "@/assets/blog/parallel-parking.jpg";
import coverTestNerves from "@/assets/blog/test-nerves.jpg";
import coverMotorway from "@/assets/blog/motorway.jpg";
import coverNight from "@/assets/blog/night-driving.jpg";
import coverLessons from "@/assets/blog/how-many-lessons.jpg";
import coverTheory from "@/assets/blog/theory-test.jpg";
import coverFirstLesson from "@/assets/blog/first-lesson.jpg";
import coverRoadSigns from "@/assets/blog/road-signs.jpg";

interface BlogPost {
  id: string; title: string; slug: string; excerpt: string | null;
  content: string; category: string; cover_image: string | null;
  author_name: string; created_at: string;
}

const STATIC_POSTS: BlogPost[] = [
  { id: "s0", title: "Visual Drive Is Live — The UK's New Driving Instructor Platform", slug: "visual-drive-launch", excerpt: "We're thrilled to announce the official launch of Visual Drive — a free platform connecting learner drivers with verified instructors across the UK.", content: "", category: "news", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-04-10" },
  { id: "s1", title: "10 Tips to Pass Your Driving Test First Time", slug: "pass-first-time", excerpt: "Expert advice from top-rated instructors on how to ace your practical driving test on your first attempt.", content: "", category: "test-prep", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-03-01" },
  { id: "s2", title: "Understanding Roundabouts: A Complete Guide", slug: "roundabouts-guide", excerpt: "Roundabouts are one of the trickiest parts of learning to drive. Here's everything you need to know.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-20" },
  { id: "s3", title: "Highway Code 2026: Key Changes You Need to Know", slug: "highway-code-2026", excerpt: "Stay up to date with the latest Highway Code changes that could affect your theory and practical tests.", content: "", category: "highway-code", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-15" },
  { id: "s4", title: "Manual vs Automatic: Which Should You Learn?", slug: "manual-vs-automatic", excerpt: "Pros and cons of learning in a manual or automatic car, and how it affects your licence.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-10" },
  { id: "s5", title: "Parallel Parking: Step-by-Step Masterclass", slug: "parallel-parking", excerpt: "Break down the parallel parking manoeuvre into simple, repeatable steps you can practice every lesson.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-02-05" },
  { id: "s6", title: "How to Manage Test Day Nerves", slug: "test-day-nerves", excerpt: "Practical strategies for staying calm and focused during your practical driving test.", content: "", category: "test-prep", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-28" },
  { id: "s7", title: "Motorway Driving: What Learners Need to Know", slug: "motorway-driving", excerpt: "Since 2018, learners can take motorway lessons. Here's what to expect and how to stay safe at speed.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-20" },
  { id: "s8", title: "Night Driving Tips for New Drivers", slug: "night-driving", excerpt: "Driving after dark brings unique challenges. Learn how to handle reduced visibility and glare safely.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-15" },
  { id: "s9", title: "How Many Lessons Do You Actually Need?", slug: "how-many-lessons", excerpt: "The DVSA recommends 47 hours of professional tuition. But how many lessons will YOU need? We break it down.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-10" },
  { id: "s10", title: "Theory Test 2026: Everything You Need to Know", slug: "theory-test-guide", excerpt: "A complete guide to the UK theory test — format, pass mark, booking, and the best way to revise.", content: "", category: "test-prep", cover_image: null, author_name: "Visual Drive Team", created_at: "2026-01-05" },
  { id: "s11", title: "What Happens on Your First Driving Lesson?", slug: "first-lesson", excerpt: "Nervous about lesson one? Here's exactly what to expect, from cockpit drill to moving off.", content: "", category: "tips", cover_image: null, author_name: "Visual Drive Team", created_at: "2025-12-28" },
  { id: "s12", title: "Road Signs Every Learner Must Know", slug: "road-signs-guide", excerpt: "From speed limits to warning signs — the essential road signs that come up in theory and practical tests.", content: "", category: "highway-code", cover_image: null, author_name: "Visual Drive Team", created_at: "2025-12-20" },
];

const CATEGORIES = [
  { value: "all", label: "All posts" },
  { value: "news", label: "News" },
  { value: "tips", label: "Driving tips" },
  { value: "test-prep", label: "Test prep" },
  { value: "highway-code", label: "Highway Code" },
];

const SLUG_COVERS: Record<string, string> = {
  "visual-drive-launch": coverLaunch,
  "pass-first-time": coverPassFirst,
  "roundabouts-guide": coverRoundabouts,
  "highway-code-2026": coverHighwayCode,
  "manual-vs-automatic": coverManualAuto,
  "parallel-parking": coverParallel,
  "test-day-nerves": coverTestNerves,
  "motorway-driving": coverMotorway,
  "night-driving": coverNight,
  "how-many-lessons": coverLessons,
  "theory-test-guide": coverTheory,
  "first-lesson": coverFirstLesson,
  "road-signs-guide": coverRoadSigns,
};
const FALLBACK_POOL = [coverLaunch, coverPassFirst, coverRoundabouts, coverHighwayCode, coverManualAuto, coverParallel, coverTestNerves, coverMotorway, coverNight, coverLessons, coverTheory, coverFirstLesson, coverRoadSigns];
const hashStr = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const coverFor = (p: BlogPost) => p.cover_image || SLUG_COVERS[p.slug] || FALLBACK_POOL[hashStr(p.slug) % FALLBACK_POOL.length];

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>(STATIC_POSTS);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  useSEO({
    title: "Blog — Driving Tips, Guides & News",
    description: "Expert driving tips, theory test guides, and UK motoring news. Everything learner drivers and instructors need to stay informed.",
    path: "/blog",
    breadcrumbs: [{ name: "Blog", path: "/blog" }],
    ogImage: "https://visualdrive.co.uk/og/og-blog.jpg",
  });

  useEffect(() => {
    const fetchPosts = async () => {
      const { data } = await supabase.from("blog_posts").select("*").eq("published", true).order("created_at", { ascending: false });
      if (data && data.length > 0) setPosts([...data, ...STATIC_POSTS]);
    };
    fetchPosts();
  }, []);

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: posts.length };
    posts.forEach((p) => { m[p.category] = (m[p.category] || 0) + 1; });
    return m;
  }, [posts]);

  const filtered = useMemo(() => {
    let f = category === "all" ? posts : posts.filter((p) => p.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      f = f.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt?.toLowerCase().includes(q));
    }
    return f;
  }, [posts, category, query]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  const catLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label || v;
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <LazyMotion features={domAnimation}>
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <PageHero
          eyebrow="Resources"
          eyebrowIcon={BookOpen}
          title={<>Stories, guides & <span className="italic font-medium text-[hsl(45_95%_55%)]">test prep</span></>}
          subtitle="Everything you need to pass first time — written by instructors, not algorithms."
          backgroundImage={blogHeroBg}
        >
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles…"
              className="pl-11 h-12 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60 focus-visible:ring-white/40"
            />
          </div>
        </PageHero>

        {/* Category chips */}
        <section className="border-b border-border/60 sticky top-16 bg-background/95 backdrop-blur z-30">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4 flex gap-2 overflow-x-auto scrollbar-none">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`shrink-0 px-5 py-2 rounded-full text-sm font-semibold transition-all inline-flex items-center gap-2 ${
                  category === c.value
                    ? "bg-foreground text-background shadow-sm"
                    : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {c.label}
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${category === c.value ? "bg-background/20 text-background" : "bg-background text-muted-foreground"}`}>
                  {counts[c.value] || 0}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Featured + grid */}
        <SectionShell>
          <div className="max-w-6xl mx-auto">
            {featured && (
              <m.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
                <Link to={`/blog/${featured.slug}`} className="group block">
                  <div className="rounded-3xl border border-border bg-background overflow-hidden hover:border-primary/40 hover:shadow-[0_30px_80px_-40px_hsl(var(--primary)/0.4)] transition-all grid lg:grid-cols-2">
                    {/* Visual */}
                    <div className="relative h-56 lg:h-auto min-h-[260px] overflow-hidden">
                      <img src={coverFor(featured)} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="eager" />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-primary/70 via-primary/30 to-transparent" />
                      <span className="absolute top-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        <Sparkles className="h-3 w-3" /> Featured
                      </span>
                    </div>
                    {/* Body */}
                    <div className="p-7 sm:p-10 flex flex-col justify-center">
                      <div className="flex items-center gap-3 mb-4">
                        <Badge variant="outline" className="text-[10px] border-primary/30 text-primary bg-primary/5">{catLabel(featured.category)}</Badge>
                        <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {fmtDate(featured.created_at)}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl lg:text-[2rem] font-extrabold leading-tight mb-3 text-foreground tracking-[-0.01em] group-hover:text-primary transition-colors">
                        {featured.title}
                      </h2>
                      {featured.excerpt && <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed mb-6">{featured.excerpt}</p>}
                      <div className="flex items-center justify-between pt-5 border-t border-border">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-primary/10 grid place-items-center text-[11px] font-bold text-primary">VD</div>
                          <span className="text-xs font-semibold text-foreground">{featured.author_name}</span>
                        </div>
                        <span className="text-sm font-bold text-primary inline-flex items-center gap-1.5">
                          Read article <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </m.article>
            )}

            {/* Grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {rest.map((post, i) => (
                  <m.article
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  >
                    <Link to={`/blog/${post.slug}`} className="group block h-full">
                      <article className="rounded-2xl border border-border bg-background h-full hover:border-primary/40 hover:shadow-[0_20px_50px_-30px_hsl(var(--primary)/0.3)] transition-all flex flex-col overflow-hidden">
                        {/* Mini cover */}
                        <div className="relative h-40 border-b border-border overflow-hidden bg-secondary">
                          <img src={coverFor(post)} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />
                          <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-background/90 backdrop-blur border border-border px-2.5 py-1 text-[10px] font-semibold text-primary">
                            {catLabel(post.category)}
                          </span>
                        </div>
                        <div className="p-5 flex flex-col flex-1 gap-3">
                          <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                            <Calendar className="h-2.5 w-2.5" /> {fmtDate(post.created_at)}
                          </span>
                          <h3 className="font-display text-[17px] font-bold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
                          {post.excerpt && <p className="text-[13px] text-muted-foreground line-clamp-3 flex-1 leading-relaxed">{post.excerpt}</p>}
                          <div className="flex items-center justify-between pt-3 mt-auto border-t border-border">
                            <span className="text-[11px] text-muted-foreground font-medium">{post.author_name}</span>
                            <span className="text-xs font-bold text-primary inline-flex items-center gap-1">
                              Read <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                            </span>
                          </div>
                        </div>
                      </article>
                    </Link>
                  </m.article>
                ))}
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-20 rounded-3xl border border-dashed border-border">
                <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="font-display text-lg font-semibold text-foreground mb-1">No articles match your search</p>
                <p className="text-sm text-muted-foreground">Try a different keyword or category.</p>
              </div>
            )}
          </div>
        </SectionShell>

        {/* Newsletter CTA */}
        <SectionShell tight bordered={false}>
          <div className="max-w-4xl mx-auto">
            <div className="relative isolate overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary via-primary to-[hsl(220_90%_28%)] p-10 sm:p-14 shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.55)]">
              <div aria-hidden className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/30 blur-[100px]" />
              <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -z-10 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
              <div className="relative z-10 grid sm:grid-cols-[1fr_auto] gap-6 items-center">
                <div>
                  <Mail className="h-6 w-6 text-accent mb-3" />
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-2 tracking-[-0.01em]">Get one driving tip a week</h2>
                  <p className="text-white/75 text-sm sm:text-base">Short, practical, written by instructors. No spam, unsubscribe in one click.</p>
                </div>
                <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 w-full sm:w-auto">
                  <Input type="email" placeholder="you@example.com" className="h-12 rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/60 sm:w-72" />
                  <Button className="h-12 px-6 rounded-full bg-white text-primary hover:bg-white/90 font-bold whitespace-nowrap">Subscribe</Button>
                </form>
              </div>
            </div>
          </div>
        </SectionShell>
      </main>
      <Footer />
    </div>
    </LazyMotion>
  );
};

export default Blog;
