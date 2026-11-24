import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

const features = [
  { emoji: "🔍", text: "Find verified instructors" },
  { emoji: "📅", text: "Book lessons instantly" },
  { emoji: "📊", text: "Track your progress" },
  { emoji: "⭐", text: "800+ theory questions" },
  { emoji: "💰", text: "Free for learners" },
];

export const Scene3Features = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 28,
        padding: "0 80px",
        width: "100%",
      }}>
        {features.map((f, i) => {
          const sp = spring({ frame: frame - i * 12, fps, config: { damping: 18, stiffness: 180 } });
          const x = interpolate(sp, [0, 1], [-400, 0]);

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                opacity: sp,
                transform: `translateX(${x}px)`,
                background: "rgba(255,255,255,0.06)",
                borderRadius: 20,
                padding: "28px 36px",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span style={{ fontSize: 44 }}>{f.emoji}</span>
              <span style={{
                fontSize: 32,
                fontWeight: 700,
                color: "white",
                letterSpacing: -0.5,
              }}>
                {f.text}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
