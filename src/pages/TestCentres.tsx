import { useState, useMemo } from "react";
import { useSEO } from "@/hooks/useSEO";
import { motion } from "framer-motion";
import { MapPin, Search, TrendingUp, Clock, Star, Navigation, Filter, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TEST_CENTRES, REGIONS } from "@/data/test-centres";
import TestSlotAlerts from "@/components/TestSlotAlerts";
import { useAuth } from "@/contexts/AuthContext";
import testCentreHero from "@/assets/test-centre-hero.jpg";
import { CheckCircle2, BellRing, BookOpen, Sparkles } from "lucide-react";

const TestCentres = () => {
  const { user } = useAuth();
  useSEO({
    title: "UK Driving Test Centres — Find Your Nearest",
    description: "Find your nearest DVSA driving test centre with pass rates, wait times, and directions. Plan ahead and book with confidence.",
    path: "/test-centres",
    breadcrumbs: [{ name: "Test Centres", path: "/test-centres" }],
    ogImage: "https://visualdrive.co.uk/og/og-test-centres.jpg",
  });
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");

  const filtered = useMemo(() =>
    TEST_CENTRES.filter((c) => {
      if (region !== "all" && c.region !== region) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.address.toLowerCase().includes(q);
    }),
    [search, region]
  );

  const getPassRateColor = (rate: number) => {
    if (rate >= 50) return "text-emerald-500 dark:text-emerald-400";
    if (rate >= 40) return "text-amber-500 dark:text-amber-400";
    return "text-destructive";
  };

  const getPassRateBg = (rate: number) => {
    if (rate >= 50) return "bg-emerald-500/10 border-emerald-500/20";
    if (rate >= 40) return "bg-amber-500/10 border-amber-500/20";
    return "bg-destructive/10 border-destructive/20";
  };

  const avgPassRate = useMemo(() => {
    if (filtered.length === 0) return 0;
    return Math.round(filtered.reduce((sum, c) => sum + c.passRate, 0) / filtered.length);
  }, [filtered]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <PageHero
        eyebrow="Find your centre"
        eyebrowIcon={Navigation}
        title={<>UK Driving <span className="italic font-medium text-accent">Test Centres</span></>}
        subtitle={`Browse all ${TEST_CENTRES.length} DVSA test centres with pass rates, wait times, and insider tips to help you prepare.`}
      />

      {/* Feature strip with image */}
      <section className="border-b border-border bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12 sm:py-16 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-gradient-to-br from-primary/15 via-accent/10 to-transparent rounded-[2.5rem] blur-2xl" />
            <div className="relative rounded-3xl overflow-hidden border border-border shadow-card aspect-[16/10]">
              <img
                src={testCentreHero}
                alt="A learner driver passing their UK driving test"
                width={1600}
                height={900}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-4 left-6 bg-background border border-border rounded-2xl shadow-card px-4 py-3 flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">National pass rate</p>
                <p className="text-sm font-bold text-foreground">~48% (DVSA, 2024)</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-5"
          >
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] bg-primary/10 text-primary px-3 py-1.5 rounded-full">
              <Sparkles className="h-3 w-3" /> Pass first time
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground leading-tight">
              Know your centre <span className="italic font-medium text-accent">before test day</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Every centre is different — from tricky junctions to rural roundabouts. Read local tips written by instructors who teach there every week, and find an instructor that knows your route inside out.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-background border border-border">
                <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-foreground">Local route tips</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Insider knowledge for each test centre.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-background border border-border">
                <BellRing className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-foreground">Cancellation alerts</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Sign in to get notified of earlier test slots.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 lg:px-12 py-8 sm:py-10">
        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, region, or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-secondary border-border h-11 rounded-xl"
            />
          </div>
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger className="w-full sm:w-[220px] bg-secondary border-border h-11 rounded-xl">
              <Filter className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="All regions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              {REGIONS.map((r) => (
                <SelectItem key={r} value={r}>{r}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Results count */}
        <p className="text-xs text-muted-foreground mb-5">
          Showing <span className="font-semibold text-foreground">{filtered.length}</span> of {TEST_CENTRES.length} centres
          {region !== "all" && <> in <Badge variant="secondary" className="text-[10px] ml-1">{region}</Badge></>}
        </p>

        {/* Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((centre, i) => (
            <motion.div
              key={centre.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.6) }}
            >
              <Card className="group border-border bg-card hover:shadow-[var(--shadow-card-hover)] hover:border-primary/30 transition-all duration-300 rounded-2xl overflow-hidden h-full">
                <CardContent className="p-5 sm:p-6 flex flex-col h-full">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1 min-w-0">
                      <h2 className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
                        {centre.name}
                      </h2>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" /> {centre.address}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0 rounded-full border-border">
                      {centre.region}
                    </Badge>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${getPassRateBg(centre.passRate)} ${getPassRateColor(centre.passRate)}`}>
                      <TrendingUp className="h-3 w-3" />
                      {centre.passRate}%
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {centre.waitTime}
                    </div>
                  </div>

                  {/* Tips */}
                  <div className="flex-1">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Local Tips</p>
                    <div className="space-y-1">
                      {centre.tips.map((tip, j) => (
                        <p key={j} className="text-xs text-muted-foreground flex items-start gap-1.5 leading-relaxed">
                          <Star className="h-3 w-3 text-primary/60 shrink-0 mt-0.5" /> {tip}
                        </p>
                      ))}
                    </div>
                  </div>
                  {user && (
                    <div className="mt-4 pt-3 border-t border-border/50">
                      <TestSlotAlerts variant="button" initialCentre={centre.name} initialRegion={centre.region} triggerLabel="Alert me for slots" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <div className="h-14 w-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">No test centres match your search.</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search term or region.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TestCentres;
