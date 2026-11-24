import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, staticFile, Img, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

export const Scene2Screenshots = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });

  const screenshots = [
    { src: staticFile("images/screenshot-hero.png"), delay: 10, label: "Homepage" },
    { src: staticFile("images/screenshot-find.png"), delay: 25, label: "Find Instructors" },
    { src: staticFile("images/screenshot-pricing.png"), delay: 40, label: "Pricing" },
  ];

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Title */}
      <div style={{
        position: "absolute",
        top: 120,
        left: 0, right: 0,
        textAlign: "center",
        opacity: titleSpring,
        transform: `translateY(${interpolate(titleSpring, [0, 1], [40, 0])}px)`,
      }}>
        <span style={{
          fontSize: 48,
          fontWeight: 800,
          color: "white",
          letterSpacing: -1,
        }}>
          Beautiful. Simple. Powerful.
        </span>
      </div>

      {/* Stacked phone screenshots */}
      <div style={{
        position: "absolute",
        top: 280,
        left: 0, right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: -20,
      }}>
        {screenshots.map((s, i) => {
          const sp = spring({ frame: frame - s.delay, fps, config: { damping: 15, stiffness: 150 } });
          const xOffset = (i - 1) * 220;
          const rotation = (i - 1) * 6;
          const yOff = Math.abs(i - 1) * 40;
          const float = Math.sin((frame - s.delay) * 0.05) * 5;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                transform: `translateX(${xOffset}px) translateY(${interpolate(sp, [0, 1], [200, yOff + float])}px) rotate(${interpolate(sp, [0, 1], [20, rotation])}deg) scale(${interpolate(sp, [0, 1], [0.5, 0.85])})`,
                opacity: sp,
                zIndex: i === 1 ? 3 : 1,
              }}
            >
              {/* Phone frame */}
              <div style={{
                width: 300,
                borderRadius: 32,
                overflow: "hidden",
                border: "3px solid rgba(255,255,255,0.15)",
                boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
                background: "#111",
              }}>
                {/* Notch */}
                <div style={{
                  height: 30,
                  background: "#111",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}>
                  <div style={{
                    width: 80,
                    height: 20,
                    borderRadius: 10,
                    background: "#000",
                  }} />
                </div>
                <Img
                  src={s.src}
                  style={{ width: "100%", display: "block" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
