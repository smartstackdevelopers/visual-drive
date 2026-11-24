import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

export const Scene8CTA = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSp = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const textSp = spring({ frame: frame - 8, fps, config: { damping: 20, stiffness: 200 } });
  const urlSp = spring({ frame: frame - 18, fps, config: { damping: 20, stiffness: 200 } });
  const btn1 = spring({ frame: frame - 28, fps, config: { damping: 12, stiffness: 160 } });
  const btn2 = spring({ frame: frame - 36, fps, config: { damping: 12, stiffness: 160 } });

  const pulse = Math.sin(frame * 0.08) * 0.02;

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        position: "absolute", width: 800, height: 800, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 60%)",
        top: "35%", left: "50%", transform: "translate(-50%, -50%)",
      }} />

      <div style={{
        transform: `scale(${interpolate(logoSp, [0, 1], [0, 1]) + pulse})`,
        opacity: logoSp, width: 100, height: 100, borderRadius: 24,
        background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 20px 70px rgba(59,130,246,0.5)", marginBottom: 36,
      }}>
        <span style={{ color: "white", fontSize: 46, fontWeight: 800, letterSpacing: -2 }}>VD</span>
      </div>

      <div style={{
        opacity: textSp,
        transform: `translateY(${interpolate(textSp, [0, 1], [25, 0])}px)`,
        fontSize: 48, fontWeight: 800, color: "white", textAlign: "center",
        lineHeight: 1.2, letterSpacing: -1, marginBottom: 14,
      }}>
        Join Visual Drive<br />Today
      </div>

      <div style={{
        opacity: urlSp,
        transform: `translateY(${interpolate(urlSp, [0, 1], [15, 0])}px)`,
        fontSize: 26, fontWeight: 700, color: "#60a5fa", letterSpacing: 1, marginBottom: 40,
      }}>visualdrive.co.uk</div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
        <div style={{
          opacity: btn1, transform: `scale(${interpolate(btn1, [0, 1], [0.5, 1])})`,
          background: "linear-gradient(135deg, #22c55e, #16a34a)",
          borderRadius: 50, padding: "18px 48px",
          boxShadow: "0 8px 30px rgba(34,197,94,0.3)",
        }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: "white" }}>🎓 FREE FOR STUDENTS</span>
        </div>
        <div style={{
          opacity: btn2, transform: `scale(${interpolate(btn2, [0, 1], [0.5, 1])})`,
          background: "linear-gradient(135deg, #3b82f6, #2563eb)",
          borderRadius: 50, padding: "18px 48px",
          boxShadow: "0 8px 30px rgba(59,130,246,0.3)",
        }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: "white" }}>🚗 7-DAY FREE TRIAL</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene7CTA = Scene8CTA;
