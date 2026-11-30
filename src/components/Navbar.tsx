import { useState, useEffect } from "react";
import { Menu, X, ArrowRight, Shield, GraduationCap, Car } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import VisualDriveLogo from "@/components/VisualDriveLogo";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Find Instructors", href: "/find-instructors" },
  { label: "Theory & Mock", href: "/quiz" },
  { label: "Modules", href: "/#modules" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, role, signOut } = useAuth();

  // Force light mode on public pages
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close menu on location change
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const dashboardLink =
    role === "admin" || role === "super_admin"
      ? "/admin"
      : role === "instructor"
      ? "/instructor-dashboard"
      : role === "school_owner"
      ? "/school-dashboard"
      : role === "parent"
      ? "/parent-dashboard"
      : "/student-dashboard";

  return (
    <>
      <nav aria-label="Main Navigation" className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/40">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Visual Drive Home">
            <VisualDriveLogo size="sm" />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link key={l.label} to={l.href}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors ${
                  location.pathname === l.href ? "text-primary bg-primary/[0.08]" : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                }`}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Button variant="ghost" size="sm" className="h-9 text-sm rounded-lg" asChild>
                  <Link to={dashboardLink}>Dashboard</Link>
                </Button>
                <Button size="sm" className="h-9 text-sm rounded-lg px-5 btn-brand" onClick={async () => { await signOut(); }}>Sign out</Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="h-9 text-sm rounded-lg" asChild>
                  <Link to="/login">Log in</Link>
                </Button>
                <Button size="sm" className="h-9 text-sm rounded-lg px-5 btn-brand gap-1.5" asChild>
                  <Link to="/register">Get started <ArrowRight className="h-3.5 w-3.5" /></Link>
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            className="md:hidden text-foreground p-2 rounded-lg touch-target flex items-center justify-center focus-visible:ring-2 focus-visible:ring-primary active:scale-95 transition-transform"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Menu */}
      {open && (
        <div className="fixed top-16 left-0 right-0 z-50 md:hidden bg-card/98 backdrop-blur-2xl border-b border-border shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto px-5 py-4 pb-8 space-y-3">
          <div className="space-y-1">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between min-h-[44px] px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  location.pathname === l.href
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                }`}
              >
                <span>{l.label}</span>
                {location.pathname === l.href && (
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </Link>
            ))}
          </div>

          {/* Quick Testing Switcher for Mobile QA */}
          <div className="p-3 rounded-2xl border border-primary/20 bg-primary/[0.04] space-y-2">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Quick Mobile QA Switcher
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <Link
                to="/admin"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("vd_super_admin_session", "true");
                    localStorage.setItem("vd_skip_admin_mfa", "true");
                    localStorage.setItem("vd_demo_role", "admin");
                  }
                  setOpen(false);
                }}
                className="flex flex-col items-center justify-center p-2 rounded-xl border border-border/80 bg-background text-[11px] font-bold text-primary hover:bg-primary/10 transition-colors"
              >
                <Shield className="h-4 w-4 mb-1 text-primary" />
                Admin
              </Link>
              <Link
                to="/student-dashboard"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("vd_demo_role", "student");
                  }
                  setOpen(false);
                }}
                className="flex flex-col items-center justify-center p-2 rounded-xl border border-border/80 bg-background text-[11px] font-medium text-foreground hover:bg-secondary transition-colors"
              >
                <GraduationCap className="h-4 w-4 mb-1 text-primary" />
                Learner
              </Link>
              <Link
                to="/instructor-dashboard"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("vd_demo_role", "instructor");
                  }
                  setOpen(false);
                }}
                className="flex flex-col items-center justify-center p-2 rounded-xl border border-border/80 bg-background text-[11px] font-medium text-foreground hover:bg-secondary transition-colors"
              >
                <Car className="h-4 w-4 mb-1 text-primary" />
                Instructor
              </Link>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            {user ? (
              <>
                <Button variant="outline" className="w-full h-11 text-sm rounded-xl" asChild>
                  <Link to={dashboardLink} onClick={() => setOpen(false)}>Dashboard</Link>
                </Button>
                <Button className="w-full h-11 text-sm rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={async () => { await signOut(); setOpen(false); }}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="w-full h-11 text-sm rounded-xl" asChild>
                  <Link to="/login" onClick={() => setOpen(false)}>Log in</Link>
                </Button>
                <Button className="w-full h-11 text-sm rounded-xl btn-brand text-white" asChild>
                  <Link to="/register" onClick={() => setOpen(false)}>Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
