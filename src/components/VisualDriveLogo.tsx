import React from "react";
import logoLight from "@/assets/logo-vd-light.png";
import logoDark from "@/assets/logo-vd-dark.png";

interface VisualDriveLogoProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /**
   * "auto" follows the document `.dark` theme class automatically.
   * Use "light" or "dark" to force contrast on fixed-theme backgrounds.
   */
  variant?: "auto" | "light" | "dark";
  layout?: "horizontal" | "stacked";
  showText?: boolean;
  showBadge?: boolean;
}

export const VisualDriveLogo: React.FC<VisualDriveLogoProps> = ({
  className = "",
  size = "md",
  variant = "auto",
  layout = "horizontal",
  showText = true,
  showBadge = false,
}) => {
  const sizeMap = {
    xs: {
      img: "h-7 w-7",
      text: "text-[16px]",
      arcWidth: "w-[88px]",
      badge: "text-[9px] px-1.5 py-0.5",
      gap: "gap-2",
    },
    sm: {
      img: "h-9 w-9",
      text: "text-[19px]",
      arcWidth: "w-[104px]",
      badge: "text-[9px] px-1.5 py-0.5",
      gap: "gap-2.5",
    },
    md: {
      img: "h-10 w-10",
      text: "text-[21px]",
      arcWidth: "w-[116px]",
      badge: "text-[10px] px-2 py-0.5",
      gap: "gap-2.5",
    },
    lg: {
      img: "h-12 w-12",
      text: "text-[25px]",
      arcWidth: "w-[138px]",
      badge: "text-[11px] px-2 py-0.5",
      gap: "gap-3",
    },
    xl: {
      img: "h-16 w-16",
      text: "text-[30px]",
      arcWidth: "w-[166px]",
      badge: "text-xs px-2.5 py-0.5",
      gap: "gap-3.5",
    },
  };

  const s = sizeMap[size];

  const visualTextColor =
    variant === "dark"
      ? "text-white"
      : variant === "light"
      ? "text-[#031538]"
      : "text-[#031538] dark:text-white";

  const driveTextColor =
    variant === "dark"
      ? "text-[#148eff]"
      : variant === "light"
      ? "text-[#0066ff]"
      : "text-[#0066ff] dark:text-[#148eff]";

  const renderMark = () => {
    const baseImgClass = `${s.img} object-contain flex-shrink-0 transition-transform duration-300 group-hover:scale-105 hover:scale-105`;

    if (variant === "light") {
      return <img src={logoLight} alt="VisualDrive logo" className={baseImgClass} />;
    }
    if (variant === "dark") {
      return (
        <img
          src={logoDark}
          alt="VisualDrive logo"
          className={`${baseImgClass} drop-shadow-[0_0_10px_rgba(20,142,255,0.45)]`}
        />
      );
    }
    return (
      <>
        <img
          src={logoLight}
          alt="VisualDrive logo"
          className={`${baseImgClass} block dark:hidden`}
        />
        <img
          src={logoDark}
          alt="VisualDrive logo"
          className={`${baseImgClass} hidden dark:block drop-shadow-[0_0_10px_rgba(20,142,255,0.45)]`}
        />
      </>
    );
  };

  const renderUnderlineArc = () => {
    // Sleek tapered horizon arc under the wordmark matching the official brand lockup
    const lightSvg = (
      <svg
        viewBox="0 0 140 8"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${s.arcWidth} h-[5px] -mt-0.5`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="vdArcLight" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#031538" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#0066ff" stopOpacity="1" />
            <stop offset="100%" stopColor="#0066ff" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path
          d="M4 6.2C42 1.2 98 1.2 136 6.2C98 3.1 42 3.1 4 6.2Z"
          fill="url(#vdArcLight)"
        />
      </svg>
    );

    const darkSvg = (
      <svg
        viewBox="0 0 140 8"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${s.arcWidth} h-[5px] -mt-0.5`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="vdArcDark" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M4 6.2C42 1.2 98 1.2 136 6.2C98 3.1 42 3.1 4 6.2Z"
          fill="url(#vdArcDark)"
        />
      </svg>
    );

    if (variant === "light") return lightSvg;
    if (variant === "dark") return darkSvg;
    return (
      <>
        <span className="block dark:hidden">{lightSvg}</span>
        <span className="hidden dark:block">{darkSvg}</span>
      </>
    );
  };

  return (
    <div
      className={`group inline-flex ${
        layout === "stacked" ? "flex-col items-center text-center gap-1.5" : `items-center ${s.gap}`
      } select-none ${className}`}
    >
      {renderMark()}

      {showText && (
        <div className={`flex flex-col ${layout === "stacked" ? "items-center" : "items-start"}`}>
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`font-display ${s.text} font-extrabold tracking-[-0.03em] leading-none`}>
              <span className={visualTextColor}>Visual</span>
              <span className={driveTextColor}>Drive</span>
            </span>
            {showBadge && (
              <span
                className={`hidden sm:inline-flex items-center font-mono ${s.badge} font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/25 rounded-full`}
              >
                UK
              </span>
            )}
          </div>
          {renderUnderlineArc()}
        </div>
      )}
    </div>
  );
};

export default VisualDriveLogo;
