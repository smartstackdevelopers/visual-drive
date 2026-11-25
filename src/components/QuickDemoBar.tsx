import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, GraduationCap, Car, Building2, Shield,
  BookOpen, ChevronUp, ChevronDown, Compass, Home, X, Eye, Brain, Zap
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export const QuickDemoBar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, role, refreshRole } = useAuth();
  const { toast } = useToast();

  const handleSwitchToAdmin = async () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("vd_super_admin_session", "true");
      localStorage.setItem("vd_skip_admin_mfa", "true");
    }
    await refreshRole();
    toast({
      title: "Super Admin Mode Activated",
      description: "Entering executive management center...",
    });
    navigate("/admin");
  };

  const handleSwitchToStudent = async () => {
    navigate("/student-dashboard");
  };

  const handleSwitchToInstructor = async () => {
    navigate("/instructor-dashboard");
  };

  const handleSwitchToSchool = async () => {
    navigate("/school-dashboard");
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 hidden sm:block select-none">
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="mb-2 p-3 rounded-2xl bg-card/95 backdrop-blur-xl border border-primary/25 shadow-2xl flex flex-col gap-2 min-w-[270px]"
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="flex items-center gap-1.5 text-xs font-bold text-foreground uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> 1-Click Role Switcher
              </span>
              <button
                onClick={() => setCollapsed(true)}
                className="h-5 w-5 rounded-md hover:bg-secondary flex items-center justify-center text-muted-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-xs font-semibold">
              <button
                onClick={handleSwitchToStudent}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.pathname === "/student-dashboard"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 text-foreground border-border/60"
                }`}
              >
                <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1">
                  <span className="block font-bold">Learner Portal</span>
                  <span className="text-[10px] text-muted-foreground block">Lessons, theory, booking</span>
                </div>
              </button>

              <button
                onClick={handleSwitchToInstructor}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.pathname === "/instructor-dashboard"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 text-foreground border-border/60"
                }`}
              >
                <Car className="h-4 w-4 text-emerald-600 shrink-0" />
                <div className="flex-1">
                  <span className="block font-bold">Instructor Diary</span>
                  <span className="text-[10px] text-muted-foreground block">Schedule, students, earnings</span>
                </div>
              </button>

              <button
                onClick={handleSwitchToSchool}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.pathname === "/school-dashboard"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 text-foreground border-border/60"
                }`}
              >
                <Building2 className="h-4 w-4 text-teal-600 shrink-0" />
                <div className="flex-1">
                  <span className="block font-bold">Driving School Fleet</span>
                  <span className="text-[10px] text-muted-foreground block">Multi-instructor management</span>
                </div>
              </button>

              <button
                onClick={handleSwitchToAdmin}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.pathname === "/admin"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 text-foreground border-border/60"
                }`}
              >
                <Shield className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1">
                  <span className="block font-bold">Super Admin Panel</span>
                  <span className="text-[10px] text-muted-foreground block">AI Auto-Approver, Payments, BI</span>
                </div>
              </button>

              <Link
                to="/quiz"
                onClick={() => setCollapsed(true)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.pathname === "/quiz" && !location.search.includes("hazard")
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 text-foreground border-border/60"
                }`}
              >
                <BookOpen className="h-4 w-4 text-emerald-500 shrink-0" />
                <div className="flex-1">
                  <span className="block font-bold">Mock Theory Test</span>
                  <span className="text-[10px] text-muted-foreground block">800+ DVSA questions</span>
                </div>
              </Link>

              <Link
                to="/quiz?mode=hazard-perception"
                onClick={() => setCollapsed(true)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.search.includes("hazard")
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 text-foreground border-border/60"
                }`}
              >
                <Eye className="h-4 w-4 text-teal-500 shrink-0" />
                <div className="flex-1">
                  <span className="block font-bold">Hazard Simulator</span>
                  <span className="text-[10px] text-muted-foreground block">14 DVSA video scenarios</span>
                </div>
              </Link>

              <Link
                to="/auto-approval"
                onClick={() => setCollapsed(true)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left ${
                  location.pathname === "/auto-approval"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-emerald-500/10 hover:bg-emerald-500/20 text-foreground border-emerald-500/30"
                }`}
              >
                <Zap className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 fill-current" />
                <div className="flex-1">
                  <span className="block font-bold text-emerald-700 dark:text-emerald-300">AI Auto-Approvals Agent</span>
                  <span className="text-[10px] text-muted-foreground block">Autonomous queue approvals</span>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setCollapsed(true);
                  window.dispatchEvent(new CustomEvent("open-ai-tutor"));
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all text-left bg-gradient-to-r from-emerald-500/15 to-teal-500/15 hover:from-emerald-500/25 hover:to-teal-500/25 border-emerald-500/40 text-foreground"
              >
                <Brain className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 animate-pulse" />
                <div className="flex-1">
                  <span className="block font-bold text-emerald-700 dark:text-emerald-300">Highway Code AI Tutor</span>
                  <span className="text-[10px] text-muted-foreground block">Voice, quiz & rule lookup</span>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pill Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="h-10 px-3.5 rounded-full bg-card/90 backdrop-blur-md border border-primary/30 text-foreground hover:bg-primary/10 hover:text-primary shadow-lg flex items-center gap-2 text-xs font-bold transition-all"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Fast Portal Switcher
        </span>
        {collapsed ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
      </button>
    </div>
  );
};

export default QuickDemoBar;
