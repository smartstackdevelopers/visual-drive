import { LazyMotion, domAnimation, m } from "framer-motion";
import { Shield, FileText } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";

const sections = [
  { title: "1. Information We Collect", body: "We collect information you provide directly to us, such as your name, email address, and location when you create an account, book a lesson, or contact us. We also collect usage data automatically, including pages visited, search queries, and device information." },
  { title: "2. How We Use Your Information", body: "We use your information to provide and improve our services, match you with driving instructors, process bookings, send transactional emails, and ensure the security of our platform. We never sell your personal data to third parties." },
  { title: "3. Data Sharing", body: "We share your information only with the driving instructors you choose to book with, payment processors to handle transactions, and as required by law. Instructors only see the information necessary to conduct your lesson." },
  { title: "4. Data Security", body: "We implement industry-standard security measures including encryption, secure servers, and regular security audits to protect your personal information. However, no method of transmission over the internet is 100% secure." },
  { title: "5. Your Rights", body: "Under UK GDPR, you have the right to access, correct, delete, or export your personal data at any time. You can also withdraw consent for marketing communications. To exercise these rights, contact us at privacy@visualdrive.co.uk." },
  { title: "6. Cookies", body: "We use essential cookies for site functionality and optional analytics cookies to understand usage patterns. You can manage your cookie preferences through your browser settings at any time." },
  { title: "7. Contact", body: "For any privacy-related questions, please contact our Data Protection Officer at privacy@visualdrive.co.uk or write to us at 71-75 Shelton Street, London, WC2H 9JQ." },
];

const Privacy = () => {
  useSEO({
    title: "Privacy Policy",
    description: "Read Visual Drive's privacy policy. Learn how we collect, use, and protect your personal data under UK GDPR.",
    path: "/privacy",
    breadcrumbs: [{ name: "Privacy Policy", path: "/privacy" }],
    ogImage: "https://visualdrive.co.uk/og/og-privacy.jpg",
  });

  return (
  <LazyMotion features={domAnimation}>
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <PageHero
          eyebrow="Legal"
          eyebrowIcon={Shield}
          title={<>Privacy <span className="italic font-medium text-accent">Policy</span></>}
          subtitle="Last updated: 1 March 2026 · UK GDPR compliant"
        />
        <section className="container mx-auto px-5 sm:px-6 lg:px-12 pb-24 pt-12">
          <div className="grid lg:grid-cols-[260px_1fr] gap-10 max-w-6xl mx-auto">
            <aside className="lg:sticky lg:top-28 lg:self-start hidden lg:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground mb-4 flex items-center gap-2"><FileText className="h-3 w-3" /> Contents</p>
              <nav className="space-y-1.5 border-l border-border/60 pl-4">
                {sections.map((s, i) => (
                  <a key={i} href={`#section-${i}`} className="block text-[13px] text-muted-foreground hover:text-primary transition-colors leading-snug">{s.title}</a>
                ))}
              </nav>
            </aside>
            <div className="relative rounded-3xl border border-border/60 bg-card shadow-[0_30px_80px_-60px_hsl(var(--primary)/0.35)] p-7 sm:p-10 space-y-8">
              {sections.map((s, i) => (
                <m.section
                  key={i}
                  id={`section-${i}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "120px" }}
                  transition={{ delay: i * 0.03 }}
                  className="scroll-mt-24 border-b border-border/50 last:border-b-0 pb-7 last:pb-0"
                >
                  <h2 className="font-display text-lg sm:text-xl font-semibold mb-2.5 text-foreground tracking-[-0.01em] flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {s.title.replace(/^\d+\.\s*/, "")}
                  </h2>
                  <p className="text-[14.5px] text-muted-foreground leading-relaxed">{s.body}</p>
                </m.section>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  </LazyMotion>
  );
};

export default Privacy;
