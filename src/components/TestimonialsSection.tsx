import { Star, Quote } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  { name: "Priya Patel", location: "London", text: "Found an amazing instructor within minutes. Passed first time after just 20 hours of lessons.", rating: 5 },
  { name: "Tom Edwards", location: "Manchester", text: "Transparent pricing and genuine reviews helped me make the right choice. Brilliant platform.", rating: 5 },
  { name: "Fatima Al-Hassan", location: "Birmingham", text: "The detailed reviews helped me find the most patient instructor. Cannot recommend enough.", rating: 5 },
];

const TestimonialsSection = () => (
  <section className="py-20 sm:py-24 lg:py-28 bg-secondary">
    <div className="max-w-7xl mx-auto px-6 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-2xl mx-auto mb-14"
      >
        <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">Testimonials</p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
          Trusted by thousands of learners
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="bg-background border border-border rounded-2xl p-6 flex flex-col hover:shadow-card-hover transition-shadow"
          >
            <Quote className="h-8 w-8 text-primary/20 mb-4" />
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed flex-1 mb-5">"{t.text}"</p>
            <div className="flex items-center gap-3 pt-4 border-t border-border">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                {t.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.location}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
