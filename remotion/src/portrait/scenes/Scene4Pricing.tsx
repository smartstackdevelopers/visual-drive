import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

export const Scene4Pricing = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSp = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });
  const card1 = spring({ frame: frame - 12, fps, config: { damping: 15, stiffness: 160 } });
  const card2 = spring({ frame: frame - 22, fps, config: { damping: 15, stiffness: 160 } });
  const trialBadge = spring({ frame: frame - 35, fps, config: { damping: 10, stiffness: 140 } });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        opacity: titleSp,
        transform: `translateY(${interpolate(titleSp, [0, 1], [30, 0])}px)`,
        fontSize: 44, fontWeight: 800, color: "white", textAlign: "center",
        letterSpacing: -1, marginBottom: 50,
      }}>
        Simple Pricing
      </div>

      {/* Student Card */}
      <div style={{
        opacity: card1,
        transform: `translateY(${interpolate(card1, [0, 1], [60, 0])}px) scale(${interpolate(card1, [0, 1], [0.8, 1])})`,
        background: "rgba(34,197,94,0.08)",
        border: "2px solid rgba(34,197,94,0.25)",
        borderRadius: 24, padding: "32px 48px",
        textAlign: "center", marginBottom: 24,
        width: 800,
      }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#4ade80", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
          🎓 Students
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, color: "white", lineHeight: 1 }}>FREE</div>
        <div style={{ fontSize: 22, color: "rgba(255,255,255,0.5)", fontWeight: 600, marginTop: 6 }}>Forever • No card needed</div>
      </div>

      {/* Instructor Card */}
      <div style={{
        opacity: card2,
        transform: `translateY(${interpolate(card2, [0, 1], [60, 0])}px) scale(${interpolate(card2, [0, 1], [0.8, 1])})`,
        background: "rgba(59,130,246,0.08)",
        border: "2px solid rgba(59,130,246,0.25)",
        borderRadius: 24, padding: "32px 48px",
        textAlign: "center",
        width: 800,
      }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#60a5fa", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
          🚗 Instructors
        </div>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 4 }}>
          <span style={{ fontSize: 72, fontWeight: 800, color: "white", lineHeight: 1 }}>£8.99</span>
          <span style={{ fontSize: 26, color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>/month</span>
        </div>
      </div>

      {/* Trial badge */}
      <div style={{
        opacity: trialBadge,
        transform: `scale(${interpolate(trialBadge, [0, 1], [0.3, 1])})`,
        marginTop: 30,
        background: "linear-gradient(135deg, #f59e0b, #d97706)",
        borderRadius: 50, padding: "14px 40px",
        boxShadow: "0 8px 30px rgba(245,158,11,0.3)",
      }}>
        <span style={{ fontSize: 24, fontWeight: 800, color: "white", letterSpacing: 1 }}>
          🎉 7-DAY FREE TRIAL • NO CARD REQUIRED
        </span>
      </div>
    </AbsoluteFill>
  );
};
