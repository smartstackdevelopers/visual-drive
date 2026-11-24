import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { fontBody, fontDisplay } from "../fonts";

export const BeatPain: React.FC<{ line1: string; line2: string; accent: string }> = ({ line1, line2, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampSp = spring({ frame, fps, config: { damping: 10, stiffness: 200 } });
  const stampScale = interpolate(stampSp, [0, 1], [1.6, 1]);
  const stampOp = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  const l1Sp = spring({ frame: frame - 14, fps, config: { damping: 14 } });
  const l1Y = interpolate(l1Sp, [0, 1], [40, 0]);
  const l1Op = interpolate(frame, [14, 32], [0, 1], { extrapolateRight: "clamp" });

  const l2Sp = spring({ frame: frame - 32, fps, config: { damping: 14 } });
  const l2Y = interpolate(l2Sp, [0, 1], [40, 0]);
  const l2Op = interpolate(frame, [32, 50], [0, 1], { extrapolateRight: "clamp" });

  const exit = interpolate(frame, [135, 150], [1, 0], { extrapolateLeft: "clamp" });
  const shake = Math.sin(frame / 3) * (frame < 12 ? (12 - frame) * 1.5 : 0);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 80px", opacity: exit }}>
      <div
        style={{
          ...fontBody,
          color: "#fca5a5",
          fontSize: 38,
          fontWeight: 900,
          letterSpacing: 6,
          textTransform: "uppercase",
          padding: "16px 40px",
          border: "3px solid #fca5a5",
          borderRadius: 999,
          marginBottom: 60,
          opacity: stampOp,
          transform: `scale(${stampScale}) rotate(-3deg) translateX(${shake}px)`,
        }}
      >
        ✗ The old way
      </div>
      <div
        style={{
          ...fontDisplay,
          color: "white",
          fontSize: 110,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: -3,
          textAlign: "center",
          opacity: l1Op,
          transform: `translateY(${l1Y}px)`,
        }}
      >
        {line1}
      </div>
      <div
        style={{
          ...fontDisplay,
          color: "#cbd5e1",
          fontSize: 90,
          fontWeight: 900,
          fontStyle: "italic",
          lineHeight: 1.05,
          letterSpacing: -2,
          textAlign: "center",
          opacity: l2Op,
          transform: `translateY(${l2Y}px)`,
          marginTop: 24,
        }}
      >
        {line2}
      </div>
    </AbsoluteFill>
  );
};
