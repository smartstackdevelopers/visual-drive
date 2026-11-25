import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain, ShieldCheck, ArrowLeft, Sparkles, Building2,
  Lock, ArrowRight, Zap, CheckCircle2, ChevronRight
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminAIAutoApprover from "@/components/AdminAIAutoApprover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const AutoApprovalCenter: React.FC = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between flex-wrap gap-4 pt-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/admin" className="hover:text-foreground">Super Admin</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">Autonomous AI Approvals</span>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/admin">
              <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Open Full Super Admin
              </Button>
            </Link>
          </div>
        </div>

        {/* Page Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-r from-emerald-600/15 via-teal-600/10 to-transparent border border-emerald-500/30 p-6 sm:p-8"
        >
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="h-10 w-10 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <Brain className="h-6 w-6" />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                  AI Autonomous Approvals & Operations Center
                </h1>
                <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 text-xs px-2.5 py-0.5 animate-pulse">
                  AUTO-PILOT ACTIVE
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Autonomous policy & verification agent that handles human-grade decisions across VisualDrive 2.0. The agent evaluates ADI instructor badges against 2026 DVSA standards, approves 24h cancellations under Policy POL-CAN-02, and dispatches conflict-free lesson bookings with 0 human delay.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="p-3 rounded-2xl bg-card border border-border/60 text-right text-xs">
                <span className="text-muted-foreground block text-[11px]">System SLA</span>
                <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 block">&lt; 0.9s Decision Latency</span>
                <span className="text-[10px] text-muted-foreground">96.8% Auto-Approval Rate</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Auto-Approver Command Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <AdminAIAutoApprover />
        </motion.div>

        {/* Informational Guidance Cards */}
        <div className="grid md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-card border border-border/60 space-y-2">
            <span className="font-bold text-foreground text-sm flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              1. Instructor ADI Verification
            </span>
            <p className="text-muted-foreground leading-relaxed">
              When an instructor submits their profile, the AI bot cross-references their 6-digit PRN with the UK register, validates clean DBS disclosure, and auto-grants verified badges.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border/60 space-y-2">
            <span className="font-bold text-foreground text-sm flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              2. 24h Refund Guarantee
            </span>
            <p className="text-muted-foreground leading-relaxed">
              Under Policy POL-CAN-02, learners who cancel more than 24 hours in advance receive an immediate, automated 100% refund without waiting for manual staff approval.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border/60 space-y-2">
            <span className="font-bold text-foreground text-sm flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              3. Smart Human Escalation
            </span>
            <p className="text-muted-foreground leading-relaxed">
              If an instructor's DBS is older than 36 months, or if a booking dispute arises, the AI bot flags the anomaly and summons the Super Admin with a pre-written risk brief.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AutoApprovalCenter;
