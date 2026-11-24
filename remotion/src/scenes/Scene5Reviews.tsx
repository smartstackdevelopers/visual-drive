import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: display } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
const { fontFamily: body } = loadFont("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });

const reviews = [
  {
    name: "Sarah M.",
    location: "Manchester",
    rating: 5,
    text: "Found my instructor in minutes! Passed first time thanks to the theory practice tools. The progress tracker really helped.",
    role: "Learner",
  },
  {
    name: "James T.",
    location: "London",
    rating: 5,
    text: "My bookings have tripled since joining Visual Drive. The earnings dashboard and invoicing save me hours every week.",
    role: "Instructor",
  },
  {
    name: "Emily R.",
    location: "Birmingham",
    rating: 5,
    text: "The skill progress tracking is brilliant. I could see exactly what I needed to work on. 100% recommend!",
    role: "Learner",
  },
];

export const Scene5Reviews = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, config: { damping: 20, stiffness: 100 } });

  const starCount = interpolate(frame, [25, 45], [0, 4.8], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const starOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{
        opacity: titleOpacity,
        transform: `scale(${titleScale})`,
        fontFamily: display, fontSize: 54, fontWeight: 800,
        color: "#0f172a", textAlign: "center", marginBottom: 10,
        textShadow: "0 2px 12px rgba(11,108,242,0.1)",
      }}>
        What People Are <span style={{ color: "#d97706" }}>Saying</span>
      </div>

      <div style={{
        opacity: starOpacity,
        display: "flex", alignItems: "center", gap: 12, marginBottom: 50,
      }}>
        <div style={{ fontFamily: display, fontSize: 44, fontWeight: 700, color: "#d97706" }}>
          {starCount.toFixed(1)}
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span key={star} style={{ fontSize: 30, color: star <= Math.round(starCount) ? "#d97706" : "#e2e8f0" }}>
              ★
            </span>
          ))}
        </div>
        <span style={{ fontFamily: body, fontSize: 18, color: "#64748b" }}>
          Average Rating
        </span>
      </div>

      <div style={{ display: "flex", gap: 28, maxWidth: 1600 }}>
        {reviews.map((review, i) => {
          const delay = 30 + i * 18;
          const cardY = interpolate(
            spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 100 } }),
            [0, 1], [60, 0]
          );
          const cardOpacity = interpolate(frame, [delay, delay + 20], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
          const float = Math.sin((frame - delay) * 0.03 + i * 1.5) * 4;

          return (
            <div key={i} style={{
              transform: `translateY(${cardY + float}px)`,
              opacity: cardOpacity,
              width: 480, padding: "32px 30px",
              background: "white",
              border: "1px solid #e2e8f0",
              borderRadius: 20,
              display: "flex", flexDirection: "column", gap: 16,
              boxShadow: "0 8px 32px rgba(15,23,42,0.08)",
            }}>
              <div style={{ display: "flex", gap: 3 }}>
                {Array.from({ length: review.rating }).map((_, s) => (
                  <span key={s} style={{ fontSize: 22, color: "#d97706" }}>★</span>
                ))}
              </div>

              <div style={{
                fontFamily: body, fontSize: 18, color: "#334155",
                lineHeight: 1.6, fontWeight: 400,
              }}>
                "{review.text}"
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto" }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: review.role === "Instructor"
                    ? "linear-gradient(135deg, #d97706, #b45309)"
                    : "linear-gradient(135deg, #3b8ef7, #0b6cf2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: display, fontSize: 18, fontWeight: 700, color: "white",
                }}>
                  {review.name[0]}
                </div>
                <div>
                  <div style={{ fontFamily: body, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
                    {review.name}
                  </div>
                  <div style={{ fontFamily: body, fontSize: 14, color: "#64748b" }}>
                    {review.role} · {review.location}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
