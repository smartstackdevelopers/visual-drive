import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

const stats = [
  { value: "25k+", label: "Lessons Booked" },
  { value: "3,200+", label: "Verified Instructors" },
  { value: "4.8★", label: "Average Rating" },
];

export const Scene4Stats = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSp = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        opacity: titleSp,
        transform: `translateY(${interpolate(titleSp, [0, 1], [40, 0])}px)`,
        fontSize: 44,
        fontWeight: 800,
        color: "white",
        textAlign: "center",
        marginBottom: 80,
        letterSpacing: -1,
      }}>
        Trusted by thousands
      </div>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 40,
        alignItems: "center",
      }}>
        {stats.map((s, i) => {
          const sp = spring({ frame: frame - 15 - i * 15, fps, config: { damping: 12, stiffness: 150 } });

          return (
            <div
              key={i}
              style={{
                textAlign: "center",
                opacity: sp,
                transform: `scale(${interpolate(sp, [0, 1], [0.3, 1])})`,
              }}
            >
              <div style={{
                fontSize: 96,
                fontWeight: 800,
                background: "linear-gradient(135deg, #60a5fa, #3b82f6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                lineHeight: 1.1,
              }}>
                {s.value}
              </div>
              <div style={{
                fontSize: 26,
                fontWeight: 700,
                color: "rgba(255,255,255,0.5)",
                marginTop: 4,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}>
                {s.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
