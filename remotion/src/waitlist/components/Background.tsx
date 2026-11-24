import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

// Cinematic deep-navy gradient with subtle animated grain & glow
export const PersistentBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Slowly drifting radial light
  const drift = Math.sin(frame / 90) * 60;
  const drift2 = Math.cos(frame / 120) * 80;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050816" }}>
      {/* Base gradient */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #0a1530 0%, #050816 55%, #02050f 100%)",
        }}
      />
      {/* Drifting accent glow (Vivid Blue) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + drift / 8}% ${30 + drift2 / 10}%, rgba(59,130,246,0.35), transparent 55%)`,
          filter: "blur(20px)",
        }}
      />
      {/* Secondary cool glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${70 - drift / 10}% ${85 - drift2 / 12}%, rgba(96,165,250,0.18), transparent 60%)`,
        }}
      />
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      {/* Subtle grid */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, opacity: 0.06 }}
      >
        <defs>
          <pattern id="g" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#93c5fd" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};
