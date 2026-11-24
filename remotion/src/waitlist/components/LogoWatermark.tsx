import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, useVideoConfig } from "remotion";
import { body } from "../fonts";

// Professional persistent logo watermark — top-center pill.
// Hidden during the brand reveal scene (frames 165-300) where the big logo lives.
export const LogoWatermark: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const introOpacity = interpolate(frame, [10, 40], [0, 1], { extrapolateRight: "clamp" });
  const brandHide = interpolate(frame, [155, 175, 295, 315], [1, 0, 0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - 30, durationInFrames - 5],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const opacity = introOpacity * brandHide * outroOpacity;
  const float = Math.sin(frame / 50) * 2;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 50,
          left: "50%",
          transform: `translateX(-50%) translateY(${float}px)`,
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "14px 28px 14px 18px",
          borderRadius: 999,
          background: "rgba(8, 14, 32, 0.55)",
          border: "1px solid rgba(148, 197, 255, 0.22)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
          opacity,
        }}
      >
        <Img
          src={staticFile("images/vd-app-logo.png")}
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            boxShadow: "0 4px 18px rgba(59,130,246,0.5)",
          }}
        />
        <div
          style={{
            fontFamily: body.fontFamily,
            color: "white",
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: -0.4,
          }}
        >
          Visual Drive
        </div>
      </div>
    </AbsoluteFill>
  );
};
