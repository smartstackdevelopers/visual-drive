import React from "react";
import logoVD from "@/assets/logo-vd-social.png";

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
    sm: { img: "h-8 w-8", text: "text-[17px]", badge: "text-[9px]" },
    md: { img: "h-9 w-9", text: "text-[18px]", badge: "text-[10px]" },
    lg: { img: "h-11 w-11", text: "text-[20px]", badge: "text-[11px]" },
    xl: { img: "h-14 w-14", text: "text-2xl", badge: "text-xs" },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={logoVD}
        alt="Visual Drive logo"
        className={`${currentSize.img} rounded-xl shadow-glow object-cover flex-shrink-0 transition-transform duration-300 hover:scale-105`}
      />

      {showText && (
        <div className="flex items-center gap-1.5">
          <span className={`font-display ${currentSize.text} font-bold tracking-tight text-foreground`}>
            Visual<span className="text-primary font-black ml-1">Drive</span>
          </span>
          <span
            className={`hidden sm:inline-flex items-center font-mono ${currentSize.badge} font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/25 px-2 py-0.5 rounded-full shadow-sm ml-0.5`}
          >
            UK
          </span>
        </div>
      )}
    </div>
  );
};

export default VisualDriveLogo;
