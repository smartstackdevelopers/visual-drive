import { Link } from "react-router-dom";
import logoVD from "@/assets/logo-vd-social.png";

const footerLinks = {
  Product: [
    { label: "Find Instructors", href: "/find-instructors" },
    { label: "How It Works", href: "/how-it-works" },
    { label: "Pricing", href: "/pricing" },
    { label: "Compare", href: "/compare" },
  ],
  Resources: [
    { label: "Blog", href: "/blog" },
    { label: "Forum", href: "/forum" },
    { label: "Test Centres", href: "/test-centres" },
    { label: "Theory Quiz", href: "/quiz" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
};

const Footer = () => (
  <footer aria-label="Site Footer" role="contentinfo" className="border-t border-border bg-gradient-soft">
    <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-10">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Visual Drive Home">
            <img src={logoVD} alt="Visual Drive logo" className="h-10 w-10 rounded-xl shadow-glow object-cover" />
            <span className="font-display text-[19px] font-bold tracking-tight text-foreground">Visual Drive</span>
          </Link>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mt-5">
            The UK's premium platform for learner drivers, DVSA-verified instructors, and driving schools.
          </p>
          <p className="eyebrow mt-8">— Drive. Pass. Repeat.</p>
        </div>
        {Object.entries(footerLinks).map(([cat, links]) => (
          <div key={cat}>
            <p className="caption-micro mb-5 text-foreground/80">{cat}</p>
            <ul className="space-y-2.5">
              {links.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="divider-gold mb-6" />
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Visual Drive Ltd. All rights reserved.</p>
        <p className="text-xs text-muted-foreground">Made in the United Kingdom 🇬🇧</p>
      </div>
    </div>
  </footer>
);

export default Footer;
