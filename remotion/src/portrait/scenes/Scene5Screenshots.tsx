import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig, staticFile, Img, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

export const Scene6Screenshots = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 20, stiffness: 200 } });

  const screenshots = [
    { src: staticFile("images/screenshot-hero.png"), delay: 10 },
    { src: staticFile("images/screenshot-find.png"), delay: 22 },
    { src: staticFile("images/screenshot-pricing.png"), delay: 34 },
  ];

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <div style={{
        position: "absolute", top: 100, left: 0, right: 0, textAlign: "center",
        opacity: titleSpring,
        transform: `translateY(${interpolate(titleSpring, [0, 1], [30, 0])}px)`,
      }}>
        <span style={{ fontSize: 44, fontWeight: 800, color: "white", letterSpacing: -1 }}>
          See it in action
        </span>
      </div>

      <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {screenshots.map((s, i) => {
          const sp = spring({ frame: frame - s.delay, fps, config: { damping: 15, stiffness: 150 } });
          const xOffset = (i - 1) * 210;
          const rotation = (i - 1) * 5;
          const yOff = Math.abs(i - 1) * 35;
          const float = Math.sin((frame - s.delay) * 0.05) * 4;

          return (
            <div key={i} style={{
              position: "absolute",
              transform: `translateX(${xOffset}px) translateY(${interpolate(sp, [0, 1], [180, yOff + float])}px) rotate(${interpolate(sp, [0, 1], [15, rotation])}deg) scale(${interpolate(sp, [0, 1], [0.5, 0.82])})`,
              opacity: sp, zIndex: i === 1 ? 3 : 1,
            }}>
              <div style={{
                width: 280, borderRadius: 28, overflow: "hidden",
                border: "3px solid rgba(255,255,255,0.15)",
                boxShadow: "0 25px 70px rgba(0,0,0,0.5)", background: "#111",
              }}>
                <div style={{ height: 26, background: "#111", display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <div style={{ width: 70, height: 18, borderRadius: 9, background: "#000" }} />
                </div>
                <Img src={s.src} style={{ width: "100%", display: "block" }} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Scene5Screenshots = Scene6Screenshots;
