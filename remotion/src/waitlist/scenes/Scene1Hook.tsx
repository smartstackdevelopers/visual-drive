import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { display, body } from "../fonts";

// Scene 1 — HOOK: "Running a driving school, or teaching lessons?"
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const eyebrowOpacity = interpolate(frame, [4, 24], [0, 1], { extrapolateRight: "clamp" });
  const eyebrowY = interpolate(spring({ frame: frame - 4, fps, config: { damping: 18 } }), [0, 1], [25, 0]);

  const line1Sp = spring({ frame: frame - 18, fps, config: { damping: 18, stiffness: 90 } });
  const line1Y = interpolate(line1Sp, [0, 1], [50, 0]);
  const line1Opacity = interpolate(frame, [18, 42], [0, 1], { extrapolateRight: "clamp" });

  const line2Sp = spring({ frame: frame - 36, fps, config: { damping: 18, stiffness: 90 } });
  const line2Y = interpolate(line2Sp, [0, 1], [50, 0]);
  const line2Opacity = interpolate(frame, [36, 60], [0, 1], { extrapolateRight: "clamp" });

  const lineWidth = interpolate(frame, [60, 100], [0, 380], { extrapolateRight: "clamp" });
  const float = Math.sin(frame / 22) * 4;

  return (
    <AbsoluteFill style={{ padding: "180px 90px 90px", justifyContent: "center" }}>
      {/* eyebrow */}
      <div
        style={{
          fontFamily: body.fontFamily,
          color: "#60a5fa",
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 8,
          textTransform: "uppercase",
          opacity: eyebrowOpacity,
          transform: `translateY(${eyebrowY}px)`,
          marginBottom: 56,
        }}
      >
        For UK Driving Pros
      </div>

      {/* hook lines */}
      <div
        style={{
          fontFamily: display.fontFamily,
          color: "#ffffff",
          fontSize: 124,
          fontWeight: 900,
          lineHeight: 1.0,
          letterSpacing: -3,
          transform: `translateY(${float}px)`,
        }}
      >
        <div style={{ opacity: line1Opacity, transform: `translateY(${line1Y}px)` }}>
          Running a
        </div>
        <div style={{ opacity: line1Opacity, transform: `translateY(${line1Y}px)` }}>
          <span style={{ color: "#3b82f6", fontStyle: "italic" }}>driving school?</span>
        </div>
        <div
          style={{
            opacity: line2Opacity,
            transform: `translateY(${line2Y}px)`,
            marginTop: 28,
            fontSize: 80,
            fontWeight: 600,
            color: "#cbd5e1",
            fontStyle: "normal",
            letterSpacing: -1,
          }}
        >
          Or teaching lessons?
        </div>
      </div>

      {/* underline accent */}
      <div
        style={{
          marginTop: 56,
          height: 5,
          width: lineWidth,
          background: "linear-gradient(90deg, #3b82f6, #60a5fa)",
          borderRadius: 3,
          boxShadow: "0 0 20px rgba(59,130,246,0.6)",
        }}
      />
    </AbsoluteFill>
  );
};
