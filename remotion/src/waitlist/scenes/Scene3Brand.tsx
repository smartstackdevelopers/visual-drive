import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { display, body } from "../fonts";

// Scene 3 — BRAND: Visual Drive logo + "Manage everything in one place."
export const Scene3Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const logoScale = interpolate(logoSpring, [0, 1], [0.55, 1]);
  const logoOpacity = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp" });
  const glowPulse = 0.45 + Math.sin(frame / 16) * 0.15;

  const wordOpacity = interpolate(frame, [22, 48], [0, 1], { extrapolateRight: "clamp" });
  const wordY = interpolate(spring({ frame: frame - 22, fps, config: { damping: 18 } }), [0, 1], [25, 0]);

  const line1Opacity = interpolate(frame, [55, 82], [0, 1], { extrapolateRight: "clamp" });
  const line1Y = interpolate(spring({ frame: frame - 55, fps, config: { damping: 16 } }), [0, 1], [35, 0]);

  const line2Opacity = interpolate(frame, [72, 98], [0, 1], { extrapolateRight: "clamp" });
  const line2Y = interpolate(spring({ frame: frame - 72, fps, config: { damping: 16 } }), [0, 1], [35, 0]);

  const float = Math.sin(frame / 26) * 4;

  return (
    <AbsoluteFill style={{ padding: "120px 70px", justifyContent: "space-between", alignItems: "center" }}>
      {/* Logo + wordmark */}
      <div style={{ textAlign: "center", marginTop: 40, transform: `translateY(${float}px)` }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          {/* Glow halo */}
          <div
            style={{
              position: "absolute",
              inset: -40,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(59,130,246,${glowPulse}), transparent 65%)`,
              filter: "blur(30px)",
              opacity: logoOpacity,
            }}
          />
          <Img
            src={staticFile("images/vd-app-logo.png")}
            style={{
              position: "relative",
              width: 260,
              height: 260,
              borderRadius: 56,
              opacity: logoOpacity,
              transform: `scale(${logoScale})`,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 36,
            opacity: wordOpacity,
            transform: `translateY(${wordY}px)`,
            fontFamily: body.fontFamily,
            color: "white",
            fontSize: 84,
            fontWeight: 800,
            letterSpacing: -3,
          }}
        >
          Visual Drive
        </div>
      </div>

      {/* Tagline */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div
          style={{
            fontFamily: display.fontFamily,
            color: "white",
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: -3,
            opacity: line1Opacity,
            transform: `translateY(${line1Y}px)`,
          }}
        >
          Manage everything
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: display.fontFamily,
            fontSize: 96,
            fontWeight: 900,
            fontStyle: "italic",
            lineHeight: 1.05,
            letterSpacing: -3,
            background: "linear-gradient(90deg, #60a5fa, #3b82f6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: line2Opacity,
            transform: `translateY(${line2Y}px)`,
          }}
        >
          in one place.
        </div>
      </div>
    </AbsoluteFill>
  );
};
