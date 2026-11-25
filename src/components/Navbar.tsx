import { useState, useEffect } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import logoVD from "@/assets/logo-vd-social.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Find Instructors", href: "/find-instructors" },
  { label: "Theory & Mock", href: "/quiz" },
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
    <nav aria-label="Main Navigation" className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/40">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 select-none" aria-label="Visual Drive Home">
          <img src={logoVD} alt="Visual Drive logo" className="h-9 w-9 rounded-xl shadow-glow object-cover" />
          <span className="font-display text-[18px] font-bold tracking-tight text-foreground">Visual Drive</span>
          <span className="hidden sm:inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/25 px-2 py-0.5 rounded-full ml-1">UK</span>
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
          className="md:hidden text-foreground p-2 rounded-lg touch-target flex items-center justify-center focus-visible:ring-2 focus-visible:ring-primary"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-border px-6 pb-4">
          {navLinks.map((l) => (
            <Link key={l.label} to={l.href} onClick={() => setOpen(false)}
              className={`block py-3 text-sm border-b border-border/60 ${location.pathname === l.href ? "text-foreground font-medium" : "text-muted-foreground"}`}>
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-4">
            {user ? (
              <>
                <Button variant="outline" size="sm" className="flex-1 h-10 text-sm rounded-lg" asChild>
                  <Link to={dashboardLink} onClick={() => setOpen(false)}>Dashboard</Link>
                </Button>
                <Button size="sm" className="flex-1 h-10 text-sm rounded-lg bg-primary text-primary-foreground" onClick={async () => { await signOut(); setOpen(false); }}>Sign out</Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" className="flex-1 h-10 text-sm rounded-lg" asChild>
                  <Link to="/login" onClick={() => setOpen(false)}>Log in</Link>
                </Button>
                <Button size="sm" className="flex-1 h-10 text-sm rounded-lg bg-primary text-primary-foreground" asChild>
                  <Link to="/register" onClick={() => setOpen(false)}>Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
