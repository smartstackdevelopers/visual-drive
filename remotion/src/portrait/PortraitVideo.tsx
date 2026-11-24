import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2StudentFeatures } from "./scenes/Scene2StudentFeatures";
import { Scene3InstructorFeatures } from "./scenes/Scene3InstructorFeatures";
import { Scene4Pricing } from "./scenes/Scene4Pricing";
import { Scene5Reviews } from "./scenes/Scene5Reviews";
import { Scene6Screenshots } from "./scenes/Scene5Screenshots";
import { Scene7Stats } from "./scenes/Scene6Stats";
import { Scene8CTA } from "./scenes/Scene7CTA";
import { Background } from "./components/Background";

const T = 15;
const sp = (d: number) => springTiming({ config: { damping: 200 }, durationInFrames: d });

export const PortraitVideo = () => (
  <AbsoluteFill>
    <Background />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={210}>
        <Scene1Hook />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={510}>
        <Scene2StudentFeatures />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={510}>
        <Scene3InstructorFeatures />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={450}>
        <Scene4Pricing />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={360}>
        <Scene5Reviews />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slide({ direction: "from-left" })} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={180}>
        <Scene6Screenshots />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={fade()} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={420}>
        <Scene7Stats />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={sp(T)} />

      <TransitionSeries.Sequence durationInFrames={300}>
        <Scene8CTA />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
