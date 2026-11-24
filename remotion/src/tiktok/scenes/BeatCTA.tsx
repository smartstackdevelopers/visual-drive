import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { fontBody, fontDisplay } from "../fonts";

export const BeatCTA: React.FC<{ stat: string; statLabel: string; cta: string; sub: string; accent: string }> = ({ stat, statLabel, cta, sub, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSp = spring({ frame, fps, config: { damping: 14 } });
  const logoScale = interpolate(logoSp, [0, 1], [0.5, 1]);
  const logoOp = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" });

  const statSp = spring({ frame: frame - 14, fps, config: { damping: 10, stiffness: 180 } });
  const statScale = interpolate(statSp, [0, 1], [0.5, 1]);
  const statOp = interpolate(frame, [14, 32], [0, 1], { extrapolateRight: "clamp" });

  const labelOp = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });

  const ctaSp = spring({ frame: frame - 60, fps, config: { damping: 12, stiffness: 130 } });
  const ctaScale = interpolate(ctaSp, [0, 1], [0.7, 1]);
  const ctaOp = interpolate(frame, [60, 84], [0, 1], { extrapolateRight: "clamp" });
  const ctaPulse = 1 + Math.sin(frame / 12) * 0.025;

  const subOp = interpolate(frame, [88, 110], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(spring({ frame: frame - 88, fps, config: { damping: 18 } }), [0, 1], [20, 0]);

  const dotPulse = 1 + Math.sin(frame / 8) * 0.2;

  return (
    <AbsoluteFill style={{ justifyContent: "space-between", alignItems: "center", padding: "180px 80px 160px" }}>
      {/* Logo + launching badge */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 34,
            opacity: logoOp,
            transform: `scale(${logoScale})`,
            boxShadow: `0 20px 60px ${accent}66`,
            backgroundImage: `url(${staticFile("images/vd-app-logo.png")})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          style={{
            ...fontBody,
            opacity: logoOp,
            padding: "10px 26px",
            borderRadius: 999,
            background: "rgba(34,197,94,0.15)",
            border: "1.5px solid rgba(74,222,128,0.5)",
            color: "#86efac",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 4,
            textTransform: "uppercase",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 14px #22c55e", transform: `scale(${dotPulse})` }} />
          Launching soon
        </div>
      </div>

      {/* Big stat */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            ...fontDisplay,
            fontSize: 220,
            fontWeight: 900,
            fontStyle: "italic",
            lineHeight: 0.9,
            letterSpacing: -8,
            background: `linear-gradient(180deg, ${accent}, #1d4ed8)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: statOp,
            transform: `scale(${statScale})`,
          }}
        >
          {stat}
        </div>
        <div
          style={{
            ...fontBody,
            color: "white",
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: 1,
            opacity: labelOp,
            marginTop: 10,
          }}
        >
          {statLabel}
        </div>
      </div>

      {/* CTA */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div
          style={{
            ...fontBody,
            opacity: ctaOp,
            transform: `scale(${ctaScale * ctaPulse})`,
            padding: "26px 56px",
            borderRadius: 999,
            background: `linear-gradient(135deg, ${accent}, #1d4ed8)`,
            boxShadow: `0 25px 60px ${accent}88, inset 0 2px 0 rgba(255,255,255,0.25)`,
            color: "white",
            fontSize: 50,
            fontWeight: 900,
            letterSpacing: -1,
          }}
        >
          {cta} →
        </div>
        <div
          style={{
            ...fontBody,
            opacity: subOp,
            transform: `translateY(${subY}px)`,
            color: "white",
            fontSize: 46,
            fontWeight: 800,
            letterSpacing: -0.5,
          }}
        >
          {sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
