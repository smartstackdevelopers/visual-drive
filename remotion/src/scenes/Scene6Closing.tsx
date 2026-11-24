import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: display } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });
const { fontFamily: body } = loadFont("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

export const Scene6Closing = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });
  const pulse = Math.sin(frame * 0.06) * 0.04 + 1;

  const titleOpacity = interpolate(frame, [8, 22], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(
    spring({ frame: frame - 8, fps, config: { damping: 18 } }),
    [0, 1], [35, 0]
  );

  const subOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(frame, [25, 40], [20, 0], { extrapolateRight: "clamp" });

  const ctaScale = spring({ frame: frame - 42, fps, config: { damping: 10, stiffness: 130 } });
  const ctaOpacity = interpolate(frame, [42, 55], [0, 1], { extrapolateRight: "clamp" });

  const trialScale = spring({ frame: frame - 52, fps, config: { damping: 12, stiffness: 140 } });
  const trialOpacity = interpolate(frame, [52, 65], [0, 1], { extrapolateRight: "clamp" });

  const ctaGlow = Math.sin(frame * 0.08) * 8 + 30;

  const urlOpacity = interpolate(frame, [65, 80], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{
        position: "absolute",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(11,108,242,0.08) 0%, transparent 65%)",
      }} />

      <div style={{
        transform: `scale(${logoScale * pulse})`,
        width: 100, height: 100, borderRadius: 24,
        background: "linear-gradient(135deg, #0b6cf2, #3b8ef7)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 30,
        boxShadow: "0 25px 80px rgba(11,108,242,0.2), 0 0 0 1px rgba(11,108,242,0.1)",
      }}>
        <span style={{ fontFamily: display, fontSize: 40, color: "white", fontWeight: 800, letterSpacing: -1 }}>VD</span>
      </div>

      <div style={{
        opacity: titleOpacity,
        transform: `translateY(${titleY}px)`,
        fontFamily: display, fontSize: 62, fontWeight: 800,
        color: "#0f172a", textAlign: "center", lineHeight: 1.15,
        textShadow: "0 2px 12px rgba(11,108,242,0.1)",
      }}>
        Ready to Get <span style={{ color: "#0b6cf2" }}>Started?</span>
      </div>

      <div style={{
        opacity: subOpacity,
        transform: `translateY(${subY}px)`,
        fontFamily: body, fontSize: 24, color: "#475569",
        marginTop: 16, textAlign: "center", maxWidth: 550, lineHeight: 1.5,
      }}>
        Join thousands of learners and instructors already using Visual Drive.
      </div>

      <div style={{ display: "flex", gap: 18, marginTop: 40 }}>
        <div style={{
          opacity: ctaOpacity,
          transform: `scale(${ctaScale})`,
          background: "linear-gradient(135deg, #0b6cf2, #3b8ef7)",
          borderRadius: 14, padding: "18px 38px",
          fontFamily: body, fontSize: 20, fontWeight: 600, color: "white",
          boxShadow: `0 ${ctaGlow}px ${ctaGlow + 20}px rgba(11,108,242,0.3)`,
        }}>
          Find an Instructor
        </div>
        <div style={{
          opacity: trialOpacity,
          transform: `scale(${trialScale})`,
          background: "linear-gradient(135deg, #d97706, #b45309)",
          borderRadius: 14, padding: "18px 38px",
          fontFamily: body, fontSize: 20, fontWeight: 600, color: "white",
          boxShadow: `0 ${ctaGlow}px ${ctaGlow + 20}px rgba(217,119,6,0.25)`,
        }}>
          7-Day Free Trial
        </div>
      </div>

      <div style={{
        opacity: urlOpacity,
        marginTop: 30,
        fontFamily: body, fontSize: 18, color: "#94a3b8",
        letterSpacing: 1.5,
      }}>
        visualdrive.co.uk
      </div>
    </AbsoluteFill>
  );
};
