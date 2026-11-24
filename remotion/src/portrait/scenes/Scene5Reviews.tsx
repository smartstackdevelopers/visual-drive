import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, interpolate, staticFile, Img } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

const reviews = [
  {
    name: "Sarah M.",
    location: "Manchester",
    stars: 5,
    text: "Passed first time! My instructor was amazing and the theory practice helped so much.",
    avatar: "🙋‍♀️",
    color: "#4ade80",
  },
  {
    name: "James T.",
    location: "London",
    stars: 5,
    text: "Best platform for finding instructors. Booking was instant and easy!",
    avatar: "🙋‍♂️",
    color: "#60a5fa",
  },
  {
    name: "Emily R.",
    location: "Birmingham",
    stars: 5,
    text: "The mock tests are brilliant. I scored 49/50 on my real theory test!",
    avatar: "👩",
    color: "#f472b6",
  },
];

export const Scene5Reviews = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSp = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });
  const starsSp = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 180 } });

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Title */}
      <div style={{
        position: "absolute", top: 120, left: 0, right: 0, textAlign: "center",
      }}>
        <div style={{
          opacity: titleSp,
          transform: `translateY(${interpolate(titleSp, [0, 1], [30, 0])}px)`,
          fontSize: 44, fontWeight: 800, color: "white", letterSpacing: -1,
          lineHeight: 1.2,
        }}>
          What our users say
        </div>

        {/* Star rating bar */}
        <div style={{
          opacity: starsSp,
          transform: `scale(${interpolate(starsSp, [0, 1], [0.5, 1])})`,
          display: "flex", justifyContent: "center", alignItems: "center", gap: 6,
          marginTop: 16,
        }}>
          {[...Array(5)].map((_, i) => (
            <span key={i} style={{ fontSize: 32, color: "#fbbf24" }}>★</span>
          ))}
          <span style={{ fontSize: 24, fontWeight: 700, color: "rgba(255,255,255,0.6)", marginLeft: 8 }}>
            4.8 average
          </span>
        </div>
      </div>

      {/* Review cards */}
      <div style={{
        position: "absolute", top: 340, left: 50, right: 50,
        display: "flex", flexDirection: "column", gap: 22,
      }}>
        {reviews.map((r, i) => {
          const sp = spring({ frame: frame - 18 - i * 12, fps, config: { damping: 16, stiffness: 160 } });
          const float = Math.sin((frame - i * 20) * 0.04) * 3;

          return (
            <div key={i} style={{
              opacity: sp,
              transform: `translateY(${interpolate(sp, [0, 1], [80, float])}px) scale(${interpolate(sp, [0, 1], [0.85, 1])})`,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 20, padding: "24px 28px",
            }}>
              {/* Header row */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: "50%",
                  background: `linear-gradient(135deg, ${r.color}33, ${r.color}66)`,
                  border: `2px solid ${r.color}44`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24,
                }}>
                  {r.avatar}
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "white" }}>{r.name}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.4)" }}>{r.location}</div>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", gap: 2 }}>
                  {[...Array(r.stars)].map((_, j) => (
                    <span key={j} style={{ fontSize: 16, color: "#fbbf24" }}>★</span>
                  ))}
                </div>
              </div>
              {/* Quote */}
              <div style={{
                fontSize: 19, fontWeight: 600, color: "rgba(255,255,255,0.75)",
                lineHeight: 1.4, fontStyle: "italic",
              }}>
                "{r.text}"
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom screenshot peek */}
      <div style={{
        position: "absolute", bottom: 60, left: 0, right: 0,
        display: "flex", justifyContent: "center",
      }}>
        {(() => {
          const sp = spring({ frame: frame - 55, fps, config: { damping: 18, stiffness: 150 } });
          return (
            <div style={{
              opacity: sp,
              transform: `translateY(${interpolate(sp, [0, 1], [40, 0])}px)`,
              width: 320, borderRadius: 16, overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.1)",
              boxShadow: "0 15px 40px rgba(0,0,0,0.4)",
            }}>
              <Img src={staticFile("images/reviews-section.jpg")} style={{ width: "100%", display: "block" }} />
            </div>
          );
        })()}
      </div>
    </AbsoluteFill>
  );
};
