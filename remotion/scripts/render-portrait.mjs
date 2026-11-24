import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync, mkdirSync } from "fs";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const tempVideoPath = "/tmp/visualdrive-portrait-muted.mp4";
const outputLocation = process.env.OUTPUT_PATH ?? "/mnt/documents/visualdrive-social-v9-single-voice.mp4";

const narrationTimeline = [
  { file: "scene1.mp3", startFrame: 0 },
  { file: "scene2.mp3", startFrame: 195 },
  { file: "scene3.mp3", startFrame: 690 },
  { file: "scene4.mp3", startFrame: 1185 },
  { file: "scene5.mp3", startFrame: 1620 },
  { file: "scene6.mp3", startFrame: 1965 },
  { file: "scene7.mp3", startFrame: 2130 },
  { file: "scene8.mp3", startFrame: 2535 },
].map((clip) => ({
  ...clip,
  inputPath: path.resolve(projectRoot, "public/audio", clip.file),
})).filter((clip) => existsSync(clip.inputPath));

const run = (command, args) => {
  const result = spawnSync(command, args, { stdio: "inherit" });

  if (result.status !== 0) {
    throw new Error(`${command} failed with exit code ${result.status ?? "unknown"}`);
  }
};

if (narrationTimeline.length === 0) {
  throw new Error("No narration clips found in remotion/public/audio.");
}

mkdirSync(path.dirname(outputLocation), { recursive: true });

const bundled = await bundle({
  entryPoint: path.resolve(__dirname, "../src/portrait/index.ts"),
  webpackOverride: (config) => config,
});

const browser = await openBrowser("chrome", {
  browserExecutable: process.env.PUPPETEER_EXECUTABLE_PATH ?? "/bin/chromium",
  chromiumOptions: {
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  },
  chromeMode: "chrome-for-testing",
});

const composition = await selectComposition({
  serveUrl: bundled,
  id: "portrait",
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
    return `[${index + 1}:a]adelay=${delayMs}|${delayMs},volume=1.9[a${index}]`;
  })
  .join(";");
const mixInputs = narrationTimeline.map((_, index) => `[a${index}]`).join("");
const filterComplex = `${delayedTracks};${mixInputs}amix=inputs=${narrationTimeline.length}:normalize=0,highpass=f=100,lowpass=f=8000,loudnorm=I=-16:LRA=11:TP=-1.5,apad=whole_dur=${totalDurationSeconds.toFixed(3)},atrim=end=${totalDurationSeconds.toFixed(3)}[voice]`;

run("ffmpeg", [
  "-y",
  "-i",
  tempVideoPath,
  ...ffmpegAudioInputs,
  "-filter_complex",
  filterComplex,
  "-map",
  "0:v:0",
  "-map",
  "[voice]",
  "-c:v",
  "copy",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  outputLocation,
]);

console.log(`Portrait video rendered with voiceover: ${outputLocation}`);
