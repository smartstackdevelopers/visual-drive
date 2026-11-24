import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

const AnnouncementBar = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("announcement_dismissed") === "1") setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div className="relative bg-primary text-primary-foreground">
      <div className="container relative mx-auto flex h-11 items-center justify-center px-10">
        <p className="truncate text-center text-sm font-medium tracking-tight sm:text-[15px]">
          Free 7-day trial for instructors — zero commission, ever.{" "}
          <Link to="/register" className="font-semibold underline underline-offset-4 decoration-primary-foreground/60 hover:decoration-primary-foreground">
            Start free
          </Link>
        </p>
        <button
          onClick={() => { sessionStorage.setItem("announcement_dismissed", "1"); setVisible(false); }}
          aria-label="Dismiss announcement"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-primary-foreground/70 transition-colors hover:text-primary-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBar;