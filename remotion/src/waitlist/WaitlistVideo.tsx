import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { PersistentBackground } from "./components/Background";
import { LogoWatermark } from "./components/LogoWatermark";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Pivot } from "./scenes/Scene2Pivot";
import { Scene3Brand } from "./scenes/Scene3Brand";
import { Scene4Instructors } from "./scenes/Scene4Instructors";
import { Scene5Schools } from "./scenes/Scene5Schools";
import { Scene6CTA } from "./scenes/Scene6CTA";

// Timeline (1095f @ 30fps = 36.5s):
// S1 Hook         0    - 105
// S2 Pivot        105  - 165
// S3 Brand        165  - 300
// S4 Instructors  300  - 570
// S5 Schools      570  - 870
// S6 CTA          870  - 1095

export const WaitlistVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <PersistentBackground />

      <Sequence from={0} durationInFrames={105}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={105} durationInFrames={60}>
        <Scene2Pivot />
      </Sequence>

      <Sequence from={165} durationInFrames={135}>
        <Scene3Brand />
      </Sequence>

      <Sequence from={300} durationInFrames={270}>
        <Scene4Instructors />
      </Sequence>

      <Sequence from={570} durationInFrames={300}>
        <Scene5Schools />
      </Sequence>

      <Sequence from={870} durationInFrames={225}>
        <Scene6CTA />
      </Sequence>

      {/* Persistent logo watermark — visible throughout except during brand reveal */}
      <LogoWatermark />
    </AbsoluteFill>
  );
};
