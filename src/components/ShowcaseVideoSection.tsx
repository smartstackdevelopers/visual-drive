import { Play } from "lucide-react";
import { useRef, useState } from "react";
import { motion } from "framer-motion";

const ShowcaseVideoSection = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoUrl = "/visualdrive-showcase.mp4?v=7";

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) { videoRef.current.pause(); } else { videoRef.current.play(); }
    setIsPlaying(!isPlaying);
  };

  return (
    <section className="py-20 sm:py-24 lg:py-28 bg-secondary">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-10 sm:mb-12"
        >
          <p className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-3">Platform</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
            See Visual Drive in action
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative rounded-2xl overflow-hidden border border-border shadow-card-hover"
        >
          <video ref={videoRef} src={videoUrl} className="w-full aspect-video object-cover bg-muted" playsInline onEnded={() => setIsPlaying(false)} onClick={togglePlay} />
          {!isPlaying && (
            <button onClick={togglePlay} className="absolute inset-0 flex items-center justify-center bg-foreground/10 hover:bg-foreground/20 transition-colors" aria-label="Play video">
              <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center shadow-lg">
                <Play className="h-7 w-7 text-primary-foreground ml-0.5" />
              </div>
            </button>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default ShowcaseVideoSection;
