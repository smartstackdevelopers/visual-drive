import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { Scene1Intro } from "./scenes/Scene1Intro";
import { Scene2FindInstructors } from "./scenes/Scene2FindInstructors";
import { Scene3StudentDashboard } from "./scenes/Scene3StudentDashboard";
import { Scene4InstructorDashboard } from "./scenes/Scene4InstructorDashboard";
import { Scene5Reviews } from "./scenes/Scene5Reviews";
import { Scene6Closing } from "./scenes/Scene6Closing";
import { PersistentBackground } from "./components/PersistentBackground";

// Durations matched to fresh audio + small visual tail
const S1 = 310;  // ~10.3s (audio 9.66s)
const S2 = 465;  // ~15.5s (audio 14.95s)
const S3 = 400;  // ~13.3s (audio 12.35s)
const S4 = 425;  // ~14.2s (audio 13.47s)
const S5 = 370;  // ~12.3s (audio 11.66s)
const S6 = 310;  // ~10.3s (audio 9.71s)
const T = 18;    // shorter transitions to keep momentum

export const MainVideo = () => {
  return (
    <AbsoluteFill>
      <PersistentBackground />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={S1}>
          <Scene1Intro />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={S2}>
          <Scene2FindInstructors />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={S3}>
          <Scene3StudentDashboard />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-left" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={S4}>
          <Scene4InstructorDashboard />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={S5}>
          <Scene5Reviews />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-top" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={S6}>
          <Scene6Closing />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
