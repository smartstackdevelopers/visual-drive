import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

export const Scene1Hook = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 15, stiffness: 180 } });
  const line1 = spring({ frame: frame - 8, fps, config: { damping: 20, stiffness: 200 } });
  const line2 = spring({ frame: frame - 16, fps, config: { damping: 20, stiffness: 200 } });
  const line3 = spring({ frame: frame - 24, fps, config: { damping: 20, stiffness: 200 } });
  const subOp = interpolate(frame, [35, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pulse = interpolate(frame, [0, 75], [0, Math.PI * 2.5]);
  const glowOp = 0.15 + Math.sin(pulse) * 0.08;

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        position: "absolute", width: 600, height: 600, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(59,130,246,${glowOp}) 0%, transparent 70%)`,
        top: "30%", left: "50%", transform: "translate(-50%, -50%)",
      }} />

      <div style={{
        transform: `scale(${logoScale})`, marginBottom: 36,
        width: 90, height: 90, borderRadius: 22,
        background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 20px 60px rgba(59,130,246,0.4)",
      }}>
        <span style={{ color: "white", fontSize: 40, fontWeight: 800, letterSpacing: -2 }}>VD</span>
      </div>

      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{
          transform: `translateY(${interpolate(line1, [0, 1], [50, 0])}px)`, opacity: line1,
          fontSize: 62, fontWeight: 800, color: "white", lineHeight: 1.1, letterSpacing: -2,
        }}>Learn to Drive.</div>
        <div style={{
          transform: `translateY(${interpolate(line2, [0, 1], [50, 0])}px)`, opacity: line2,
          fontSize: 62, fontWeight: 800, color: "white", lineHeight: 1.1, letterSpacing: -2,
        }}>Teach to Drive.</div>
        <div style={{
          transform: `translateY(${interpolate(line3, [0, 1], [50, 0])}px)`, opacity: line3,
          fontSize: 62, fontWeight: 800, lineHeight: 1.1, letterSpacing: -2,
          background: "linear-gradient(90deg, #60a5fa, #3b82f6)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>One Platform.</div>
      </div>

      <div style={{
        opacity: subOp, marginTop: 24, fontSize: 24,
        color: "rgba(255,255,255,0.5)", fontWeight: 700, letterSpacing: 4, textTransform: "uppercase",
      }}>visualdrive.co.uk</div>
    </AbsoluteFill>
  );
};
