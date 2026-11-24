import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { fontBody, fontDisplay } from "../fonts";

export const BeatFeature: React.FC<{ index: number; title: string; sub: string; accent: string }> = ({ index, title, sub, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const numSp = spring({ frame, fps, config: { damping: 10, stiffness: 200 } });
  const numScale = interpolate(numSp, [0, 1], [0.4, 1]);
  const numOp = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });

  const titleSp = spring({ frame: frame - 12, fps, config: { damping: 16 } });
  const titleX = interpolate(titleSp, [0, 1], [80, 0]);
  const titleOp = interpolate(frame, [12, 32], [0, 1], { extrapolateRight: "clamp" });

  const subSp = spring({ frame: frame - 28, fps, config: { damping: 18 } });
  const subY = interpolate(subSp, [0, 1], [20, 0]);
  const subOp = interpolate(frame, [28, 48], [0, 1], { extrapolateRight: "clamp" });

  const lineW = interpolate(frame, [40, 80], [0, 600], { extrapolateRight: "clamp" });
  const exit = interpolate(frame, [135, 150], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", opacity: exit }}>
      {/* big number */}
      <div
        style={{
          ...fontDisplay,
          fontSize: 320,
          fontWeight: 900,
          fontStyle: "italic",
          lineHeight: 1,
          letterSpacing: -10,
          background: `linear-gradient(180deg, ${accent}, #1d4ed8)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          opacity: numOp * 0.9,
          transform: `scale(${numScale})`,
          textShadow: `0 20px 60px ${accent}55`,
        }}
      >
        0{index}
      </div>

      <div
        style={{
          ...fontDisplay,
          color: "white",
          fontSize: 96,
          fontWeight: 900,
          lineHeight: 1.0,
          letterSpacing: -3,
          opacity: titleOp,
          transform: `translateX(${titleX}px)`,
          marginTop: 10,
        }}
      >
        {title}
      </div>

      <div
        style={{
          marginTop: 30,
          height: 6,
          width: lineW,
          maxWidth: "100%",
          background: `linear-gradient(90deg, ${accent}, transparent)`,
          borderRadius: 3,
        }}
      />

      <div
        style={{
          ...fontBody,
          color: "#cbd5e1",
          fontSize: 44,
          fontWeight: 700,
          lineHeight: 1.3,
          letterSpacing: -0.5,
          opacity: subOp,
          transform: `translateY(${subY}px)`,
          marginTop: 36,
          maxWidth: 880,
        }}
      >
        {sub}
      </div>
    </AbsoluteFill>
  );
};
