import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { display, body } from "../fonts";
import { IconProfile, IconCalendar, IconEarnings, IconProgress } from "../components/Icons";

// Scene 4 — INSTRUCTORS — £8.99/mo
const features = [
  { label: "Your own profile", sub: "Get found & booked", Icon: IconProfile },
  { label: "Smart bookings", sub: "Calendar & reminders", Icon: IconCalendar },
  { label: "Earnings & invoices", sub: "Track every lesson", Icon: IconEarnings },
  { label: "Student progress", sub: "Notes & lesson plans", Icon: IconProgress },
];

export const Scene4Instructors: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tagOpacity = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp" });
  const tagY = interpolate(spring({ frame, fps, config: { damping: 16 } }), [0, 1], [25, 0]);

  const headerOpacity = interpolate(frame, [16, 44], [0, 1], { extrapolateRight: "clamp" });
  const headerY = interpolate(spring({ frame: frame - 16, fps, config: { damping: 18 } }), [0, 1], [30, 0]);

  const priceSpring = spring({ frame: frame - 200, fps, config: { damping: 13, stiffness: 90 } });
  const priceScale = interpolate(priceSpring, [0, 1], [0.7, 1]);
  const priceOpacity = interpolate(frame, [200, 230], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ padding: "200px 60px 90px", justifyContent: "space-between" }}>
      {/* Audience tag + header */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            padding: "12px 30px",
            borderRadius: 999,
            background: "rgba(59,130,246,0.18)",
            border: "1.5px solid rgba(96,165,250,0.5)",
            fontFamily: body.fontFamily,
            color: "#bfdbfe",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 5,
            textTransform: "uppercase",
            opacity: tagOpacity,
            transform: `translateY(${tagY}px)`,
          }}
        >
          For Instructors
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
          Built for the
          <br />
          <span style={{ color: "#3b82f6", fontStyle: "italic" }}>solo pro.</span>
        </div>
      </div>

      {/* Feature cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {features.map((f, i) => {
          const start = 50 + i * 22;
          const sp = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 100 } });
          const x = interpolate(sp, [0, 1], [-90, 0]);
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
                background: "linear-gradient(135deg, rgba(59,130,246,0.14), rgba(30,64,175,0.06))",
                border: "1.5px solid rgba(96,165,250,0.28)",
                borderRadius: 24,
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 20,
                  background: "linear-gradient(135deg, #3b82f6, #1e3a8a)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), 0 8px 20px rgba(59,130,246,0.4)",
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
                    color: "#94a3b8",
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
          From just
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontFamily: display.fontFamily, color: "white", fontSize: 190, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}>£8</span>
          <span style={{ fontFamily: display.fontFamily, color: "#3b82f6", fontSize: 110, fontWeight: 900, letterSpacing: -3 }}>.99</span>
          <span style={{ fontFamily: body.fontFamily, color: "#cbd5e1", fontSize: 38, fontWeight: 600, marginLeft: 8 }}>/mo</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
