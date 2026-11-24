import { LazyMotion, domAnimation, m } from "framer-motion";
import { Mail, MapPin, Phone, MessageSquare, Clock, Headphones, ShieldCheck, Send, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSEO } from "@/hooks/useSEO";
import PageHero from "@/components/PageHero";
import SectionShell from "@/components/section/SectionShell";
import BentoTile from "@/components/section/BentoTile";
import SectionHeader from "@/components/redesign/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import contactSupport from "@/assets/contact-support.jpg";

const contactInfo = [
  { icon: Mail, label: "Email us", value: "hello@visualdrive.co.uk", sub: "Replies within 4 working hours" },
  { icon: Phone, label: "Call us", value: "0800 123 4567", sub: "Mon–Fri · 9am – 6pm GMT" },
  { icon: MapPin, label: "Visit us", value: "71-75 Shelton Street, London WC2H 9JQ", sub: "By appointment only" },
];

const promises = [
  { icon: Clock, title: "Fast response", desc: "Most tickets answered in under 4 hours during business days." },
  { icon: Headphones, title: "Real humans", desc: "No bots, no scripts — our UK team handles every conversation." },
  { icon: ShieldCheck, title: "Your data is safe", desc: "GDPR-compliant. We never share your details with third parties." },
];

const faqs = [
  { q: "How quickly will I get a reply?", a: "Most messages are answered within 4 working hours. Urgent account issues are usually resolved the same day." },
  { q: "Can I get help over the phone?", a: "Yes — call us on 0800 123 4567 Monday to Friday between 9am and 6pm. For after-hours support please email and we'll come back to you first thing." },
  { q: "I'm an instructor — who do I contact?", a: "Use the form and select 'Instructor enquiry' from the topic dropdown. Your message will go directly to our partnerships team." },
  { q: "Do you offer refunds?", a: "Subscriptions cancel from the next billing cycle. If you've been incorrectly charged, email us and we'll resolve it quickly." },
];

const Contact = () => {
  useSEO({
    title: "Contact Us — Get in Touch",
    description: "Have a question about Visual Drive? Get in touch with our team. We're here to help learners and instructors across the UK.",
    path: "/contact",
    breadcrumbs: [{ name: "Contact", path: "/contact" }],
    ogImage: "https://visualdrive.co.uk/og/og-contact.jpg",
  });

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <PageHero
            eyebrow="Contact us"
            eyebrowIcon={MessageSquare}
            title={<>Talk to a <span className="italic font-medium text-accent">real human</span></>}
            subtitle="Questions about lessons, billing, or partnering with us? Our UK-based team usually replies the same working day."
          />

          {/* Promises */}
          <SectionShell>
            <SectionHeader label="Why us" title="Help that" titleAccent="actually helps" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
              {promises.map((p, i) => (
                <BentoTile key={p.title} index={i} total={promises.length}>
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-[hsl(220_90%_28%)] flex items-center justify-center text-white ring-1 ring-inset ring-white/10 mb-4">
                    <p.icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display font-semibold text-base text-foreground tracking-[-0.01em]">{p.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1.5">{p.desc}</p>
                </BentoTile>
              ))}
            </div>
          </SectionShell>

          {/* Form + image */}
          <SectionShell variant="muted">
            <SectionHeader label="Get in touch" title="Send us" titleAccent="a message" />
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-stretch">
              <m.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex flex-col gap-6">
                <div className="relative rounded-3xl overflow-hidden border border-border/70 shadow-[0_30px_80px_-40px_hsl(var(--primary)/0.4)]">
                  <img src={contactSupport} alt="Visual Drive UK support specialist" width={1280} height={960} loading="lazy" className="w-full h-[320px] sm:h-[400px] object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-primary-foreground">
                    <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] bg-white/15 backdrop-blur px-3 py-1.5 rounded-full ring-1 ring-white/20 mb-3">
                      <Sparkles className="h-3 w-3" /> Support team
                    </div>
                    <p className="font-display text-xl font-semibold leading-tight">"We treat every message like it's from a friend learning to drive."</p>
                    <p className="text-xs text-white/80 mt-2">— Sarah, Head of Customer Experience</p>
                  </div>
                </div>
                <div className="grid gap-3">
                  {contactInfo.map((c) => (
                    <div key={c.label} className="group relative flex items-center gap-4 p-4 rounded-2xl border border-border/70 bg-card/40 backdrop-blur-sm hover:border-primary/30 hover:bg-card/70 transition-all">
                      <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-primary to-transparent transition-transform duration-700 group-hover:scale-x-100" />
                      <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-[hsl(220_90%_28%)] flex items-center justify-center text-white ring-1 ring-inset ring-white/10 shrink-0">
                        <c.icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{c.label}</p>
                        <p className="text-sm font-semibold text-foreground truncate">{c.value}</p>
                        <p className="text-xs text-muted-foreground">{c.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </m.div>

              <m.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative rounded-3xl border border-border/70 bg-card/60 backdrop-blur-sm p-7 sm:p-9 shadow-[0_30px_80px_-40px_hsl(var(--primary)/0.4)]">
                <span aria-hidden className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
                <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] bg-primary/10 text-primary px-3 py-1.5 rounded-full mb-4">
                  <Send className="h-3 w-3" /> Send a message
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-2 text-foreground tracking-[-0.02em]">
                  We'd love to <span className="italic font-medium text-accent">hear from you</span>
                </h2>
                <p className="text-sm text-muted-foreground mb-6">Drop us a line below — we'll reply by email.</p>
                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold mb-2 block text-foreground">Name</label>
                      <Input placeholder="Your name" className="bg-background border-border h-11 rounded-xl" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-2 block text-foreground">Email</label>
                      <Input placeholder="you@example.com" type="email" className="bg-background border-border h-11 rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-2 block text-foreground">Topic</label>
                    <Select>
                      <SelectTrigger className="bg-background border-border h-11 rounded-xl"><SelectValue placeholder="Select a topic" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General enquiry</SelectItem>
                        <SelectItem value="support">Account support</SelectItem>
                        <SelectItem value="instructor">Instructor enquiry</SelectItem>
                        <SelectItem value="school">Driving school enquiry</SelectItem>
                        <SelectItem value="feedback">Feedback</SelectItem>
                        <SelectItem value="bug">Report a bug</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-2 block text-foreground">Message</label>
                    <Textarea placeholder="How can we help?" rows={5} className="bg-background border-border resize-none rounded-xl" />
                  </div>
                  <Button className="w-full h-12 text-[15px] font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                    <Send className="h-4 w-4" /> Send message
                  </Button>
                  <p className="text-[11px] text-muted-foreground text-center">
                    By submitting, you agree to our <a href="/privacy" className="underline hover:text-foreground">Privacy Policy</a>.
                  </p>
                </form>
              </m.div>
            </div>
          </SectionShell>

          {/* FAQ */}
          <SectionShell>
            <SectionHeader label="FAQ" title="Common" titleAccent="questions" />
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="space-y-3">
                {faqs.map((f, i) => (
                  <AccordionItem key={i} value={`q-${i}`} className="bg-card border border-border rounded-2xl px-5">
                    <AccordionTrigger className="text-left font-semibold text-sm hover:no-underline py-4">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-4">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </SectionShell>
        </main>
        <Footer />
      </div>
    </LazyMotion>
  );
};

export default Contact;
