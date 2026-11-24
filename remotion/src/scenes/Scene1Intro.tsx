import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: display } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });
const { fontFamily: body } = loadFont("normal", { weights: ["400", "500"], subsets: ["latin"] });

export const Scene1Intro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });
  const logoRotate = interpolate(
    spring({ frame, fps, config: { damping: 20, stiffness: 80 } }),
    [0, 1], [15, 0]
  );

  const words = ["The", "UK's", "Smartest", "Driving", "Lesson", "Platform"];
  const titleElements = words.map((word, i) => {
    const delay = 8 + i * 4;
    const y = interpolate(
      spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 140 } }),
      [0, 1], [50, 0]
    );
    const opacity = interpolate(frame, [delay, delay + 8], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
    const isHighlight = word === "Driving" || word === "Lesson";
    return { word, y, opacity, isHighlight };
  });

  const subtitleOpacity = interpolate(frame, [40, 55], [0, 1], { extrapolateRight: "clamp" });
  const subtitleY = interpolate(frame, [40, 55], [20, 0], { extrapolateRight: "clamp" });

  const badge1 = spring({ frame: frame - 65, fps, config: { damping: 12, stiffness: 160 } });
  const badge2 = spring({ frame: frame - 72, fps, config: { damping: 12, stiffness: 160 } });
  const badge3 = spring({ frame: frame - 79, fps, config: { damping: 12, stiffness: 160 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{
        transform: `scale(${logoScale}) rotate(${logoRotate}deg)`,
        width: 110, height: 110, borderRadius: 26,
        background: "linear-gradient(135deg, #0b6cf2, #3b8ef7)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 35,
        boxShadow: "0 25px 80px rgba(11,108,242,0.25), 0 0 0 1px rgba(11,108,242,0.1)",
      }}>
        <span style={{ fontFamily: display, fontSize: 38, color: "white", fontWeight: 800, letterSpacing: -1 }}>VD</span>
      </div>

      <div style={{
        display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 18px",
        maxWidth: 900,
      }}>
        {titleElements.map((el, i) => (
          <span key={i} style={{
            fontFamily: display, fontSize: 72, fontWeight: 800,
            color: el.isHighlight ? "#0b6cf2" : "#0f172a",
            transform: `translateY(${el.y}px)`,
            opacity: el.opacity,
            lineHeight: 1.15,
            textShadow: "0 2px 12px rgba(11,108,242,0.12)",
          }}>
            {el.word}
          </span>
        ))}
      </div>

      <div style={{
        width: interpolate(frame, [35, 55], [0, 500], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }),
        height: 3,
        background: "linear-gradient(90deg, transparent, #0b6cf2, transparent)",
        marginTop: 25, marginBottom: 20, borderRadius: 2,
      }} />

      <div style={{
        opacity: subtitleOpacity,
        transform: `translateY(${subtitleY}px)`,
        fontFamily: body, fontSize: 28, color: "#334155",
        textAlign: "center", maxWidth: 650, fontWeight: 500, lineHeight: 1.5,
      }}>
        Book lessons, track progress & grow your business — all in one place.
      </div>

      <div style={{ display: "flex", gap: 20, marginTop: 40 }}>
        {[
          { label: "25,000+ Learners", scale: badge1, color: "#0b6cf2" },
          { label: "500+ Instructors", scale: badge2, color: "#3b8ef7" },
          { label: "4.8★ Average", scale: badge3, color: "#1565ed" },
        ].map((badge, i) => (
          <div key={i} style={{
            transform: `scale(${badge.scale})`,
            background: "white",
            border: `2px solid ${badge.color}30`,
            borderRadius: 30, padding: "12px 30px",
            fontFamily: body, fontSize: 16, color: badge.color,
            fontWeight: 500, letterSpacing: 0.5,
            boxShadow: "0 4px 16px rgba(11,108,242,0.08)",
          }}>
            {badge.label}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
