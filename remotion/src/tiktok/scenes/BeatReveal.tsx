import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { fontBody, fontDisplay } from "../fonts";

export const BeatReveal: React.FC<{ tagline: string; accent: string }> = ({ tagline, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSp = spring({ frame, fps, config: { damping: 12, stiffness: 110 } });
  const logoScale = interpolate(logoSp, [0, 1], [0.4, 1]);
  const logoOp = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" });
  const glow = 0.4 + Math.sin(frame / 14) * 0.18;

  const wordSp = spring({ frame: frame - 18, fps, config: { damping: 18 } });
  const wordY = interpolate(wordSp, [0, 1], [30, 0]);
  const wordOp = interpolate(frame, [18, 38], [0, 1], { extrapolateRight: "clamp" });

  const tagSp = spring({ frame: frame - 36, fps, config: { damping: 16 } });
  const tagY = interpolate(tagSp, [0, 1], [25, 0]);
  const tagOp = interpolate(frame, [36, 56], [0, 1], { extrapolateRight: "clamp" });

  const exit = interpolate(frame, [135, 150], [1, 0], { extrapolateLeft: "clamp" });
  const float = Math.sin(frame / 24) * 6;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 80px", opacity: exit, transform: `translateY(${float}px)` }}>
      <div style={{ position: "relative", display: "inline-block", marginBottom: 50 }}>
        <div
          style={{
            position: "absolute",
            inset: -50,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${accent}${Math.round(glow * 255).toString(16).padStart(2, "0")}, transparent 65%)`,
            filter: "blur(35px)",
          }}
        />
        <div
          style={{
            position: "relative",
            width: 280,
            height: 280,
            borderRadius: 60,
            opacity: logoOp,
            transform: `scale(${logoScale})`,
            boxShadow: `0 30px 80px ${accent}66`,
            backgroundImage: `url(${staticFile("images/vd-app-logo.png")})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      </div>
      <div
        style={{
          ...fontBody,
          color: "white",
          fontSize: 90,
          fontWeight: 800,
          letterSpacing: -3,
          opacity: wordOp,
          transform: `translateY(${wordY}px)`,
        }}
      >
        Visual Drive
      </div>
      <div
        style={{
          ...fontDisplay,
          fontSize: 60,
          fontWeight: 900,
          fontStyle: "italic",
          letterSpacing: -1,
          marginTop: 24,
          textAlign: "center",
          background: `linear-gradient(90deg, ${accent}, #93c5fd)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          opacity: tagOp,
          transform: `translateY(${tagY}px)`,
        }}
      >
        {tagline}
      </div>
    </AbsoluteFill>
  );
};
