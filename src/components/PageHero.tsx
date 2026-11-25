import { m, LazyMotion, domAnimation } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  eyebrowIcon?: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
  backgroundImage?: string;
}

/**
 * Shared hero used across secondary public pages so they match the
 * homepage's blue-gradient tile aesthetic. White text sits on a real
 * blue gradient (not the light hero-gradient token) for legibility.
 */
const PageHero = ({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  subtitle,
  children,
  align = "center",
  backgroundImage,
}: PageHeroProps) => {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  // Inline SVG noise for a premium film-grain texture
  const grainUrl =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.45 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
  return (
    <LazyMotion features={domAnimation} strict>
      <section className="relative isolate overflow-hidden bg-background pt-24 pb-12 sm:pt-28 sm:pb-16">
        <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
          <div className="relative isolate overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] border border-white/10 bg-gradient-to-br from-[hsl(165_75%_12%)] via-primary to-[hsl(158_85%_22%)] px-5 py-12 shadow-[0_40px_120px_-40px_hsl(var(--primary)/0.6),0_0_50px_hsl(152_95%_42%/0.25),inset_0_1px_0_hsl(0_0%_100%/0.08)] ring-1 ring-inset ring-white/5 sm:px-14 sm:py-24 lg:px-20 lg:py-28">
            {backgroundImage && (
              <>
                <img
                  src={backgroundImage}
                  alt=""
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover opacity-30 mix-blend-luminosity"
                  loading="eager"
                />
                <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[hsl(165_75%_12%)]/90 via-primary/80 to-[hsl(158_85%_22%)]/90" />
              </>
            )}
            {/* glow orbs */}
            <div aria-hidden className="pointer-events-none absolute -left-24 top-1/3 -z-10 h-72 w-72 rounded-full bg-accent/35 blur-[110px]" />
            <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-72 w-72 rounded-full bg-accent/25 blur-[110px]" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(152_95%_45%_/_0.35)_0%,_transparent_55%)]" />
            {/* premium vignette */}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_55%,_hsl(165_75%_10%/0.35)_100%)]" />
            {/* film grain */}
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay" style={{ backgroundImage: grainUrl, backgroundSize: "160px 160px" }} />
            {/* brand hairline accents */}
            <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <m.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={`relative max-w-2xl ${alignClass}`}
            >
              <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white/85 backdrop-blur-md sm:tracking-[0.32em]">
                {EyebrowIcon ? <EyebrowIcon className="h-3.5 w-3.5" strokeWidth={2} /> : <span className="h-1 w-1 rounded-full bg-white/80" />}
                {eyebrow}
              </p>
              <h1 className="font-display text-[2.15rem] font-semibold leading-[1.05] tracking-[-0.025em] text-white sm:text-[3rem] lg:text-[3.75rem]">
                {title}
              </h1>
              <div aria-hidden className={`mt-6 h-px w-16 bg-gradient-to-r from-white/70 to-transparent ${align === "center" ? "mx-auto" : ""}`} />
              {subtitle && (
                <p className="mt-5 text-[14.5px] leading-relaxed text-white/75 sm:text-[16.5px]">
                  {subtitle}
                </p>
              )}
              {children && <div className="mt-8">{children}</div>}
            </m.div>
          </div>
          {/* premium page divider */}
          <div aria-hidden className="mt-12 flex items-center gap-4 sm:mt-16">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-border/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-primary/60" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-border to-border/60" />
          </div>
        </div>
      </section>
    </LazyMotion>
  );
};

export default PageHero;