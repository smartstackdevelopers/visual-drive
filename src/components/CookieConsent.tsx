import { useState, useEffect } from "react";
import { m, AnimatePresence, LazyMotion, domAnimation } from "framer-motion";

import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const COOKIE_KEY = "vd-cookie-consent";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_KEY);
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(COOKIE_KEY, "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(COOKIE_KEY, "declined");
    setVisible(false);
    // Disable gtag if present
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any)["ga-disable-AW-18057572047"] = true;
    }
  };

  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence>
        {visible && (
          <m.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[60] p-2 sm:p-6"
          >
            <div className="max-w-lg mx-auto rounded-xl sm:rounded-2xl border border-border bg-card shadow-lg p-3 sm:p-6">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <div className="hidden sm:flex h-10 w-10 rounded-xl bg-primary/10 items-center justify-center shrink-0">
                  <Cookie className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-sm flex items-center gap-2">
                    <Cookie className="h-4 w-4 text-primary sm:hidden" /> We use cookies
                  </h3>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 leading-snug sm:leading-relaxed">
                    We use cookies to improve your experience and analyse site traffic.{" "}
                    <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
                  </p>
                  <div className="flex gap-2 mt-3 sm:mt-4">
                    <Button size="sm" className="h-8 sm:h-9 rounded-lg sm:rounded-xl text-xs font-semibold px-4 sm:px-5" onClick={accept}>
                      Accept All
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 sm:h-9 rounded-lg sm:rounded-xl text-xs font-semibold px-4 sm:px-5" onClick={decline}>
                      Essential Only
                    </Button>
                  </div>
                </div>
                <button onClick={decline} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
};

export default CookieConsent;
