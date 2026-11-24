import { Composition } from "remotion";
import { TikTokVideo } from "./TikTokVideo";
import type { Audience } from "./copy";

const make = (id: Audience) => (
  <Composition
    key={id}
    id={`tiktok-${id}`}
    component={TikTokVideo as any}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ audience: id }}
  />
);

export const TikTokRoot = () => (
  <>
    {make("learners")}
    {make("instructors")}
    {make("schools")}
  </>
);
