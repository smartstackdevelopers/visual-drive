import { Link } from "react-router-dom";
import { BookOpen, Brain, Target, Trophy, Zap, Clock, BarChart3, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const features = [
  { icon: Brain, title: "800+ Theory Questions", desc: "All 14 DVSA categories with detailed feedback." },
  { icon: Target, title: "Hazard Perception", desc: "14 animated test-style video scenarios." },
  { icon: Zap, title: "Speed Rounds", desc: "60-second timed quiz challenges." },
  { icon: BarChart3, title: "Exam Readiness", desc: "Know exactly when you're ready to pass." },
  { icon: Trophy, title: "Achievements", desc: "Earn badges and track study streaks." },
  { icon: Clock, title: "Smart Revision", desc: "Missed questions resurface automatically." },
  { icon: BookOpen, title: "Highway Code", desc: "Every rule, sign and road marking." },
  { icon: CheckCircle2, title: "Mock History", desc: "Score trends and category breakdowns." },
];

const ForLearnersSection = () => (
  <section className="py-20 sm:py-24 lg:py-28 bg-secondary">
    <div className="max-w-7xl mx-auto px-6 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="lg:flex lg:items-end lg:justify-between mb-12 sm:mb-14"
      >
        <div>
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">For learners</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
            Everything you need to pass
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base mt-2 max-w-md">Free theory practice, verified instructors, and tools to get you test-ready faster.</p>
        </div>
        <div className="hidden lg:flex gap-3 mt-4 lg:mt-0">
          <Button size="lg" className="h-11 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6" asChild>
            <Link to="/quiz">Start Practising <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
            className="bg-background border border-border rounded-xl p-5 hover:shadow-card-hover transition-shadow group"
          >
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/15 transition-colors">
              <f.icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-bold text-sm mb-1 text-foreground">{f.title}</h3>
            <p className="text-[13px] text-muted-foreground leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-3 mt-8 lg:hidden">
        <Button size="lg" className="flex-1 h-11 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full" asChild>
          <Link to="/quiz">Start Practising</Link>
        </Button>
      </div>
    </div>
  </section>
);

export default ForLearnersSection;
