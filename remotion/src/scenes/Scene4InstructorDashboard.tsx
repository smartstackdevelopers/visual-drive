import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: display } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
const { fontFamily: body } = loadFont("normal", { weights: ["400", "500"], subsets: ["latin"] });

export const Scene4InstructorDashboard = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(
    spring({ frame: frame - 5, fps, config: { damping: 20 } }),
    [0, 1], [40, 0]
  );
  const titleOpacity = interpolate(frame, [5, 25], [0, 1], { extrapolateRight: "clamp" });
  const scriptOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });
  const scriptY = interpolate(frame, [30, 50], [20, 0], { extrapolateRight: "clamp" });
  const imgScale = spring({ frame: frame - 15, fps, config: { damping: 20, stiffness: 80 } });
  const imgOpacity = interpolate(frame, [15, 35], [0, 1], { extrapolateRight: "clamp" });

  const features = [
    { icon: "💰", text: "Earnings & Invoices" },
    { icon: "📅", text: "Booking Management" },
    { icon: "👥", text: "Student Tracking" },
    { icon: "📊", text: "Business Analytics" },
  ];

  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row" }}>
      <div style={{
        width: "42%", padding: "80px 60px", display: "flex", flexDirection: "column",
        justifyContent: "center",
      }}>
        <div style={{
          opacity: labelOpacity,
          display: "flex", alignItems: "center", gap: 10, marginBottom: 16,
        }}>
          <div style={{ width: 36, height: 3, borderRadius: 2, background: "#d97706" }} />
          <span style={{
            fontFamily: body, fontSize: 15, fontWeight: 500,
            color: "#d97706", letterSpacing: 2.5, textTransform: "uppercase",
          }}>For Instructors</span>
        </div>

        <div style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontFamily: display, fontSize: 48, fontWeight: 800,
          color: "#0f172a", lineHeight: 1.15, marginBottom: 20,
          textShadow: "0 2px 12px rgba(11,108,242,0.1)",
        }}>
          Your <span style={{ color: "#d97706" }}>Business Command Centre</span>
        </div>

        <div style={{
          opacity: scriptOpacity,
          transform: `translateY(${scriptY}px)`,
          fontFamily: body, fontSize: 20, color: "#475569",
          lineHeight: 1.65, marginBottom: 35,
        }}>
          Track earnings, manage bookings, view analytics and generate invoices — everything to run your driving school in one place.
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {features.map((feat, i) => {
            const delay = 55 + i * 10;
            const x = interpolate(
              spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 130 } }),
              [0, 1], [-30, 0]
            );
            const opacity = interpolate(frame, [delay, delay + 15], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
            return (
              <div key={i} style={{
                transform: `translateX(${x}px)`, opacity,
                display: "flex", alignItems: "center", gap: 14,
                fontFamily: body, fontSize: 20, color: "#334155", fontWeight: 500,
              }}>
                <span style={{ fontSize: 26 }}>{feat.icon}</span>
                {feat.text}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{
        width: "58%", display: "flex", alignItems: "center", justifyContent: "center",
        padding: "40px 40px 40px 0",
      }}>
        <div style={{
          opacity: imgOpacity,
          transform: `scale(${imgScale})`,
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
              visualdrive.co.uk/instructor-dashboard
            </div>
          </div>
          <Img
            src={staticFile("images/instructor-dashboard.jpg")}
            style={{ width: "100%", display: "block" }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
