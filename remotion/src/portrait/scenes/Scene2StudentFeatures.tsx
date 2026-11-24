import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate, staticFile, Img } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

const features = [
  { emoji: "📚", text: "800+ theory questions" },
  { emoji: "🔍", text: "Find verified instructors" },
  { emoji: "📅", text: "Book lessons instantly" },
  { emoji: "📊", text: "Track your progress" },
  { emoji: "🎯", text: "Hazard perception practice" },
  { emoji: "🏆", text: "Mock tests & leaderboards" },
];

export const Scene2StudentFeatures = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSp = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });
  const badgeSp = spring({ frame: frame - 5, fps, config: { damping: 15, stiffness: 180 } });
  const screenshotSp = spring({ frame: frame - 70, fps, config: { damping: 18, stiffness: 140 } });
  const float = Math.sin(frame * 0.04) * 4;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Header */}
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center" }}>
        <div style={{
          opacity: badgeSp,
          transform: `scale(${interpolate(badgeSp, [0, 1], [0.5, 1])})`,
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: 40, padding: "10px 24px", marginBottom: 16,
        }}>
          <span style={{ fontSize: 20 }}>🎓</span>
          <span style={{ color: "#4ade80", fontSize: 18, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
            FOR STUDENTS
          </span>
        </div>
        <div style={{
          opacity: titleSp,
          transform: `translateY(${interpolate(titleSp, [0, 1], [30, 0])}px)`,
          fontSize: 42, fontWeight: 800, color: "white", letterSpacing: -1, marginTop: 12, lineHeight: 1.2,
        }}>
          Everything you need<br />to pass — 100% FREE
        </div>
      </div>

      {/* Feature cards */}
      <div style={{
        position: "absolute", top: 360, left: 60, right: 60,
        display: "flex", flexDirection: "column", gap: 14,
      }}>
        {features.map((f, i) => {
          const sp = spring({ frame: frame - 15 - i * 7, fps, config: { damping: 18, stiffness: 180 } });
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 16,
              opacity: sp,
              transform: `translateX(${interpolate(sp, [0, 1], [-300, 0])}px)`,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 14, padding: "18px 24px",
              border: "1px solid rgba(255,255,255,0.08)",
            }}>
              <span style={{ fontSize: 30 }}>{f.emoji}</span>
              <span style={{ fontSize: 23, fontWeight: 700, color: "white", letterSpacing: -0.3 }}>{f.text}</span>
            </div>
          );
        })}
      </div>

      {/* Student dashboard screenshot */}
      <div style={{
        position: "absolute", bottom: 80, left: 0, right: 0,
        display: "flex", justifyContent: "center",
      }}>
        <div style={{
          opacity: screenshotSp,
          transform: `translateY(${interpolate(screenshotSp, [0, 1], [60, float])}px) rotate(${interpolate(screenshotSp, [0, 1], [5, -1])}deg)`,
          width: 480, borderRadius: 16, overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.1)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        }}>
          <Img src={staticFile("images/student-dashboard.jpg")} style={{ width: "100%", display: "block" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
