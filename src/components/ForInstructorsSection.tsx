import { Link } from "react-router-dom";
import { PoundSterling, CalendarCheck, Users, BarChart3, Shield, Globe, FileText, Bell, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const features = [
  { icon: PoundSterling, title: "Earnings Dashboard", desc: "Track your revenue at a glance." },
  { icon: CalendarCheck, title: "Smart Availability", desc: "Students see when you're free." },
  { icon: Users, title: "Student Management", desc: "Notes, progress tracking and plans." },
  { icon: BarChart3, title: "Analytics", desc: "Ratings and pass rate insights." },
  { icon: Shield, title: "Verified Badge", desc: "Build instant learner trust." },
  { icon: Globe, title: "Custom Profile Link", desc: "Share your page on social media." },
  { icon: FileText, title: "Lesson Plans", desc: "Structured plans with milestones." },
  { icon: Bell, title: "Instant Notifications", desc: "Booking and message alerts." },
];

const ForInstructorsSection = () => (
  <section className="py-20 sm:py-24 lg:py-28">
    <div className="max-w-7xl mx-auto px-6 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="lg:flex lg:items-end lg:justify-between mb-12 sm:mb-14"
      >
        <div>
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">For instructors</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
            Grow your teaching business
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base mt-2">7-day free trial · No card required · Cancel anytime</p>
        </div>
        <div className="hidden lg:flex gap-3 mt-4 lg:mt-0">
          <Button size="lg" className="h-11 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6" asChild>
            <Link to="/register">Start Free Trial <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
          </Button>
          <Button size="lg" variant="outline" className="h-11 text-sm font-semibold rounded-full px-6" asChild>
            <Link to="/pricing">View Pricing</Link>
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
            className="border border-border rounded-xl p-5 hover:shadow-card-hover transition-shadow bg-background group"
          >
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/15 transition-colors">
              <f.icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-bold text-sm text-foreground mb-1">{f.title}</h3>
            <p className="text-[13px] text-muted-foreground leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-3 mt-8 lg:hidden">
        <Button size="lg" className="flex-1 h-11 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-full" asChild>
          <Link to="/register">Start Free Trial</Link>
        </Button>
        <Button size="lg" variant="outline" className="flex-1 h-11 text-sm rounded-full" asChild>
          <Link to="/pricing">Pricing</Link>
        </Button>
      </div>
    </div>
  </section>
);

export default ForInstructorsSection;
