import { useState, useRef } from "react";
import { m } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";
import posterImg from "@/assets/visualdrive-waitlist-poster-v5-onbrand.png";

const VideoPromoSection = () => {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setPlaying(!playing);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !muted;
    setMuted(!muted);
  };

  const goFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  const handleVideoClick = () => {
    togglePlay();
  };

  return (
    <section className="relative isolate overflow-hidden bg-background py-16 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background via-primary/[0.03] to-background" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/[0.04] blur-[140px]" />

      <div className="container relative mx-auto px-5 sm:px-6 lg:px-12">
        <m.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "120px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-4xl text-center"
        >
          <p className="mb-4 inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.34em] text-primary">
            <span className="h-px w-10 bg-primary/60" />
            Watch the story
            <span className="h-px w-10 bg-primary/60" />
          </p>
          <h2 className="font-display text-[1.875rem] font-semibold leading-[1.05] tracking-[-0.025em] text-foreground sm:text-[2.5rem] lg:text-[3rem]">
            See Visual Drive <span className="italic font-medium text-accent">in action.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.7] text-muted-foreground sm:text-[16px]">
            36 seconds that show why thousands of learners and instructors trust the platform.
          </p>
        </m.div>

        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "120px" }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="mx-auto mt-10 max-w-4xl"
        >
          <div className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.25)] sm:rounded-3xl">
            {/* Video */}
            <video
              ref={videoRef}
              src="/visualdrive-showcase.mp4"
              poster={posterImg}
              className="aspect-video w-full cursor-pointer object-cover"
              playsInline
              onClick={handleVideoClick}
              onEnded={() => setPlaying(false)}
              onPause={() => setPlaying(false)}
              onPlay={() => setPlaying(true)}
            />

            {/* Play overlay — shown when paused */}
            {!playing && (
              <button
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-300 group-hover:bg-black/30"
                aria-label="Play video"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/90 text-primary-foreground shadow-[0_12px_40px_-8px_hsl(var(--primary)/0.6)] backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 sm:h-24 sm:w-24">
                  <Play className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10" strokeWidth={1.5} />
                </span>
              </button>
            )}

            {/* Controls bar — shown on hover when playing */}
            {playing && (
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/60 to-transparent px-4 py-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:px-6 sm:py-5">
                <button
                  onClick={togglePlay}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
                  aria-label="Pause"
                >
                  <Pause className="h-4 w-4 fill-current" strokeWidth={1.5} />
                </button>
                <button
                  onClick={toggleMute}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
                  aria-label={muted ? "Unmute" : "Mute"}
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Volume2 className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
                <div className="flex-1" />
                <button
                  onClick={goFullscreen}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
                  aria-label="Fullscreen"
                >
                  <Maximize className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>
        </m.div>
      </div>
    </section>
  );
};

export default VideoPromoSection;
