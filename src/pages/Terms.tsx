import { LazyMotion, domAnimation, m } from "framer-motion";
import { FileText } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { useSEO } from "@/hooks/useSEO";

const sections = [
  { title: "1. Acceptance of Terms", body: "By accessing or using Visual Drive, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform. We may update these terms from time to time and will notify you of material changes." },
  { title: "2. Use of the Platform", body: "Visual Drive is a driving platform for students, driving instructors and driving schools. We are not a driving school and do not employ instructors directly. We facilitate the connection between learners, independent verified instructors, and partner schools." },
  { title: "3. Account Responsibilities", body: "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must provide accurate, current, and complete information during registration. You must be at least 16 years old to create an account." },
  { title: "4. Bookings & Payments", body: "All lesson bookings are agreements between you and the instructor. Visual Drive facilitates payments but is not responsible for the quality of instruction. Cancellation policies vary by instructor and are displayed on their profile before booking." },
  { title: "5. Instructor Verification", body: "All instructors on Visual Drive are required to hold a valid DVSA badge, current DBS check, and appropriate insurance. While we verify these credentials, we recommend learners independently confirm their instructor's qualifications." },
  { title: "6. Reviews & Content", body: "Users may leave reviews after completed lessons. Reviews must be honest, fair, and based on genuine experiences. We reserve the right to remove reviews that violate our community guidelines or contain inappropriate content." },
  { title: "7. Limitation of Liability", body: "Visual Drive is provided \"as is\" without warranties. We are not liable for any damages arising from your use of the platform or any interactions with instructors. Our total liability shall not exceed the amount you paid to us in the preceding 12 months." },
  { title: "8. Governing Law", body: "These terms are governed by the laws of England and Wales. Any disputes shall be resolved in the courts of England and Wales." },
];

const Terms = () => {
  useSEO({
    title: "Terms of Service",
    description: "Read Visual Drive's terms of service. Understand our platform rules, user responsibilities, and booking policies.",
    path: "/terms",
    breadcrumbs: [{ name: "Terms of Service", path: "/terms" }],
    ogImage: "https://visualdrive.co.uk/og/og-terms.jpg",
  });

  return (
  <LazyMotion features={domAnimation}>
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <PageHero
          eyebrow="Legal"
          eyebrowIcon={FileText}
          title={<>Terms of <span className="italic font-medium text-accent">Service</span></>}
          subtitle="Last updated: 1 March 2026 · Governed by laws of England and Wales"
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

export default Terms;
