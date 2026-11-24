import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { display, body } from "../fonts";

// Scene 6 — CTA: "Be first in line. Join the waitlist."
export const Scene6CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const logoScale = interpolate(logoSpring, [0, 1], [0.55, 1]);
  const logoOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const glowPulse = 0.4 + Math.sin(frame / 14) * 0.15;

  const badgeOpacity = interpolate(frame, [18, 40], [0, 1], { extrapolateRight: "clamp" });
  const badgeY = interpolate(spring({ frame: frame - 18, fps, config: { damping: 18 } }), [0, 1], [20, 0]);
  const dotPulse = 1 + Math.sin(frame / 8) * 0.15;

  const hOpacity = interpolate(frame, [38, 64], [0, 1], { extrapolateRight: "clamp" });
  const hY = interpolate(spring({ frame: frame - 38, fps, config: { damping: 18 } }), [0, 1], [40, 0]);

  const ctaSpring = spring({ frame: frame - 75, fps, config: { damping: 13, stiffness: 100 } });
  const ctaScale = interpolate(ctaSpring, [0, 1], [0.7, 1]);
  const ctaOpacity = interpolate(frame, [75, 100], [0, 1], { extrapolateRight: "clamp" });
  const ctaPulse = 1 + Math.sin(frame / 14) * 0.025;

  const urlOpacity = interpolate(frame, [100, 128], [0, 1], { extrapolateRight: "clamp" });
  const urlY = interpolate(spring({ frame: frame - 100, fps, config: { damping: 20 } }), [0, 1], [20, 0]);

  const trialOpacity = interpolate(frame, [125, 152], [0, 1], { extrapolateRight: "clamp" });
  const trialY = interpolate(spring({ frame: frame - 125, fps, config: { damping: 18 } }), [0, 1], [22, 0]);

  return (
    <AbsoluteFill style={{ padding: "180px 70px 90px", justifyContent: "space-between", alignItems: "center" }}>
      {/* Logo with glow */}
      <div style={{ position: "relative", display: "inline-block" }}>
        <div
          style={{
            position: "absolute",
            inset: -30,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(59,130,246,${glowPulse}), transparent 65%)`,
            filter: "blur(25px)",
            opacity: logoOpacity,
          }}
        />
        <Img
          src={staticFile("images/vd-app-logo.png")}
          style={{
            position: "relative",
            width: 170,
            height: 170,
            borderRadius: 36,
            opacity: logoOpacity,
            transform: `scale(${logoScale})`,
          }}
        />
      </div>

      {/* Launching badge */}
      <div
        style={{
          opacity: badgeOpacity,
          transform: `translateY(${badgeY}px)`,
          padding: "12px 28px",
          borderRadius: 999,
          background: "rgba(34,197,94,0.15)",
          border: "1.5px solid rgba(74,222,128,0.5)",
          fontFamily: body.fontFamily,
          color: "#86efac",
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 4,
          textTransform: "uppercase",
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginTop: -40,
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: "#22c55e",
            boxShadow: "0 0 14px #22c55e",
            transform: `scale(${dotPulse})`,
          }}
        />
        Launching soon
      </div>

      {/* Headline */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: display.fontFamily,
            color: "white",
            fontSize: 110,
            fontWeight: 900,
            lineHeight: 0.96,
            letterSpacing: -3,
            opacity: hOpacity,
            transform: `translateY(${hY}px)`,
          }}
        >
          Be first
          <br />
          <span
            style={{
              background: "linear-gradient(90deg, #60a5fa, #3b82f6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontStyle: "italic",
            }}
          >
            in line.
          </span>
        </div>
      </div>

      {/* CTA + URL + Trial */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div
          style={{
            opacity: ctaOpacity,
            transform: `scale(${ctaScale * ctaPulse})`,
            padding: "28px 60px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            boxShadow: "0 25px 60px rgba(59,130,246,0.55), inset 0 2px 0 rgba(255,255,255,0.25)",
            fontFamily: body.fontFamily,
            color: "white",
            fontSize: 50,
            fontWeight: 800,
            letterSpacing: -1,
          }}
        >
          Join the waitlist →
        </div>

        <div
          style={{
            opacity: urlOpacity,
            transform: `translateY(${urlY}px)`,
            fontFamily: body.fontFamily,
            color: "white",
            fontSize: 50,
            fontWeight: 700,
            letterSpacing: -0.5,
          }}
        >
          visualdrive.co.uk
        </div>

        <div
          style={{
            opacity: trialOpacity,
            transform: `translateY(${trialY}px)`,
            fontFamily: body.fontFamily,
            color: "#cbd5e1",
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          ✓ Free 7-day trial · No card needed
        </div>
      </div>
    </AbsoluteFill>
  );
};
