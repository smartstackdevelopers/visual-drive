import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Menu, X, ChevronRight, Search as SearchIcon, LucideIcon } from "lucide-react";
import NotificationsBell from "@/components/NotificationsBell";
import DarkModeToggle from "@/components/DarkModeToggle";
import VisualDriveLogo from "@/components/VisualDriveLogo";

export interface DashboardNavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  badge?: number | string | null;
  dot?: boolean;
  locked?: boolean;
}

interface DashboardShellProps {
  brand: {
    name: string;
    tagline: string;
    /** Optional ReactNode for logo (defaults to "VD" monogram) */
    logo?: ReactNode;
  };
  navItems: DashboardNavItem[];
  activeKey: string;
  onNavChange: (key: string) => void;
  user: {
    name: string;
    initials: string;
    roleLabel: string;
  };
  /** Optional custom content rendered inside the sidebar profile mini-card (e.g. progress bar, KPIs). */
  sidebarStat?: ReactNode;
  /** Title shown in the topbar (mobile + desktop fallback). */
  currentLabel: string;
  /** Optional desktop search placeholder; pass null to hide search. */
  searchPlaceholder?: string | null;
  /** Extra nodes to render in the topbar right (before user chip). */
  topbarExtras?: ReactNode;
  /** If true, hides the notifications bell (e.g. admin). */
  hideNotifications?: boolean;
  /** Optional content rendered above the page children inside <main> (e.g. global banners). */
  beforeContent?: ReactNode;
  onSignOut: () => void | Promise<void>;
  children: ReactNode;
  /** Max width container for page content. Defaults to max-w-7xl. */
  contentMaxWidth?: string;
}

export default function DashboardShell({
  brand,
  navItems,
  activeKey,
  onNavChange,
  user,
  sidebarStat,
  currentLabel,
  searchPlaceholder = "Search…",
  topbarExtras,
  hideNotifications,
  beforeContent,
  onSignOut,
  children,
  contentMaxWidth = "max-w-7xl",
}: DashboardShellProps) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] border-r border-border/60 bg-card/95 backdrop-blur-2xl flex flex-col shrink-0 transform transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            {brand.logo ?? <VisualDriveLogo size="sm" showText={false} />}
            <div className="min-w-0">
              {brand.name === "Visual Drive" || brand.name === "VisualDrive" ? (
                <h1 className="font-display text-[15px] font-extrabold tracking-[-0.02em] leading-none truncate">
                  <span className="text-[#031538] dark:text-white">Visual</span>
                  <span className="text-[#0066ff] dark:text-[#148eff]">Drive</span>
                </h1>
              ) : (
                <h1 className="font-display text-[14px] font-semibold tracking-tight leading-none truncate">
                  {brand.name}
                </h1>
              )}
              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-[0.16em] truncate">
                {brand.tagline}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile mini-card */}
        <div className="mx-3 mt-4 mb-1 rounded-2xl border border-border/60 bg-gradient-to-br from-secondary/70 to-secondary/30 p-3.5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-[hsl(220_90%_30%)] flex items-center justify-center shadow-sm ring-2 ring-background">
              <span className="text-xs font-bold text-primary-foreground">{user.initials}</span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{user.name}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.12em] truncate">
                {user.roleLabel}
              </p>
            </div>
          </div>
          {sidebarStat ? <div className="mt-3">{sidebarStat}</div> : null}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeKey === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  onNavChange(item.key);
                  setSidebarOpen(false);
                }}
                className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-[0_6px_18px_-6px_hsl(var(--primary)/0.65)]"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary-foreground/80" />
                )}
                <Icon className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isActive ? "" : "group-hover:scale-110"}`} />
                <span className="truncate">{item.label}</span>
                {item.locked ? (
                  <span className="ml-auto text-[10px] uppercase tracking-wider opacity-60">Pro</span>
                ) : item.badge ? (
                  <span className={`ml-auto h-5 min-w-[20px] rounded-full text-[10px] flex items-center justify-center font-bold px-1.5 ${
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-destructive text-destructive-foreground"
                  }`}>
                    {item.badge}
                  </span>
                ) : item.dot ? (
                  <span className="ml-auto h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-border/60 space-y-0.5">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <ChevronRight className="h-4 w-4" /> Back to Site
          </button>
          <button
            onClick={() => onSignOut()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto min-w-0 flex flex-col">
        {/* Topbar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 border-b border-border/60 bg-background/90 backdrop-blur-2xl px-3 sm:px-6 lg:px-8 h-14">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-foreground lg:hidden h-10 w-10 flex items-center justify-center rounded-xl hover:bg-secondary active:scale-95 transition-all -ml-1 touch-manipulation"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="font-display font-semibold text-sm sm:text-lg lg:hidden truncate">
              {currentLabel}
            </h2>
            <div className="hidden lg:flex items-center gap-2 min-w-0">
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground/70">
                {brand.tagline}
              </p>
              <span className="text-muted-foreground/40">/</span>
              <h2 className="font-display font-semibold text-base truncate">{currentLabel}</h2>
            </div>
            {searchPlaceholder && (
              <div className="hidden xl:flex items-center gap-2 h-9 w-[320px] ml-6 rounded-lg border border-border/60 bg-secondary/60 px-3 text-sm text-muted-foreground hover:border-border transition-colors">
                <SearchIcon className="h-4 w-4 opacity-70" />
                <span className="flex-1 text-[12px]">{searchPlaceholder}</span>
                <kbd className="hidden 2xl:inline-flex h-5 items-center gap-1 rounded border border-border/60 bg-background px-1.5 font-mono text-[10px] text-muted-foreground/80">
                  ⌘K
                </kbd>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {topbarExtras}
            <DarkModeToggle />
            {!hideNotifications && <NotificationsBell />}
            <div className="hidden sm:flex items-center gap-2.5 pl-2 ml-1 border-l border-border/60">
              <div className="text-right leading-tight">
                <p className="text-[12px] font-semibold text-foreground truncate max-w-[140px]">
                  {user.name}
                </p>
                <p className="text-[10px] text-muted-foreground">{user.roleLabel}</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-sm ring-2 ring-background">
                <span className="text-[11px] font-bold text-primary-foreground">{user.initials}</span>
              </div>
            </div>
            <div className="sm:hidden h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-sm">
              <span className="text-[10px] font-bold text-primary-foreground">{user.initials}</span>
            </div>
          </div>
        </div>

        {beforeContent}
        <div className={`px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 lg:pt-6 pb-20 lg:pb-12 ${contentMaxWidth} mx-auto min-w-0 w-full flex-1 overflow-x-hidden`}>
          {children}
        </div>
      </main>
    </div>
  );
}