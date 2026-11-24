import React from "react";
import { Composition } from "remotion";
import { WaitlistVideo } from "./WaitlistVideo";

export const WaitlistRoot: React.FC = () => {
  return (
    <Composition
      id="waitlist"
      component={WaitlistVideo}
      durationInFrames={1095}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
