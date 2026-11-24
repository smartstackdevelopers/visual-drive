import { LazyMotion, domAnimation, m } from "framer-motion";
import { Shield, Award, Clock, Users } from "lucide-react";

const badges = [
  { icon: Shield, label: "DVSA Approved" },
  { icon: Award, label: "DBS Checked" },
  { icon: Clock, label: "24/7 Booking" },
  { icon: Users, label: "3,200+ Instructors" },
];

const TrustStrip = () => (
  <LazyMotion features={domAnimation}>
    <section className="border-b border-border/60 bg-background py-10 sm:py-12">
      <div className="container mx-auto px-5 sm:px-6 lg:px-12">
        <m.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "120px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-14"
        >
          {badges.map((b) => (
            <div key={b.label} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <b.icon className="h-4 w-4 text-primary" strokeWidth={1.75} />
              </div>
              <span className="text-sm font-semibold text-foreground">{b.label}</span>
            </div>
          ))}
        </m.div>
      </div>
    </section>
  </LazyMotion>
);

export default TrustStrip;
