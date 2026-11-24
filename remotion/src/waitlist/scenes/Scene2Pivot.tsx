import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { display } from "../fonts";

// Scene 2 — PIVOT: "Stop juggling apps."
export const Scene2Pivot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const scale = interpolate(sp, [0, 1], [0.85, 1]);
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [50, 60], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: display.fontFamily,
          color: "#ffffff",
          fontSize: 140,
          fontWeight: 700,
          fontStyle: "italic",
          textAlign: "center",
          lineHeight: 1.0,
          opacity: opacity * fadeOut,
          transform: `scale(${scale})`,
          letterSpacing: -2,
          padding: "0 80px",
          textShadow: "0 4px 40px rgba(59,130,246,0.4)",
        }}
      >
        Manage everything
        <br />
        <span style={{ color: "#3b82f6" }}>in one place.</span>
      </div>
    </AbsoluteFill>
  );
};
