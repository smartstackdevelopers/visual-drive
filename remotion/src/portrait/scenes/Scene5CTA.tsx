import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

export const Scene5CTA = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSp = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const textSp = spring({ frame: frame - 10, fps, config: { damping: 20, stiffness: 200 } });
  const urlSp = spring({ frame: frame - 25, fps, config: { damping: 20, stiffness: 200 } });
  const btnSp = spring({ frame: frame - 35, fps, config: { damping: 12, stiffness: 160 } });

  const pulse = Math.sin(frame * 0.08) * 0.03;

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      {/* Big glow */}
      <div style={{
        position: "absolute",
        width: 800, height: 800,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 60%)",
        top: "35%", left: "50%",
        transform: "translate(-50%, -50%)",
      }} />

      {/* Logo */}
      <div style={{
        transform: `scale(${interpolate(logoSp, [0, 1], [0, 1]) + pulse})`,
        opacity: logoSp,
        width: 120, height: 120,
        borderRadius: 28,
        background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 20px 80px rgba(59,130,246,0.5)",
        marginBottom: 50,
      }}>
        <span style={{ color: "white", fontSize: 54, fontWeight: 800, letterSpacing: -2 }}>VD</span>
      </div>

      <div style={{
        opacity: textSp,
        transform: `translateY(${interpolate(textSp, [0, 1], [30, 0])}px)`,
        fontSize: 52,
        fontWeight: 800,
        color: "white",
        textAlign: "center",
        lineHeight: 1.2,
        letterSpacing: -1,
        marginBottom: 20,
      }}>
        Start Driving<br />Today
      </div>

      <div style={{
        opacity: urlSp,
        transform: `translateY(${interpolate(urlSp, [0, 1], [20, 0])}px)`,
        fontSize: 30,
        fontWeight: 700,
        color: "#60a5fa",
        letterSpacing: 1,
        marginBottom: 50,
      }}>
        visualdrive.co.uk
      </div>

      {/* CTA button */}
      <div style={{
        opacity: btnSp,
        transform: `scale(${interpolate(btnSp, [0, 1], [0.5, 1])})`,
        background: "linear-gradient(135deg, #3b82f6, #2563eb)",
        borderRadius: 60,
        padding: "24px 64px",
        boxShadow: "0 10px 40px rgba(59,130,246,0.4)",
      }}>
        <span style={{
          fontSize: 28,
          fontWeight: 800,
          color: "white",
          letterSpacing: 1,
        }}>
          FREE FOR LEARNERS
        </span>
      </div>
    </AbsoluteFill>
  );
};
