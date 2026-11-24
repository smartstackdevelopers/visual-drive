import { Composition } from "remotion";
import { PortraitVideo } from "./PortraitVideo";

// 210+510+510+450+360+180+420+300 = 2940, minus 7*15 = 2835 frames = 94.5s
export const PortraitRoot = () => (
  <Composition
    id="portrait"
    component={PortraitVideo}
    durationInFrames={2835}
    fps={30}
    width={1080}
    height={1920}
  />
);
