import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 flex flex-col items-center justify-center min-h-[70vh] text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🚗</span>
          </div>
          <p className="text-8xl font-display font-bold text-primary/20 mb-4">404</p>
          <h1 className="font-display text-3xl font-bold mb-3">Wrong Turn!</h1>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Looks like you've taken a wrong turn. This page doesn't exist or has been moved.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
            <Button size="lg" asChild>
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/find-instructors">Find Instructors</Link>
            </Button>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
