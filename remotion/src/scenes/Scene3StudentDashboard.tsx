import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: display } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
const { fontFamily: body } = loadFont("normal", { weights: ["400", "500"], subsets: ["latin"] });

export const Scene3StudentDashboard = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imgX = interpolate(
    spring({ frame, fps, config: { damping: 20, stiffness: 80 } }),
    [0, 1], [100, 0]
  );
  const imgOpacity = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });
  const labelOpacity = interpolate(frame, [10, 25], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(
    spring({ frame: frame - 15, fps, config: { damping: 20 } }),
    [0, 1], [40, 0]
  );
  const titleOpacity = interpolate(frame, [15, 35], [0, 1], { extrapolateRight: "clamp" });
  const scriptOpacity = interpolate(frame, [35, 55], [0, 1], { extrapolateRight: "clamp" });
  const scriptY = interpolate(frame, [35, 55], [20, 0], { extrapolateRight: "clamp" });

  const stats = [
    { value: "78%", label: "Theory Mastery", color: "#16a34a" },
    { value: "12", label: "Days to Test", color: "#0b6cf2" },
    { value: "5🔥", label: "Study Streak", color: "#d97706" },
  ];

  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row" }}>
      <div style={{
        width: "55%", display: "flex", alignItems: "center", justifyContent: "center",
        padding: "40px 0 40px 40px",
      }}>
        <div style={{
          opacity: imgOpacity,
          transform: `translateX(${imgX}px)`,
          borderRadius: 16, overflow: "hidden",
          boxShadow: "0 20px 60px rgba(15,23,42,0.15), 0 0 0 1px rgba(11,108,242,0.08)",
          width: "100%",
        }}>
          <div style={{
            height: 36, background: "#1e293b",
            display: "flex", alignItems: "center", gap: 7, paddingLeft: 14,
          }}>
            <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#ef4444" }} />
            <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#eab308" }} />
            <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#22c55e" }} />
            <div style={{
              marginLeft: 14, background: "rgba(255,255,255,0.06)", borderRadius: 6,
              padding: "4px 16px", fontFamily: body, fontSize: 11, color: "rgba(255,255,255,0.35)",
            }}>
              visualdrive.co.uk/student-dashboard
            </div>
          </div>
          <Img
            src={staticFile("images/student-dashboard.jpg")}
            style={{ width: "100%", display: "block" }}
          />
        </div>
      </div>

      <div style={{
        width: "45%", padding: "80px 60px", display: "flex", flexDirection: "column",
        justifyContent: "center",
      }}>
        <div style={{
          opacity: labelOpacity,
          display: "flex", alignItems: "center", gap: 10, marginBottom: 16,
        }}>
          <div style={{ width: 36, height: 3, borderRadius: 2, background: "#16a34a" }} />
          <span style={{
            fontFamily: body, fontSize: 15, fontWeight: 500,
            color: "#16a34a", letterSpacing: 2.5, textTransform: "uppercase",
          }}>For Learners</span>
        </div>

        <div style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontFamily: display, fontSize: 48, fontWeight: 800,
          color: "#0f172a", lineHeight: 1.15, marginBottom: 20,
          textShadow: "0 2px 12px rgba(11,108,242,0.1)",
        }}>
          Your <span style={{ color: "#16a34a" }}>Learning Hub</span>
        </div>

        <div style={{
          opacity: scriptOpacity,
          transform: `translateY(${scriptY}px)`,
          fontFamily: body, fontSize: 20, color: "#475569",
          lineHeight: 1.65, marginBottom: 35,
        }}>
          Track theory progress, monitor your skills, count down to test day, and keep your study streak alive — all from one dashboard.
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {stats.map((stat, i) => {
            const cardScale = spring({ frame: frame - 60 - i * 10, fps, config: { damping: 15, stiffness: 140 } });
            const cardOpacity = interpolate(frame, [60 + i * 10, 75 + i * 10], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
            return (
              <div key={i} style={{
                transform: `scale(${cardScale})`,
                opacity: cardOpacity,
                display: "flex", alignItems: "center", gap: 16,
                background: "white",
                border: `2px solid ${stat.color}20`,
                borderRadius: 14, padding: "16px 22px",
                boxShadow: "0 4px 16px rgba(15,23,42,0.06)",
              }}>
                <div style={{
                  fontFamily: display, fontSize: 34, fontWeight: 700, color: stat.color,
                  minWidth: 70,
                }}>
                  {stat.value}
                </div>
                <div style={{
                  fontFamily: body, fontSize: 17, color: "#334155", fontWeight: 500,
                }}>
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
