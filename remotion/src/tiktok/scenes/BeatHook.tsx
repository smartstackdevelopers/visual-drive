import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { fontBody, fontDisplay } from "../fonts";

export const BeatHook: React.FC<{ eyebrow: string; line1: string; line2: string; accent: string }> = ({ eyebrow, line1, line2, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ebSp = spring({ frame, fps, config: { damping: 18 } });
  const ebY = interpolate(ebSp, [0, 1], [25, 0]);
  const ebOp = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  const l1Sp = spring({ frame: frame - 8, fps, config: { damping: 16, stiffness: 120 } });
  const l1Y = interpolate(l1Sp, [0, 1], [60, 0]);
  const l1Op = interpolate(frame, [8, 28], [0, 1], { extrapolateRight: "clamp" });

  const l2Sp = spring({ frame: frame - 20, fps, config: { damping: 14, stiffness: 110 } });
  const l2Y = interpolate(l2Sp, [0, 1], [60, 0]);
  const l2Op = interpolate(frame, [20, 40], [0, 1], { extrapolateRight: "clamp" });

  const flash = interpolate(frame, [0, 6, 12], [0.7, 0.15, 0], { extrapolateRight: "clamp" });
  const exit = interpolate(frame, [78, 90], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 80px", opacity: exit }}>
      {/* opening flash */}
      <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash }} />

      <div
        style={{
          ...fontBody,
          color: accent,
          fontSize: 44,
          fontWeight: 800,
          letterSpacing: 8,
          textTransform: "uppercase",
          opacity: ebOp,
          transform: `translateY(${ebY}px)`,
          marginBottom: 40,
        }}
      >
        {eyebrow}
      </div>
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            ...fontDisplay,
            color: "white",
            fontSize: 170,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: -4,
            opacity: l1Op,
            transform: `translateY(${l1Y}px)`,
          }}
        >
          {line1}
        </div>
        <div
          style={{
            ...fontDisplay,
            fontSize: 170,
            fontWeight: 900,
            fontStyle: "italic",
            lineHeight: 0.95,
            letterSpacing: -4,
            background: `linear-gradient(90deg, ${accent}, #93c5fd)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: l2Op,
            transform: `translateY(${l2Y}px)`,
            marginTop: 10,
          }}
        >
          {line2}
        </div>
      </div>
    </AbsoluteFill>
  );
};
