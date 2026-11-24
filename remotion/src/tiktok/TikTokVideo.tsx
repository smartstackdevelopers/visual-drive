import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Background } from "./Background";
import { BeatHook } from "./scenes/BeatHook";
import { BeatPain } from "./scenes/BeatPain";
import { BeatReveal } from "./scenes/BeatReveal";
import { BeatFeature } from "./scenes/BeatFeature";
import { BeatCTA } from "./scenes/BeatCTA";
import { COPY, BEATS, type Audience } from "./copy";
import "./fonts";

export const TikTokVideo: React.FC<{ audience: Audience }> = ({ audience }) => {
  const c = COPY[audience];

  return (
    <AbsoluteFill>
      <Background accent={c.accent} />

      <Sequence from={BEATS[0].start} durationInFrames={BEATS[0].dur}>
        <BeatHook eyebrow={c.hookEyebrow} line1={c.hookLine1} line2={c.hookLine2} accent={c.accent} />
      </Sequence>

      <Sequence from={BEATS[1].start} durationInFrames={BEATS[1].dur}>
        <BeatPain line1={c.painLine1} line2={c.painLine2} accent={c.accent} />
      </Sequence>

      <Sequence from={BEATS[2].start} durationInFrames={BEATS[2].dur}>
        <BeatReveal tagline={c.revealTagline} accent={c.accent} />
      </Sequence>

      <Sequence from={BEATS[3].start} durationInFrames={BEATS[3].dur}>
        <BeatFeature index={1} title={c.feature1Title} sub={c.feature1Sub} accent={c.accent} />
      </Sequence>

      <Sequence from={BEATS[4].start} durationInFrames={BEATS[4].dur}>
        <BeatFeature index={2} title={c.feature2Title} sub={c.feature2Sub} accent={c.accent} />
      </Sequence>

      <Sequence from={BEATS[5].start} durationInFrames={BEATS[5].dur}>
        <BeatCTA stat={c.proofStat} statLabel={c.proofLabel} cta={c.ctaLine} sub={c.ctaSub} accent={c.accent} />
      </Sequence>
    </AbsoluteFill>
  );
};
