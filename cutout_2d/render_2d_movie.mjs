#!/usr/bin/env node
/**
 * Streaming 2D/2.5D Hybrid Cutout Movie Renderer (v7 Studio Engine).
 * Supports per-scene AI-painted background PNGs (bg_image) with smooth 2.5D camera pan/zoom,
 * automatic Canvas2D background fallback, smooth transitions (cut, crossfade, dip_black, flash_white),
 * Character DNA acting, RMS lip-sync, and direct RGBA streaming into FFmpeg.
 */

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { drawCharacter } from "./character_2d.mjs";
import { drawSceneBackground, drawSceneForeground, getSceneRimColor } from "./scenes_2d.mjs";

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

function smoothstep(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function buildLipsyncLookup(lipsyncSegments) {
  const map = new Map();
  for (const seg of lipsyncSegments || []) {
    const charId = seg.char_id || seg.rig_role;
    if (!charId) continue;
    const f0 = Number(seg.frame_start || 1);
    const curve = seg.rms_curve || [];
    for (let i = 0; i < curve.length; i++) {
      const f = f0 + i;
      let rec = map.get(f);
      if (!rec) {
        rec = {};
        map.set(f, rec);
      }
      rec[charId] = Math.max(rec[charId] || 0, Number(curve[i] || 0));
    }
  }
  return map;
}

async function preloadSceneBackgrounds(scenes) {
  const cache = new Map();
  for (const sc of scenes || []) {
    const bgPath = sc.bg_image;
    if (!bgPath || cache.has(bgPath) || !fs.existsSync(bgPath)) continue;
    try {
      const img = await loadImage(bgPath);
      cache.set(bgPath, img);
    } catch (err) {
      console.warn(`[2d-render] WARNING: Failed to load bg_image ${bgPath}: ${err.message}`);
    }
  }
  console.log(`[2d-render] Preloaded ${cache.size} AI scene backgrounds.`);
  return cache;
}

function computeCameraState(shot, p, W, H, t) {
  const drift = (p - 0.5) * (W * 0.045);
  let camX = drift;
  let camY = 0;
  let zoom = 1.0;

  if (shot === "wide_establishing") {
    camX = (p - 0.5) * (W * 0.08);
    zoom = 1.0 + p * 0.04;
  } else if (shot === "slow_push_in") {
    camX = drift * 0.4;
    zoom = 1.0 + p * 0.14;
  } else if (shot === "closeup_center") {
    camX = Math.sin(t * 0.7) * 6;
    zoom = 1.02 + p * 0.06;
  } else if (shot === "shake_horror") {
    camX = Math.sin(t * 48) * 14 * (1 - p * 0.4);
    camY = Math.cos(t * 54) * 10 * (1 - p * 0.4);
    zoom = 1.05 + p * 0.10;
  }
  return { x: camX, y: camY, zoom };
}

function resolveActorPlacements(actorsList, shot, W, H) {
  const isVertical = H > W;
  const n = actorsList.length;
  const baseScale = isVertical ? 1.48 : 1.0;
  const placements = [];

  for (let i = 0; i < n; i++) {
    const a = actorsList[i];
    let x = W * 0.5;
    let y = H * (isVertical ? 0.56 : 0.62);
    let scale = baseScale;
    let facing = a.facing ?? 1;

    if (shot === "wide_establishing") {
      x = W * (n === 1 ? 0.34 : (i === 0 ? 0.28 : 0.68));
      y = H * (isVertical ? 0.56 : 0.60);
      scale = baseScale * 0.72;
    } else if (shot === "medium_left") {
      x = W * (n === 1 ? 0.38 : (i === 0 ? 0.34 : 0.68));
      y = H * (isVertical ? 0.54 : 0.56);
      scale = baseScale * 0.96;
    } else if (shot === "medium_right") {
      x = W * (n === 1 ? 0.62 : (i === 0 ? 0.66 : 0.32));
      y = H * (isVertical ? 0.54 : 0.56);
      scale = baseScale * 0.96;
      if (a.facing === undefined) facing = -1;
    } else if (shot === "closeup_center") {
      x = W * 0.5 + (n > 1 && i > 0 ? W * 0.28 : 0);
      y = H * (isVertical ? 0.52 : 0.54);
      scale = baseScale * 1.48;
    } else if (shot === "two_shot_dialogue" || shot === "over_shoulder") {
      if (n >= 2) {
        x = W * (i === 0 ? (isVertical ? 0.26 : 0.30) : (isVertical ? 0.74 : 0.70));
        y = H * (isVertical ? 0.54 : 0.55);
        const mult = shot === "over_shoulder" && i === 0 ? 1.24 : (isVertical ? 0.86 : 1.02);
        scale = baseScale * mult;
        if (a.facing === undefined) facing = i === 0 ? 1 : -1;
      } else {
        x = W * 0.5;
        y = H * 0.55;
        scale = baseScale * 1.08;
      }
    } else if (shot === "slow_push_in" || shot === "shake_horror") {
      x = W * (n === 1 ? 0.5 : (i === 0 ? 0.35 : 0.65));
      y = H * (isVertical ? 0.54 : 0.54);
      scale = baseScale * (shot === "shake_horror" ? 1.18 : 1.08);
    }

    if (a.x_pct !== undefined) x = W * Number(a.x_pct);
    if (a.y_pct !== undefined) y = H * Number(a.y_pct);
    if (a.scale !== undefined) scale = baseScale * Number(a.scale);

    placements.push({ ...a, x, y, scale, facing });
  }
  return placements;
}

function drawPaintedBackground(ctx, W, H, img, cam, sceneSpec) {
  // Cover-fit with 1.12x overscan so camera pan/zoom never exposes borders
  const imgRatio = img.width / Math.max(1, img.height);
  const frameRatio = W / Math.max(1, H);
  let drawW, drawH;
  if (imgRatio >= frameRatio) {
    drawH = H * 1.12;
    drawW = drawH * imgRatio;
  } else {
    drawW = W * 1.12;
    drawH = drawW / Math.max(0.01, imgRatio);
  }
  const dx = (W - drawW) * 0.5 - cam.x * 0.45;
  const dy = (H - drawH) * 0.5 - cam.y * 0.35;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Darken background slightly when characters are present so foreground stands out crisply
  const hasActors = (sceneSpec.actors && sceneSpec.actors.length > 0) ||
    Object.values(sceneSpec.actor_actions || {}).some((a) => a && a.action !== "hidden");
  if (hasActors) {
    ctx.fillStyle = "rgba(6, 10, 16, 0.24)";
    ctx.fillRect(0, 0, W, H);
  }
}

function renderSceneToContext(ctx, W, H, timeline, scene, frameIdx, lipsyncLookup, bgCache) {
  const fStart = Number(scene.frame_start);
  const fEnd = Number(scene.frame_end);
  const fps = Number(timeline.fps || 24);
  const durFrames = Math.max(1, fEnd - fStart);
  const p = Math.max(0, Math.min(1, (frameIdx - fStart) / durFrames));
  const t = (frameIdx - 1) / fps;
  const shot = scene.camera_shot || "medium_left";

  const cam = computeCameraState(shot, p, W, H, t);
  const frameLipsync = lipsyncLookup.get(frameIdx) || {};
  const speakingIds = Object.keys(frameLipsync).filter((k) => frameLipsync[k] > 0.08);
  const hasActiveSpeaker = speakingIds.length > 0;

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-W * 0.5 + cam.x * 0.15, -H * 0.5 + cam.y);

  const bgImg = scene.bg_image ? bgCache.get(scene.bg_image) : null;
  if (bgImg) {
    drawPaintedBackground(ctx, W, H, bgImg, cam, scene);
  } else {
    drawSceneBackground(ctx, W, H, scene, cam, t);
  }

  const characters = timeline.characters || {};
  const rawActors = Array.isArray(scene.actors)
    ? scene.actors
    : Object.entries(scene.actor_actions || {})
        .filter(([, spec]) => spec && spec.action !== "hidden")
        .map(([char_id, spec]) => ({ char_id, ...spec }));

  const placed = resolveActorPlacements(rawActors, shot, W, H);
  const rimColor = getSceneRimColor(scene);
  for (let i = 0; i < placed.length; i++) {
    const actor = placed[i];
    const charDef = characters[actor.char_id];
    if (!charDef) continue;
    const mouthOpen = frameLipsync[actor.char_id] || 0;
    const isDimmed = shot === "two_shot_dialogue" && hasActiveSpeaker && mouthOpen <= 0.08 && placed.length > 1;
    drawCharacter(
      ctx,
      charDef,
      {
        x: actor.x,
        y: actor.y,
        scale: actor.scale,
        facing: actor.facing,
        expression: actor.expression || "neutral",
        action: actor.action || "idle",
        mouthOpen,
        dimmed: isDimmed,
        rimColor,
        phase: i * 1.4,
      },
      t,
    );
  }

  drawSceneForeground(ctx, W, H, scene, cam, t);
  ctx.restore();
}

function applyOutgoingTransitionOverlay(ctx, W, H, nextScene, framesToEnd) {
  if (!nextScene) return;
  if (nextScene.transition === "dip_black" && framesToEnd >= 0 && framesToEnd < 8) {
    const alpha = smoothstep(1 - framesToEnd / 8);
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function compositeIncomingTransition(outCtx, W, H, scCanvas, prevCanvas, hasPrev, scene, framesInScene) {
  const trans = scene.transition || "cut";
  outCtx.clearRect(0, 0, W, H);

  if (trans === "crossfade" && hasPrev && framesInScene < 12) {
    const alpha = smoothstep(framesInScene / 12);
    outCtx.drawImage(prevCanvas, 0, 0);
    outCtx.save();
    outCtx.globalAlpha = alpha;
    outCtx.drawImage(scCanvas, 0, 0);
    outCtx.restore();
    return;
  }

  outCtx.drawImage(scCanvas, 0, 0);

  if (trans === "dip_black" && framesInScene < 8) {
    const alpha = smoothstep(1 - framesInScene / 8);
    outCtx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
    outCtx.fillRect(0, 0, W, H);
  } else if (trans === "flash_white" && framesInScene < 6) {
    const alpha = (1 - framesInScene / 6) * 0.85;
    outCtx.fillStyle = `rgba(235, 245, 255, ${alpha.toFixed(3)})`;
    outCtx.fillRect(0, 0, W, H);
  }
}

async function runPreview(timeline, W, H, previewDir) {
  fs.mkdirSync(previewDir, { recursive: true });
  const scCanvas = createCanvas(W, H);
  const scCtx = scCanvas.getContext("2d");
  const outCanvas = createCanvas(W, H);
  const outCtx = outCanvas.getContext("2d");
  const prevCanvas = createCanvas(W, H);
  const prevCtx = prevCanvas.getContext("2d");

  const scenes = timeline.scenes || [];
  const lipsyncLookup = buildLipsyncLookup(timeline.lipsync_segments);
  const bgCache = await preloadSceneBackgrounds(scenes);

  const indices = new Set([0]);
  const shotWanted = ["wide_establishing", "medium_left", "closeup_center", "two_shot_dialogue", "shake_horror"];
  for (const sw of shotWanted) {
    const found = scenes.findIndex((s) => s.camera_shot === sw);
    if (found >= 0) indices.add(found);
  }
  const customBgIdx = scenes.findIndex((s) => s.bg_image && bgCache.has(s.bg_image));
  if (customBgIdx >= 0) indices.add(customBgIdx);
  if (scenes.length > 1) indices.add(scenes.length - 1);

  for (const idx of Array.from(indices).slice(0, 6)) {
    const sc = scenes[idx];
    const midFrame = Math.round((Number(sc.frame_start) + Number(sc.frame_end)) * 0.5);
    if (idx > 0) {
      const prevSc = scenes[idx - 1];
      renderSceneToContext(prevCtx, W, H, timeline, prevSc, Number(prevSc.frame_end), lipsyncLookup, bgCache);
    }
    renderSceneToContext(scCtx, W, H, timeline, sc, midFrame, lipsyncLookup, bgCache);
    compositeIncomingTransition(outCtx, W, H, scCanvas, prevCanvas, idx > 0, sc, 999);
    const outPng = path.join(previewDir, `preview_s${String(idx + 1).padStart(2, "0")}_${sc.environment || "scene"}_${sc.camera_shot || "shot"}.png`);
    fs.writeFileSync(outPng, outCanvas.toBuffer("image/png"));
    console.log(`[2d-preview] Wrote ${outPng}`);
  }

  // Exercise transition compositing path when >= 2 scenes exist
  if (scenes.length >= 2) {
    const scPrev = scenes[0];
    const scNext = { ...scenes[1], transition: "crossfade" };
    renderSceneToContext(prevCtx, W, H, timeline, scPrev, Number(scPrev.frame_end), lipsyncLookup, bgCache);
    renderSceneToContext(scCtx, W, H, timeline, scNext, Number(scNext.frame_start) + 4, lipsyncLookup, bgCache);
    compositeIncomingTransition(outCtx, W, H, scCanvas, prevCanvas, true, scNext, 4);
    const transPng = path.join(previewDir, "preview_transition_crossfade.png");
    fs.writeFileSync(transPng, outCanvas.toBuffer("image/png"));
    console.log(`[2d-preview] Wrote ${transPng}`);
  }
}

async function runStreamRender(timeline, W, H, audioPath, assPath, outVideo) {
  const fps = Number(timeline.fps || 24);
  const totalFrames = Number(timeline.total_frames);
  const scenes = timeline.scenes || [];
  const lipsyncLookup = buildLipsyncLookup(timeline.lipsync_segments);
  const bgCache = await preloadSceneBackgrounds(scenes);

  const scCanvas = createCanvas(W, H);
  const scCtx = scCanvas.getContext("2d");
  const outCanvas = createCanvas(W, H);
  const outCtx = outCanvas.getContext("2d");
  const prevCanvas = createCanvas(W, H);
  const prevCtx = prevCanvas.getContext("2d");

  const assDir = path.dirname(path.resolve(assPath));
  const assName = path.basename(assPath);
  const ffArgs = [
    "-y",
    "-v", "error",
    "-f", "rawvideo",
    "-pix_fmt", "rgba",
    "-s", `${W}x${H}`,
    "-r", String(fps),
    "-i", "pipe:0",
    "-i", path.resolve(audioPath),
    "-vf", `ass=${assName}`,
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", "18",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "192k",
    "-movflags", "+faststart",
    "-shortest",
    path.resolve(outVideo),
  ];

  const ff = spawn("ffmpeg", ffArgs, { cwd: assDir, stdio: ["pipe", "inherit", "inherit"] });
  let ffError = null;
  ff.on("error", (err) => { ffError = err; });
  const exitPromise = once(ff, "close");

  let sPtr = 0;
  let hasPrev = false;
  const startMs = Date.now();
  let lastLogMs = startMs;

  for (let f = 1; f <= totalFrames; f++) {
    if (ffError) throw ffError;
    while (sPtr < scenes.length - 1 && f > Number(scenes[sPtr].frame_end)) {
      prevCtx.clearRect(0, 0, W, H);
      prevCtx.drawImage(outCanvas, 0, 0);
      hasPrev = true;
      sPtr++;
    }
    const sc = scenes[sPtr];
    const nextSc = sPtr + 1 < scenes.length ? scenes[sPtr + 1] : null;
    const framesInScene = f - Number(sc.frame_start);
    const framesToEnd = Number(sc.frame_end) - f;

    renderSceneToContext(scCtx, W, H, timeline, sc, f, lipsyncLookup, bgCache);
    compositeIncomingTransition(outCtx, W, H, scCanvas, prevCanvas, hasPrev, sc, framesInScene);
    applyOutgoingTransitionOverlay(outCtx, W, H, nextSc, framesToEnd);

    const rawData = outCanvas.data();
    const rawBuf = Buffer.isBuffer(rawData)
      ? rawData
      : Buffer.from(rawData.buffer, rawData.byteOffset, rawData.byteLength);
    if (!ff.stdin.write(rawBuf)) {
      await once(ff.stdin, "drain");
    }

    const now = Date.now();
    if (now - lastLogMs >= 2000 || f === totalFrames) {
      const elapsed = Math.max(0.1, (now - startMs) / 1000);
      const speed = f / elapsed;
      const eta = (totalFrames - f) / Math.max(0.1, speed);
      const pct = ((f / totalFrames) * 100).toFixed(1);
      console.log(`[2d-render] Frame ${f}/${totalFrames} (${pct}%) | ${speed.toFixed(1)} fps | ETA ${eta.toFixed(0)}s`);
      lastLogMs = now;
    }
  }

  ff.stdin.end();
  const [code] = await exitPromise;
  if (code !== 0) {
    throw new Error(`ffmpeg exited with code ${code}`);
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.timeline) {
    console.error("Usage: render_2d_movie.mjs --timeline <json> --width W --height H [--preview-dir DIR | --audio WAV --ass ASS --out MP4]");
    process.exit(2);
  }
  const timeline = JSON.parse(fs.readFileSync(args.timeline, "utf-8"));
  const W = Number(args.width || timeline.width || 1920);
  const H = Number(args.height || timeline.height || 1080);

  if (args["preview-dir"]) {
    await runPreview(timeline, W, H, args["preview-dir"]);
    return;
  }
  if (!args.audio || !args.ass || !args.out) {
    console.error("Missing --audio, --ass, or --out for video render.");
    process.exit(2);
  }
  await runStreamRender(timeline, W, H, args.audio, args.ass, args.out);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
