#!/usr/bin/env node
/**
 * Headless Remotion 2D Studio Renderer & 1080p Still Preview Exporter.
 * Supports --timeline <json> [--preview-dir DIR | --audio WAV --out MP4].
 */

import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith("--") && i + 1 < argv.length) {
      args[k.slice(2)] = argv[++i];
    }
  }
  return args;
}

function startAudioServer(audioPath) {
  const abs = path.resolve(audioPath);
  const stat = fs.statSync(abs);
  const ext = path.extname(abs).toLowerCase();
  const mime = ext === ".mp3" ? "audio/mpeg" : "audio/wav";

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const range = req.headers.range;
      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": mime,
        });
        fs.createReadStream(abs, { start, end }).pipe(res);
      } else {
        res.writeHead(200, {
          "Accept-Ranges": "bytes",
          "Content-Length": stat.size,
          "Content-Type": mime,
        });
        fs.createReadStream(abs).pipe(res);
      }
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/master_audio${ext}` });
    });
  });
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.timeline) {
    console.error("Usage: render_remotion.mjs --timeline <json> [--width W --height H] [--preview-dir DIR | --audio WAV --out MP4]");
    process.exit(2);
  }

  const timeline = JSON.parse(fs.readFileSync(args.timeline, "utf-8"));
  if (args.width) timeline.width = Number(args.width);
  if (args.height) timeline.height = Number(args.height);

  console.log("[remotion] Ensuring Chrome Headless Shell & bundling Remotion Studio...");
  await ensureBrowser();
  // Isolate webpack bundle into a unique per-process directory so external tmp cleanups can never delete index.html mid-render
  const isolatedBundleDir = path.join(
    os.tmpdir(),
    `remotion-isolated-bundle-${process.pid}-${Date.now()}`,
  );
  fs.mkdirSync(isolatedBundleDir, { recursive: true });
  const serveUrl = await bundle({
    entryPoint: path.join(__dirname, "src", "index.ts"),
    publicDir: path.join(__dirname, "public"),
    outDir: isolatedBundleDir,
  });
  const cleanupBundle = () => {
    try {
      fs.rmSync(isolatedBundleDir, { recursive: true, force: true });
    } catch {}
  };
  process.on("exit", cleanupBundle);

  const compId = args.comp || "HorrorMovie2D";

  if (args["preview-dir"]) {
    const previewDir = path.resolve(args["preview-dir"]);
    fs.mkdirSync(previewDir, { recursive: true });
    const composition = await selectComposition({
      serveUrl,
      id: compId,
      inputProps: { timeline },
    });

    const scenes = timeline.scenes || [];
    if (compId === "StreamerDoc2D") {
      const wanted = new Set([0]);
      const seenBgs = new Set();
      for (let idx = 0; idx < scenes.length; idx++) {
        const s = scenes[idx];
        const key = `${s.environment || "doc"}:${s.stage_slide || ""}`;
        if (!seenBgs.has(key)) {
          seenBgs.add(key);
          wanted.add(idx);
        }
        if (
          s.photo_card ||
          s.rewind_fx ||
          s.live_chat ||
          s.meme_intercut ||
          (s.lines || []).some((ln) => ln && (ln.photo_card || ln.meme_intercut))
        ) {
          wanted.add(idx);
        }
        if ((s.actors || []).length >= 4 || idx === 14) {
          wanted.add(idx);
        }
      }
      if (scenes.length > 1) wanted.add(scenes.length - 1);
      for (const idx of Array.from(wanted).sort((a, b) => a - b).slice(0, 28)) {
        const sc = scenes[idx];
        const fStart = Number(sc.frame_start || 1) - 1;
        const fEnd = Number(sc.frame_end || fStart + 96) - 1;
        const sampleFrac = sc.rewind_fx ? 0.18 : 0.65;
        const targetFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * sampleFrac)));
        const tag = sc.environment || "scene";
        const outPng = path.join(previewDir, `doc_s${String(idx + 1).padStart(2, "0")}_${tag}.png`);
        await renderStill({
          composition,
          serveUrl,
          output: outPng,
          frame: targetFrame,
          inputProps: { timeline },
        });
        console.log(`[remotion-preview] Wrote ${outPng}`);
        // Render an extra mid-line frame whenever a per-line meme_intercut fires
        const fpsVal = Number(timeline.fps || 30);
        const memeLt = (sc.line_timings || []).find((lt) => lt && lt.meme_intercut);
        if (memeLt) {
          const lead = Number(sc.lead_pause ?? 0.22);
          const memeSec = lead + Number(memeLt.rel_start || 0) + Math.min(1.1, Number(memeLt.dur || 1.5) * 0.55);
          const memeFrame = Math.min(fEnd, Math.max(fStart, fStart + Math.round(memeSec * fpsVal)));
          const memePng = path.join(previewDir, `doc_s${String(idx + 1).padStart(2, "0")}_${tag}_meme.png`);
          await renderStill({
            composition,
            serveUrl,
            output: memePng,
            frame: memeFrame,
            inputProps: { timeline },
          });
          console.log(`[remotion-preview] Wrote ${memePng}`);
        }
        // Render an extra early motion frame on Scene 3 (walk) to verify articulated leg stride + arm swing
        if ((sc.actors || []).some((a) => a.action === "walk")) {
          const earlyFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * 0.25)));
          const earlyPng = path.join(previewDir, `doc_s${String(idx + 1).padStart(2, "0")}_${tag}_early.png`);
          await renderStill({
            composition,
            serveUrl,
            output: earlyPng,
            frame: earlyFrame,
            inputProps: { timeline },
          });
          console.log(`[remotion-preview] Wrote ${earlyPng}`);
        }
      }
      return;
    }
    if (compId === "UrbanMovie2D") {
      // Render EVERY scene + early/late pairs whenever mid-scene overrides/slides/alerts occur!
      for (let idx = 0; idx < Math.min(scenes.length, 16); idx++) {
        const sc = scenes[idx];
        const fStart = Number(sc.frame_start || 1) - 1;
        const fEnd = Number(sc.frame_end || fStart + 96) - 1;
        const hasMidChange = (sc.line_timings || sc.lines || []).some(
          (ln) => ln && (ln.actor_overrides || ln.stage_slide || ln.phone_alert),
        );
        if (hasMidChange) {
          for (const [tag, frac] of [["early", 0.22], ["late", 0.82]]) {
            const checkFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * frac)));
            const outPng = path.join(
              previewDir,
              `remotion_s${String(idx + 1).padStart(2, "0")}_${sc.environment || "scene"}_${tag}.png`,
            );
            await renderStill({
              composition,
              serveUrl,
              output: outPng,
              frame: checkFrame,
              inputProps: { timeline },
            });
            console.log(`[remotion-preview] Wrote ${outPng}`);
          }
        } else {
          const targetFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * 0.55)));
          const outPng = path.join(
            previewDir,
            `remotion_s${String(idx + 1).padStart(2, "0")}_${sc.environment || "scene"}.png`,
          );
          await renderStill({
            composition,
            serveUrl,
            output: outPng,
            frame: targetFrame,
            inputProps: { timeline },
          });
          console.log(`[remotion-preview] Wrote ${outPng}`);
        }
      }
      return;
    }

    const wantedIndices = new Set([0]);
    const seenEnvs = new Set();
    for (let idx = 0; idx < scenes.length; idx++) {
      const s = scenes[idx];
      const env = s.environment || "scene";
      if (!seenEnvs.has(env)) {
        seenEnvs.add(env);
        wantedIndices.add(idx);
      }
      if ((s.actors || []).some((a) => a.behind_window || a.wet) || s.door_open || s.clock_revealed || s.clue_revealed) {
        wantedIndices.add(idx);
      }
    }
    if (scenes.length > 1) wantedIndices.add(scenes.length - 1);

    for (const idx of Array.from(wantedIndices).sort((a, b) => a - b).slice(0, 14)) {
      const sc = scenes[idx];
      const fStart = Number(sc.frame_start || 1) - 1;
      const fEnd = Number(sc.frame_end || fStart + 96) - 1;
      const targetFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * 0.65)));
      const outPng = path.join(
        previewDir,
        `remotion_s${String(idx + 1).padStart(2, "0")}_${sc.environment || "scene"}.png`,
      );
      await renderStill({
        composition,
        serveUrl,
        output: outPng,
        frame: targetFrame,
        inputProps: { timeline },
      });
      console.log(`[remotion-preview] Wrote ${outPng}`);

      if (sc.door_open === "opening" && (sc.actors || []).some((a) => a.through_door || (a.x_start_pct !== undefined && a.x_start_pct >= 0.58))) {
        for (const [tag, frac] of [["early_closed", 0.08], ["late_entered", 0.78]]) {
          const checkFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * frac)));
          const pairPng = path.join(
            previewDir,
            `remotion_s${String(idx + 1).padStart(2, "0")}_${tag}.png`,
          );
          await renderStill({
            composition,
            serveUrl,
            output: pairPng,
            frame: checkFrame,
            inputProps: { timeline },
          });
          console.log(`[remotion-preview] Wrote ${pairPng}`);
        }
      }
    }
    return;
  }

  if (!args.out) {
    console.error("Missing --out MP4 path.");
    process.exit(2);
  }

  let audioSrv = null;
  if (args.audio && fs.existsSync(args.audio)) {
    audioSrv = await startAudioServer(args.audio);
    timeline.audioUrl = audioSrv.url;
  }

  try {
    const composition = await selectComposition({
      serveUrl,
      id: compId,
      inputProps: { timeline },
    });

    const concurrency = Math.max(1, Number(process.env.REMOTION_CONCURRENCY || 2));
    const isUrban = compId === "UrbanMovie2D";
    const isDoc = compId === "StreamerDoc2D";
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation: path.resolve(args.out),
      inputProps: { timeline },
      imageFormat: isUrban ? "png" : "jpeg",
      crf: isUrban ? 15 : isDoc ? 16 : 18,
      concurrency,
      onProgress: ({ progress, renderedFrames }) => {
        if (renderedFrames % 120 === 0 || progress >= 0.999) {
          console.log(`[remotion-render] ${(progress * 100).toFixed(1)}% (${renderedFrames}/${timeline.total_frames})`);
        }
      },
    });
  } finally {
    if (audioSrv) audioSrv.server.close();
    cleanupBundle();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
