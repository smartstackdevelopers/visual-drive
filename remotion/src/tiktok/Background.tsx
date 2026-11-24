import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// Premium animated background — deep navy with subtle drifting blue glow
export const Background: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 70) * 60;
  const drift2 = Math.cos(frame / 90) * 80;

  return (
    <AbsoluteFill style={{ background: "#04060f", overflow: "hidden" }}>
      {/* Top glow */}
      <div
        style={{
          position: "absolute",
          top: -300 + drift,
          left: -200 + drift2,
          width: 1400,
          height: 1400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}55, transparent 65%)`,
          filter: "blur(40px)",
        }}
      />
      {/* Bottom glow */}
      <div
        style={{
          position: "absolute",
          bottom: -400 - drift,
          right: -300 - drift2,
          width: 1600,
          height: 1600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}40, transparent 70%)`,
          filter: "blur(50px)",
        }}
      />
      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)",
        }}
      />
      {/* Subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          opacity: 0.6,
        }}
      />
    </AbsoluteFill>
  );
};
