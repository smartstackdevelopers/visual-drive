import { AbsoluteFill, useCurrentFrame } from "remotion";

export const PersistentBackground = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.006) * 25;
  const drift2 = Math.cos(frame * 0.004) * 18;

  return (
    <AbsoluteFill>
      {/* Clean white background */}
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#ffffff",
        }}
      />
      {/* Very subtle navy orb for depth */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(29,78,216,0.03) 0%, transparent 65%)",
          top: -300 + drift,
          right: -300 + drift2,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,0.02) 0%, transparent 65%)",
          bottom: -200 - drift,
          left: -200 - drift2,
        }}
      />
    </AbsoluteFill>
  );
};
