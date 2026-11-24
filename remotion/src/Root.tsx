import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";

// Total: 310+465+400+425+370+310 - 5*18 = 2280 - 90 = 2190
export const RemotionRoot = () => (
  <Composition
    id="main"
    component={MainVideo}
    durationInFrames={2190}
    fps={30}
    width={1920}
    height={1080}
  />
);
