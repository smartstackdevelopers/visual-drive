import { ReactNode } from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import AppImage from "@/components/ui/AppImage";

export interface PortalHeroHighlight {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
}

interface PortalHeroProps {
  /** Small uppercase label above the title (e.g. role / portal name). */
  eyebrow?: string;
  /** Main greeting / heading. */
  title: ReactNode;
  /** Supporting line under the title. */
  subtitle?: ReactNode;
  /** Background image URL. */
  image: string;
  /** Local fallback asset if the remote image fails. */
  imageFallback?: string;
  /** Primary / secondary action buttons. */
  actions?: ReactNode;
  /** Optional KPI strip rendered along the bottom of the hero. */
  highlights?: PortalHeroHighlight[];
}

/**
 * Premium, image-rich welcome banner shared across every role portal. Renders a
 * full-bleed photo behind a brand-navy gradient with legible white text,
 * optional action buttons and a translucent KPI strip.
 */
export default function PortalHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageFallback,
  actions,
  highlights,
}: PortalHeroProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="relative isolate overflow-hidden rounded-3xl border border-white/10 shadow-[0_18px_50px_-18px_rgba(10,37,80,0.55)]"
    >
      {/* Background image */}
      <AppImage
        src={image}
        fallback={imageFallback}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover"
      />
      {/* Brand gradient wash for legibility */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[hsl(222_80%_9%/0.94)] via-[hsl(222_76%_16%/0.82)] to-[hsl(215_90%_30%/0.55)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-accent/25 blur-[100px]"
      />

      <div className="relative px-4 py-5 sm:px-9 sm:py-9">
        <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl min-w-0">
            {eyebrow && (
              <span className="mb-2.5 sm:mb-3 inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 bg-white/10 px-2.5 sm:px-3 py-1 font-mono text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {eyebrow}
              </span>
            )}
            <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold leading-tight tracking-tight text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 sm:mt-2 max-w-xl text-xs sm:text-sm leading-relaxed text-white/75 sm:text-[15px]">
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">{actions}</div>}
        </div>

        {highlights && highlights.length > 0 && (
          <div className="mt-5 sm:mt-7 grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-4">
            {highlights.map((h) => {
              const Icon = h.icon;
              return (
                <div
                  key={h.label}
                  className="flex items-center gap-2 sm:gap-3 rounded-2xl border border-white/15 bg-white/10 px-2.5 py-2 sm:px-4 sm:py-3 backdrop-blur-md min-w-0"
                >
                  <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm sm:text-lg font-bold leading-none text-white tabular-nums">
                      {h.value}
                    </p>
                    <p className="mt-1 truncate text-[9px] sm:text-[10px] font-medium uppercase leading-tight tracking-[0.06em] text-white/70">
                      {h.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.section>
  );
}
