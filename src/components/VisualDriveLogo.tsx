import React from "react";

interface VisualDriveLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

export const VisualDriveLogo: React.FC<VisualDriveLogoProps> = ({
  className = "",
  size = "md",
  showText = true,
}) => {
  const sizeMap = {
    sm: { icon: "h-8 w-8", text: "text-base", badge: "text-[9px]" },
    md: { icon: "h-10 w-10", text: "text-lg", badge: "text-[10px]" },
    lg: { icon: "h-12 w-12", text: "text-xl", badge: "text-[11px]" },
    xl: { icon: "h-16 w-16", text: "text-2xl", badge: "text-xs" },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Sleek Modern Emerald Emblem with Glowing Aura */}
      <div
        className={`relative ${currentSize.icon} flex-shrink-0 flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-emerald-600 to-accent p-0.5 shadow-[0_0_25px_-2px_hsl(var(--accent)/0.50),0_4px_16px_hsl(var(--primary)/0.35)] transition-transform duration-300 hover:scale-105`}
      >
        {/* Subtle Specular Top Reflection */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />

        {/* SVG Monogram Mark */}
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1.5 drop-shadow-sm"
        >
          {/* Stylized Steering & Road Apex Curves */}
          <path
            d="M 6 10 L 14 26 L 18 18 L 14 10 Z"
            fill="white"
            fillOpacity="0.95"
          />
          <path
            d="M 18 10 C 24 10, 29 14, 29 19 C 29 24, 24 28, 18 28 L 18 22 C 21 22, 23 20.5, 23 19 C 23 17.5, 21 16, 18 16 Z"
            fill="white"
          />
          {/* Glowing Apex Sparkle */}
          <circle cx="28" cy="9" r="2.5" fill="#4ade80" />
        </svg>
      </div>

      {showText && (
        <div className="flex items-center gap-1.5">
          <span className={`font-display ${currentSize.text} font-bold tracking-tight text-foreground`}>
            Visual<span className="text-primary font-black ml-1">Drive</span>
          </span>
          <span
            className={`hidden sm:inline-flex items-center font-mono ${currentSize.badge} font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/25 px-2 py-0.5 rounded-full shadow-[0_0_10px_hsl(var(--accent)/0.2)]`}
          >
            UK
          </span>
        </div>
      )}
    </div>
  );
};

export default VisualDriveLogo;
