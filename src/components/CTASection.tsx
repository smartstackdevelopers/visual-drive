import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { LazyMotion, domAnimation, m } from "framer-motion";

const CTASection = () => (
  <LazyMotion features={domAnimation}>
    <section className="relative isolate overflow-hidden border-y border-border/60 bg-background py-16 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute -left-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-accent/[0.08] blur-3xl" />
      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
        <m.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "120px" }}
          transition={{ duration: 0.55 }}
          className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] px-6 py-12 text-center text-primary-foreground shadow-[0_30px_80px_-20px_hsl(158_84%_37%/0.50),0_0_40px_hsl(152_95%_42%/0.30)] sm:px-14 sm:py-16"
        >
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/30 blur-[80px]" />
          <div aria-hidden className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-accent/20 blur-[80px]" />
          <p className="mx-auto mb-5 inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.32em] text-primary-foreground/75">
            <span className="h-px w-8 bg-primary-foreground/40" />
            Get started
            <span className="h-px w-8 bg-primary-foreground/40" />
          </p>
          <h2 className="mx-auto max-w-2xl text-balance font-display text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-[2.5rem] lg:text-[3rem]">
            Ready to get on the road?
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[14.5px] leading-relaxed text-primary-foreground/80 sm:text-[15.5px]">
            Join thousands of learners and instructors on Visual Drive — the UK's leading platform.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              to="/find-instructors"
              className="group inline-flex items-center justify-center gap-2 bg-white px-8 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-primary transition-all hover:bg-white/90 hover:shadow-[0_14px_40px_-12px_hsl(0_0%_100%/0.4)] sm:text-[12px] sm:tracking-[0.2em]"
            >
              Find Instructors <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 border border-white/30 bg-transparent px-8 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-white/10 sm:text-[12px] sm:tracking-[0.2em]"
            >
              Create Account
            </Link>
          </div>
        </m.div>
      </div>
    </section>
  </LazyMotion>
);

export default CTASection;
