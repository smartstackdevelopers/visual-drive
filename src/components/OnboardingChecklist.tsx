import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, ChevronDown, ChevronUp, User, CalendarDays, Globe, CreditCard, FileText, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface OnboardingChecklistProps {
  profile: any;
  hasAvailability: boolean;
  hasBookings: boolean;
  isSubscribed: boolean;
  onNavigate: (section: string) => void;
}

const OnboardingChecklist = ({ profile, hasAvailability, hasBookings, isSubscribed, onNavigate }: OnboardingChecklistProps) => {
  const [expanded, setExpanded] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  const steps = [
    {
      id: "profile",
      label: "Complete your profile",
      description: "Add your bio, hourly rate, location, and car details",
      done: !!(profile?.bio && profile?.hourly_rate && profile?.location),
      action: () => onNavigate("profile"),
      icon: User,
    },
    {
      id: "availability",
      label: "Set your availability",
      description: "Let students know when you're free for lessons",
      done: hasAvailability,
      action: () => onNavigate("availability"),
      icon: CalendarDays,
    },
    {
      id: "share",
      label: "Share your profile link",
      description: "Get your unique URL to share with potential students",
      done: !!profile?.custom_slug,
      action: () => onNavigate("profile"),
      icon: Globe,
    },
    {
      id: "subscribe",
      label: "Activate your subscription",
      description: "Go live and start getting found by local learners",
      done: isSubscribed,
      action: () => onNavigate("subscription"),
      icon: CreditCard,
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const progress = Math.round((completedCount / steps.length) * 100);
  const allDone = completedCount === steps.length;

  useEffect(() => {
    const key = `onboarding-dismissed-${profile?.user_id}`;
    if (localStorage.getItem(key) === "true") setDismissed(true);
  }, [profile?.user_id]);

  if (dismissed || allDone) return null;

  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base">Get started on Visual Drive</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {completedCount} of {steps.length} steps complete
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const key = `onboarding-dismissed-${profile?.user_id}`;
                  localStorage.setItem(key, "true");
                  setDismissed(true);
                }}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Dismiss
              </button>
              <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground hover:text-foreground transition-colors">
                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="mt-4">
            <Progress value={progress} className="h-2" />
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-4 space-y-2">
                  {steps.map((step, i) => (
                    <motion.button
                      key={step.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={step.action}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                        step.done ? "bg-primary/5" : "bg-secondary/50 hover:bg-secondary"
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground/30 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${step.done ? "line-through text-muted-foreground" : ""}`}>
                          {step.label}
                        </p>
                        {!step.done && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">{step.description}</p>
                        )}
                      </div>
                      {!step.done && (
                        <span className="text-xs text-primary font-medium shrink-0">Set up →</span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default OnboardingChecklist;
