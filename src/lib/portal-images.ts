/**
 * Curated imagery for the role portals and shared surfaces.
 *
 * Each entry has a `src` (a free Unsplash stock photo served over a public URL)
 * and a bundled local `fallback` asset. The <AppImage /> component swaps to the
 * fallback automatically if the remote image ever fails to load, so the UI is
 * always image-rich and never broken — online or offline.
 */
import heroBg from "@/assets/hero-bg.jpg";
import heroDriver from "@/assets/hero-driver.jpg";
import dashboardPreview from "@/assets/dashboard-preview.jpg";
import aboutHero from "@/assets/about-hero.jpg";
import howBook from "@/assets/how-book.jpg";
import howPass from "@/assets/how-pass.jpg";
import howSearch from "@/assets/how-search.jpg";

/** Build an Unsplash delivery URL with sensible sizing + format defaults. */
const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export interface PortalImage {
  src: string;
  fallback: string;
}

/** Hero background imagery per role portal. */
export const portalHero: Record<string, PortalImage> = {
  student: { src: u("1449965408869-eaa3f722e40d"), fallback: heroDriver },
  instructor: { src: u("1502877338535-766e1452684a"), fallback: dashboardPreview },
  school: { src: u("1486006920555-c77dcf18193c"), fallback: aboutHero },
  parent: { src: u("1503454537195-1dcabb73ffb9"), fallback: howPass },
  admin: { src: u("1551288049-bebda4e38f71"), fallback: dashboardPreview },
};

/** Generic driving/learning imagery for empty states, cards and banners. */
export const appImages = {
  road: { src: u("1511919884226-fd3cad34687c"), fallback: heroBg },
  steeringWheel: { src: u("1502877338535-766e1452684a"), fallback: heroDriver },
  cityDrive: { src: u("1494976388531-d1058494cdd8"), fallback: howSearch },
  lesson: { src: u("1449965408869-eaa3f722e40d"), fallback: howBook },
  theory: { src: u("1434030216411-0b793f4b4173"), fallback: howPass },
  success: { src: u("1517466787929-bc90951d0974"), fallback: howPass },
} satisfies Record<string, PortalImage>;

export { u as unsplash };
