// Render TikTok videos for all 3 audiences, both silent and voiced variants.
// Usage: node remotion/scripts/render-tiktok.mjs [audience] [voiced|silent|both]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync, mkdirSync } from "fs";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const ALL_AUDIENCES = ["learners", "instructors", "schools"];
const arg1 = process.argv[2];
const audiences = arg1 && ALL_AUDIENCES.includes(arg1) ? [arg1] : ALL_AUDIENCES;
const mode = process.argv[3] || "both"; // voiced | silent | both

const OUT_DIR = "/mnt/documents";
mkdirSync(OUT_DIR, { recursive: true });

// Beat starts in frames @ 30fps — must match copy.ts BEATS
const BEAT_STARTS = [0, 90, 240, 390, 540, 690];
const FPS = 30;

console.log("Bundling Remotion project...");
const bundled = await bundle({
  entryPoint: path.resolve(projectRoot, "src/tiktok/index.ts"),
  webpackOverride: (config) => config,
});

const browser = await openBrowser("chrome", {
  browserExecutable: process.env.PUPPETEER_EXECUTABLE_PATH ?? "/bin/chromium",
  chromiumOptions: { args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] },
  chromeMode: "chrome-for-testing",
});

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status})`);
};

for (const audience of audiences) {
  const compId = `tiktok-${audience}`;
  console.log(`\n═══ ${audience.toUpperCase()} ═══`);

  const composition = await selectComposition({
    serveUrl: bundled,
    id: compId,
    puppeteerInstance: browser,
  });

  const silentPath = path.join(OUT_DIR, `tiktok-${audience}-silent.mp4`);
  console.log(`Rendering silent → ${silentPath}`);
  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: silentPath,
    puppeteerInstance: browser,
    muted: true,
    concurrency: 1,
  });

  if (mode === "voiced" || mode === "both") {
    // Build voiced variant by mixing 6 beat mp3s onto silent video
    const beatFiles = BEAT_STARTS.map((_, i) =>
      path.resolve(projectRoot, `public/audio/tiktok/${audience}-beat${i + 1}.mp3`)
    );
    const missing = beatFiles.filter((f) => !existsSync(f));
    if (missing.length) {
      console.warn(`  ⚠ Missing VO files (skipping voiced): ${missing.join(", ")}`);
      continue;
    }

    const voicedPath = path.join(OUT_DIR, `tiktok-${audience}-voiced.mp4`);
    const totalSec = composition.durationInFrames / FPS;
    const audioInputs = beatFiles.flatMap((f) => ["-i", f]);
    const delayed = beatFiles
      .map((_, i) => {
        const ms = Math.round((BEAT_STARTS[i] / FPS) * 1000);
        return `[${i + 1}:a]adelay=${ms}|${ms},volume=2.0[a${i}]`;
      })
      .join(";");
    const mix = beatFiles.map((_, i) => `[a${i}]`).join("");
    const filter = `${delayed};${mix}amix=inputs=${beatFiles.length}:normalize=0,highpass=f=80,lowpass=f=9000,loudnorm=I=-14:LRA=11:TP=-1.0,apad=whole_dur=${totalSec.toFixed(3)},atrim=end=${totalSec.toFixed(3)}[voice]`;

    console.log(`Mixing voiced → ${voicedPath}`);
    run("ffmpeg", [
      "-y", "-i", silentPath,
      ...audioInputs,
      "-filter_complex", filter,
      "-map", "0:v:0", "-map", "[voice]",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
      voicedPath,
    ]);
  }
}

await browser.close({ silent: false });
console.log("\n✓ All renders complete.");
