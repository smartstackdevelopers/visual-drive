import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { display, body } from "../fonts";
import { IconTeam, IconCourse, IconChart, IconBranded } from "../components/Icons";

// Scene 5 — DRIVING SCHOOLS — £79.99/mo
const features = [
  { label: "Manage your team", sub: "Add & assign instructors", Icon: IconTeam },
  { label: "Build courses", sub: "Custom packages & pricing", Icon: IconCourse },
  { label: "School-wide bookings", sub: "One unified calendar", Icon: IconChart },
  { label: "Branded experience", sub: "Your logo, your colours", Icon: IconBranded },
];

export const Scene5Schools: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tagOpacity = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp" });
  const tagY = interpolate(spring({ frame, fps, config: { damping: 16 } }), [0, 1], [25, 0]);

  const headerOpacity = interpolate(frame, [16, 44], [0, 1], { extrapolateRight: "clamp" });
  const headerY = interpolate(spring({ frame: frame - 16, fps, config: { damping: 18 } }), [0, 1], [30, 0]);

  const priceSpring = spring({ frame: frame - 175, fps, config: { damping: 13, stiffness: 90 } });
  const priceScale = interpolate(priceSpring, [0, 1], [0.7, 1]);
  const priceOpacity = interpolate(frame, [175, 205], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ padding: "200px 60px 90px", justifyContent: "space-between" }}>
      {/* Audience tag + header */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            padding: "12px 30px",
            borderRadius: 999,
            background: "rgba(168,85,247,0.18)",
            border: "1.5px solid rgba(192,132,252,0.5)",
            fontFamily: body.fontFamily,
            color: "#e9d5ff",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 5,
            textTransform: "uppercase",
            opacity: tagOpacity,
            transform: `translateY(${tagY}px)`,
          }}
        >
          For Driving Schools
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: display.fontFamily,
            color: "white",
            fontSize: 86,
            fontWeight: 900,
            letterSpacing: -2.5,
            lineHeight: 1.0,
            opacity: headerOpacity,
            transform: `translateY(${headerY}px)`,
          }}
        >
          Scale your
          <br />
          <span style={{ color: "#a855f7", fontStyle: "italic" }}>whole team.</span>
        </div>
      </div>

      {/* Feature cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {features.map((f, i) => {
          const start = 50 + i * 22;
          const sp = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 100 } });
          const x = interpolate(sp, [0, 1], [90, 0]);
          const op = interpolate(frame, [start, start + 22], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div
              key={f.label}
              style={{
                opacity: op,
                transform: `translateX(${x}px)`,
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "22px 28px",
                background: "linear-gradient(135deg, rgba(168,85,247,0.14), rgba(107,33,168,0.06))",
                border: "1.5px solid rgba(192,132,252,0.28)",
                borderRadius: 24,
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 20,
                  background: "linear-gradient(135deg, #a855f7, #6b21a8)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), 0 8px 20px rgba(168,85,247,0.4)",
                }}
              >
                <f.Icon size={42} color="white" />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: body.fontFamily,
                    color: "white",
                    fontSize: 40,
                    fontWeight: 700,
                    letterSpacing: -0.5,
                    lineHeight: 1.1,
                  }}
                >
                  {f.label}
                </div>
                <div
                  style={{
                    fontFamily: body.fontFamily,
                    color: "#a78bfa",
                    fontSize: 26,
                    fontWeight: 500,
                    marginTop: 4,
                  }}
                >
                  {f.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Price */}
      <div style={{ textAlign: "center", opacity: priceOpacity, transform: `scale(${priceScale})` }}>
        <div
          style={{
            fontFamily: body.fontFamily,
            color: "#94a3b8",
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 5,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          Just
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontFamily: display.fontFamily, color: "white", fontSize: 170, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}>£79</span>
          <span style={{ fontFamily: display.fontFamily, color: "#a855f7", fontSize: 100, fontWeight: 900, letterSpacing: -3 }}>.99</span>
          <span style={{ fontFamily: body.fontFamily, color: "#cbd5e1", fontSize: 38, fontWeight: 600, marginLeft: 8 }}>/mo</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
