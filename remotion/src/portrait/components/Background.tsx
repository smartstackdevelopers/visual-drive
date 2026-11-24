import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

const particles = Array.from({ length: 12 }, (_, i) => ({
  x: (i * 137.5) % 100,
  y: (i * 73.3) % 100,
  size: 3 + (i % 4) * 2,
  speed: 0.3 + (i % 3) * 0.15,
  phase: i * 0.8,
}));

export const Background = () => {
  const frame = useCurrentFrame();
  const hue = interpolate(frame, [0, 2400], [215, 235]);

  return (
    <AbsoluteFill>
      {/* Main gradient */}
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(160deg, hsl(${hue}, 85%, 10%) 0%, hsl(217, 91%, 16%) 40%, hsl(220, 80%, 6%) 100%)`,
      }} />

      {/* Subtle grid overlay */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.03,
        backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
        backgroundSize: "80px 80px",
      }} />

      {/* Floating particles */}
      {particles.map((p, i) => {
        const y = (p.y + frame * p.speed * 0.3) % 120 - 10;
        const x = p.x + Math.sin(frame * 0.02 + p.phase) * 8;
        const op = interpolate(y, [-10, 10, 90, 110], [0, 0.25, 0.25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

        return (
          <div key={i} style={{
            position: "absolute",
            left: `${x}%`, top: `${y}%`,
            width: p.size, height: p.size,
            borderRadius: "50%",
            background: i % 3 === 0 ? "#3b82f6" : i % 3 === 1 ? "#60a5fa" : "#93c5fd",
            opacity: op,
          }} />
        );
      })}

      {/* Ambient glow orbs */}
      <div style={{
        position: "absolute",
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)",
        top: "15%", left: "60%",
        transform: `translate(-50%, -50%) scale(${1 + Math.sin(frame * 0.015) * 0.1})`,
      }} />
      <div style={{
        position: "absolute",
        width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)",
        top: "70%", left: "30%",
        transform: `translate(-50%, -50%) scale(${1 + Math.cos(frame * 0.012) * 0.1})`,
      }} />
    </AbsoluteFill>
  );
};
