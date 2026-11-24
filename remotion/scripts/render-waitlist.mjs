import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync, mkdirSync } from "fs";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const tempVideoPath = "/tmp/visualdrive-waitlist-muted.mp4";
const outputLocation = process.env.OUTPUT_PATH ?? "/mnt/documents/visualdrive-waitlist-promo.mp4";

// VO timing (frames @30fps), aligned to new 1095f composition
const narrationTimeline = [
  { file: "s1.mp3", startFrame: 8 },
  { file: "s2.mp3", startFrame: 110 },
  { file: "s3.mp3", startFrame: 200 },
  { file: "s4.mp3", startFrame: 320 },
  { file: "s5.mp3", startFrame: 595 },
  { file: "s6.mp3", startFrame: 880 },
].map((clip) => ({
  ...clip,
  inputPath: path.resolve(projectRoot, "public/audio/waitlist", clip.file),
})).filter((clip) => existsSync(clip.inputPath));

const run = (command, args) => {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) throw new Error(`${command} failed: ${result.status}`);
};

if (narrationTimeline.length === 0) throw new Error("No narration clips found.");
mkdirSync(path.dirname(outputLocation), { recursive: true });

const bundled = await bundle({
  entryPoint: path.resolve(__dirname, "../src/waitlist/index.ts"),
  webpackOverride: (config) => config,
});

const browser = await openBrowser("chrome", {
  browserExecutable: process.env.PUPPETEER_EXECUTABLE_PATH ?? "/bin/chromium",
  chromiumOptions: { args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] },
  chromeMode: "chrome-for-testing",
});

const composition = await selectComposition({
  serveUrl: bundled,
  id: "waitlist",
  puppeteerInstance: browser,
});

await renderMedia({
  composition,
  serveUrl: bundled,
  codec: "h264",
  outputLocation: tempVideoPath,
  puppeteerInstance: browser,
  muted: true,
  concurrency: 1,
});

await browser.close({ silent: false });

const totalDurationSeconds = composition.durationInFrames / composition.fps;
const ffmpegAudioInputs = narrationTimeline.flatMap((clip) => ["-i", clip.inputPath]);
const delayedTracks = narrationTimeline
  .map((clip, index) => {
    const delayMs = Math.round((clip.startFrame / composition.fps) * 1000);
    return `[${index + 1}:a]adelay=${delayMs}|${delayMs},volume=1.7[a${index}]`;
  })
  .join(";");
const mixInputs = narrationTimeline.map((_, index) => `[a${index}]`).join("");
const filterComplex = `${delayedTracks};${mixInputs}amix=inputs=${narrationTimeline.length}:normalize=0,highpass=f=100,lowpass=f=8000,loudnorm=I=-16:LRA=11:TP=-1.5,apad=whole_dur=${totalDurationSeconds.toFixed(3)},atrim=end=${totalDurationSeconds.toFixed(3)}[voice]`;

run("ffmpeg", [
  "-y",
  "-i", tempVideoPath,
  ...ffmpegAudioInputs,
  "-filter_complex", filterComplex,
  "-map", "0:v:0",
  "-map", "[voice]",
  "-c:v", "copy",
  "-c:a", "aac",
  "-b:a", "192k",
  outputLocation,
]);

console.log(`Waitlist promo rendered: ${outputLocation}`);
