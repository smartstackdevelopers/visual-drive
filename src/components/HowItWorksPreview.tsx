import { Search, UserCheck, CalendarCheck, Car } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  { icon: Search, num: "01", title: "Search", desc: "Enter your postcode to find local verified instructors near you." },
  { icon: UserCheck, num: "02", title: "Compare", desc: "Read genuine reviews, compare prices and pass rates." },
  { icon: CalendarCheck, num: "03", title: "Book", desc: "Pick a time slot and confirm your lesson online instantly." },
  { icon: Car, num: "04", title: "Drive", desc: "Learn, track your progress and pass your test." },
];

const HowItWorksPreview = () => (
  <section className="py-20 sm:py-24 lg:py-28">
    <div className="max-w-7xl mx-auto px-6 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-2xl mx-auto mb-14 sm:mb-16"
      >
        <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">How it works</p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
          On the road in four simple steps
        </h2>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="text-center lg:text-left"
          >
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto lg:mx-0 mb-4">
              <s.icon className="h-6 w-6 text-primary" />
            </div>
            <span className="text-[11px] font-bold text-primary tracking-widest">{s.num}</span>
            <h3 className="font-bold text-base mt-1 mb-1.5 text-foreground">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksPreview;
