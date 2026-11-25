import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, GraduationCap, Car, Shield, BookOpen, Compass, Home } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";

const NotFound = () => {
  const location = useLocation();
  useSEO({
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist. Head back to Visual Drive to find driving instructors and book lessons.",
    path: location.pathname,
    noIndex: true,
    ogImage: "https://visualdrive.co.uk/og/og-404.jpg",
  });

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const quickLinks = [
    { label: "Learner Portal", href: "/student-dashboard", icon: GraduationCap, desc: "Lessons, mock tests, booking" },
    { label: "Instructor Diary", href: "/instructor-dashboard", icon: Car, desc: "Schedule, students, earnings" },
    { label: "Super Admin", href: "/admin", icon: Shield, desc: "Executive platform analytics" },
    { label: "Theory Practice", href: "/quiz", icon: BookOpen, desc: "800+ DVSA questions & mocks" },
    { label: "Find Instructors", href: "/find-instructors", icon: Compass, desc: "Compare DVSA-verified ADIs" },
    { label: "Homepage", href: "/", icon: Home, desc: "Return to the main landing page" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 flex flex-col items-center justify-center min-h-[75vh] py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full mx-auto"
        >
          {/* Luminous Glowing Emerald Badge */}
          <div className="relative inline-flex items-center justify-center mb-6">
            <div className="absolute inset-0 rounded-3xl bg-primary/25 blur-xl pointer-events-none" />
            <div className="relative h-20 w-20 rounded-3xl bg-gradient-to-br from-primary via-emerald-600 to-accent flex items-center justify-center shadow-lg border border-primary/30">
              <span className="text-4xl filter drop-shadow">🚗</span>
            </div>
          </div>

          <p className="text-7xl sm:text-8xl font-black font-display tracking-tight text-primary/25 mb-2">
            404
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground mb-3">
            Wrong Turn!
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg mb-8 max-w-lg mx-auto leading-relaxed">
            The page <code className="px-2 py-0.5 rounded-md bg-secondary text-primary font-mono text-xs">{location.pathname}</code> doesn't exist or has moved. Choose a destination below to get back on track:
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center mb-10">
            <Button size="lg" className="h-12 px-7 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-md shadow-primary/25" asChild>
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-7 rounded-full border-primary/30 text-foreground hover:bg-primary/10 hover:text-primary font-semibold" asChild>
              <Link to="/find-instructors">Find Instructors</Link>
            </Button>
          </div>

          {/* Quick Direct Destination Directory */}
          <div className="mt-8 pt-8 border-t border-border/80">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
              Direct Portals & Modules Directory
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-left">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="group block p-3.5 rounded-2xl border border-primary/15 bg-card/80 hover:bg-primary/5 hover:border-primary/40 transition-all duration-200 shadow-xs"
                >
                  <div className="flex items-center gap-2.5 mb-1">
                    <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <item.icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                      {item.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-1 ml-9">
                    {item.desc}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
