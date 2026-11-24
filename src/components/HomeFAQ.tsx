import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Is Visual Drive free for learners?",
    a: "Yes — searching, comparing instructors, and booking lessons is completely free for learners. We only charge instructors who list their profiles.",
  },
  {
    q: "How are instructors verified?",
    a: "Every instructor on Visual Drive must hold a valid DVSA badge and pass a DBS background check before their profile goes live.",
  },
  {
    q: "Can I cancel or reschedule a lesson?",
    a: "Yes. You can cancel or reschedule directly from your dashboard. Each instructor sets their own cancellation policy, which is shown before you book.",
  },
  {
    q: "How does the instructor free trial work?",
    a: "Instructors get 7 days of full access — profile listing, booking management, earnings dashboard — with no credit card required.",
  },
];

const HomeFAQ = () => (
  <section className="py-20 sm:py-24 lg:py-28 bg-secondary">
    <div className="max-w-7xl mx-auto px-6 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-10">
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">FAQ</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight">
            Common Questions
          </h2>
        </div>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="rounded-xl border border-border bg-background px-5 sm:px-6 transition-shadow"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline py-4 text-foreground">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </motion.div>
    </div>
  </section>
);

export default HomeFAQ;
