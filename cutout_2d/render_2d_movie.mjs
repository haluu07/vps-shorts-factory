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
import { drawCharacter, CHIBI_FOOT_Y } from "./character_2d.mjs";
import {
  drawSceneBackground,
  drawSceneDoorOverlay,
  drawSceneExteriorBehindWindow,
  drawSceneForeground,
  drawSceneMidForeground,
  getSceneLayoutSpec,
  getSceneRimColor,
} from "./scenes_2d.mjs";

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

function resolveActorPlacements(actorsList, shot, W, H, layout, p, characters, sceneSpec) {
  const isVertical = H > W;
  const n = actorsList.length;
  const baseScale = isVertical ? 1.48 : 1.0;
  const placements = [];
  const standCount = actorsList.filter((a) => !a.behind_window).length;
  let standIdx = 0;

  for (let i = 0; i < n; i++) {
    const a = actorsList[i];
    const charDef = (characters && characters[a.char_id]) || {};
    const charScale = Number(charDef.scale || 1.0);
    const isWindowActor = Boolean(a.behind_window && layout && layout.windowRect);
    const isDoorEntry = Boolean(
      layout &&
        layout.doorRect &&
        sceneSpec &&
        sceneSpec.door_open === "opening" &&
        (a.through_door ||
          (a.x_start_pct !== undefined &&
            a.x_end_pct !== undefined &&
            Number(a.x_start_pct) >= 0.58 &&
            Number(a.x_end_pct) < Number(a.x_start_pct))),
    );

    let x = W * 0.5;
    let y = H * (isVertical ? 0.56 : 0.60);
    let scale = baseScale;
    let facing = a.facing ?? 1;
    let entryProgress = 1;
    let hiddenUntilOpen = false;
    let entryOpacity = 1;

    if (isWindowActor) {
      const wr = layout.windowRect;
      x = wr.x + wr.w * (a.win_x_pct !== undefined ? Number(a.win_x_pct) : 0.50);
      // Chest/waist-up bust framing clipped cleanly at window bottom sill (never floating shoes!)
      const fitScale = (wr.h * 0.78) / 320;
      const reqMult = a.scale !== undefined ? Math.max(0.92, Math.min(1.18, Number(a.scale))) : 1.0;
      scale = (fitScale * reqMult) / Math.max(0.75, charScale);
      const totalWinScale = scale * charScale;
      y = wr.y + wr.h - 182 * totalWinScale;
    } else if (isDoorEntry) {
      entryProgress = Math.max(0, Math.min(1, (p - 0.22) / 0.56));
      hiddenUntilOpen = p < 0.18;
      entryOpacity = smoothstep(Math.max(0, Math.min(1, (p - 0.18) / 0.14)));
      const walkT = smoothstep(entryProgress);
      const sx = a.x_start_pct !== undefined ? Number(a.x_start_pct) : 0.73;
      const ex = a.x_end_pct !== undefined ? Number(a.x_end_pct) : 0.54;
      x = W * (sx + (ex - sx) * walkT);
      scale = baseScale * (0.88 + 0.12 * walkT);
      if (a.facing === undefined) facing = ex < sx ? -1 : 1;
      const totalScale = scale * charScale;
      const defaultFoot = (layout && layout.footY) ? layout.footY : H * 0.855;
      const targetFootY = a.foot_y_pct !== undefined ? H * Number(a.foot_y_pct) : defaultFoot;
      y = targetFootY - CHIBI_FOOT_Y * totalScale;
    } else {
      const si = standIdx++;
      if (shot === "wide_establishing") {
        x = W * (standCount === 1 ? 0.34 : (si === 0 ? 0.28 : 0.68));
        scale = baseScale * 0.72;
      } else if (shot === "medium_left") {
        x = W * (standCount === 1 ? 0.38 : (si === 0 ? 0.34 : 0.68));
        scale = baseScale * 0.96;
      } else if (shot === "medium_right") {
        x = W * (standCount === 1 ? 0.62 : (si === 0 ? 0.66 : 0.32));
        scale = baseScale * 0.96;
        if (a.facing === undefined) facing = -1;
      } else if (shot === "closeup_center") {
        x = W * 0.5 + (standCount > 1 && si > 0 ? W * 0.28 : 0);
        scale = baseScale * 1.44;
      } else if (shot === "two_shot_dialogue" || shot === "over_shoulder") {
        if (standCount >= 2) {
          x = W * (si === 0 ? (isVertical ? 0.26 : 0.30) : (isVertical ? 0.74 : 0.70));
          const mult = shot === "over_shoulder" && si === 0 ? 1.24 : (isVertical ? 0.86 : 1.02);
          scale = baseScale * mult;
          if (a.facing === undefined) facing = si === 0 ? 1 : -1;
        } else {
          x = W * 0.5;
          scale = baseScale * 1.04;
        }
      } else if (shot === "slow_push_in" || shot === "shake_horror") {
        x = W * (standCount === 1 ? 0.5 : (si === 0 ? 0.35 : 0.65));
        scale = baseScale * (shot === "shake_horror" ? 1.14 : 1.04);
      }

      if (a.x_start_pct !== undefined && a.x_end_pct !== undefined) {
        const moveP = smoothstep(p);
        x = W * (Number(a.x_start_pct) + (Number(a.x_end_pct) - Number(a.x_start_pct)) * moveP);
      } else if (a.x_pct !== undefined) {
        x = W * Number(a.x_pct);
      }
      if (a.scale !== undefined) scale = baseScale * Number(a.scale);

      const totalScale = scale * charScale;
      if (a.y_pct !== undefined) {
        y = H * Number(a.y_pct);
      } else if (shot === "closeup_center") {
        y = H * (isVertical ? 0.50 : 0.50);
      } else if (layout && layout.behindDesk) {
        y = H * (isVertical ? 0.50 : 0.55);
      } else {
        const defaultFoot = (layout && layout.footY) ? layout.footY : H * 0.855;
        const targetFootY = a.foot_y_pct !== undefined
          ? H * Number(a.foot_y_pct)
          : (shot === "wide_establishing" ? Math.min(defaultFoot, H * 0.82) : defaultFoot);
        y = targetFootY - CHIBI_FOOT_Y * totalScale;
      }
    }

    placements.push({
      ...a,
      x,
      y,
      scale,
      facing,
      wet: Boolean(a.wet),
      behind_window: isWindowActor,
      isDoorEntry,
      entryProgress,
      hiddenUntilOpen,
      entryOpacity,
    });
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
  const layout = getSceneLayoutSpec(scene, W, H, cam);

  const characters = timeline.characters || {};
  const rawActors = Array.isArray(scene.actors)
    ? scene.actors
    : Object.entries(scene.actor_actions || {})
        .filter(([, spec]) => spec && spec.action !== "hidden")
        .map(([char_id, spec]) => ({ char_id, ...spec }));

  const placed = resolveActorPlacements(rawActors, shot, W, H, layout, p, characters, scene);
  const windowActors = placed.filter((a) => a.behind_window);
  const doorEntryBehindActors = placed.filter((a) => a.isDoorEntry && !a.hiddenUntilOpen && a.entryProgress < 0.55);
  const mainActors = placed.filter((a) => !a.behind_window && !(a.isDoorEntry && (a.hiddenUntilOpen || a.entryProgress < 0.55)));
  const rimColor = getSceneRimColor(scene);

  const drawActorItem = (actor, idx, customRim) => {
    const charDef = characters[actor.char_id];
    if (!charDef) return;
    const mouthOpen = frameLipsync[actor.char_id] || 0;
    const isDimmed = shot === "two_shot_dialogue" && hasActiveSpeaker && mouthOpen <= 0.08 && mainActors.length > 1 && !actor.behind_window;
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
        wet: actor.wet,
        rimColor: customRim || rimColor,
        phase: idx * 1.4,
      },
      t,
    );
  };

  // Fill deep base backdrop so camera shake/zoom never exposes transparent edges
  ctx.save();
  ctx.fillStyle = "#080c12";
  ctx.fillRect(0, 0, W, H);
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-W * 0.5 + cam.x * 0.15, -H * 0.5 + cam.y);

  const bgImg = scene.bg_image ? bgCache.get(scene.bg_image) : null;
  if (bgImg) {
    drawPaintedBackground(ctx, W, H, bgImg, cam, scene);
  } else {
    if (layout.windowRect) {
      drawSceneExteriorBehindWindow(ctx, W, H, scene, cam, t, p);
      if (windowActors.length > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(layout.windowRect.x, layout.windowRect.y, layout.windowRect.w, layout.windowRect.h);
        ctx.clip();
        for (let i = 0; i < windowActors.length; i++) {
          drawActorItem(windowActors[i], i + 3, "rgba(170, 210, 245, 0.45)");
        }
        ctx.restore();
      }
    }
    drawSceneBackground(ctx, W, H, scene, cam, t, p);
    if (doorEntryBehindActors.length > 0 && layout.doorRect) {
      const openAmt = smoothstep(Math.max(0, Math.min(1, p / 0.42)));
      const clipLeft = openAmt < 0.92 ? layout.doorRect.x : layout.doorRect.x - W * 0.08;
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipLeft, layout.doorRect.y - 60, W - clipLeft + 220, H - layout.doorRect.y + 120);
      ctx.clip();
      for (let i = 0; i < doorEntryBehindActors.length; i++) {
        ctx.save();
        ctx.globalAlpha = doorEntryBehindActors[i].entryOpacity;
        drawActorItem(doorEntryBehindActors[i], i + 5);
        ctx.restore();
      }
      ctx.restore();
    }
    drawSceneDoorOverlay(ctx, W, H, scene, cam, t, p);
  }

  for (let i = 0; i < mainActors.length; i++) {
    drawActorItem(mainActors[i], i);
  }

  if (!bgImg) {
    drawSceneMidForeground(ctx, W, H, scene, cam, t, p);
  }
  ctx.restore();

  // Render full-bleed weather, lightning, vignette & subtitle backdrop after camera transform
  drawSceneForeground(ctx, W, H, scene, cam, t, p);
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
  const seenEnvs = new Set();
  for (let idx = 0; idx < scenes.length; idx++) {
    const s = scenes[idx];
    const env = s.environment || "scene";
    if (!seenEnvs.has(env)) {
      seenEnvs.add(env);
      indices.add(idx);
    }
    if ((s.actors || []).some((a) => a.behind_window || a.wet) || s.door_open || s.clock_revealed || s.lightning) {
      indices.add(idx);
    }
  }
  if (scenes.length > 1) indices.add(scenes.length - 1);

  for (const idx of Array.from(indices).sort((a, b) => a - b).slice(0, 28)) {
    const sc = scenes[idx];
    const fStart = Number(sc.frame_start);
    const fEnd = Number(sc.frame_end);
    // Offset slightly to hit active lightning cycle/open-door progression clearly in previews
    const sampleFrac = sc.door_open ? 0.68 : 0.62;
    let midFrame = Math.min(fEnd, Math.max(fStart, Math.round(fStart + (fEnd - fStart) * sampleFrac)));
    if (sc.lightning) {
      const fps = Number(timeline.fps || 24);
      for (let cf = fStart; cf <= fEnd; cf++) {
        const cyc = ((cf - 1) / fps) % 3.2;
        if (cyc >= 0.22 && cyc <= 0.30) {
          midFrame = cf;
          break;
        }
      }
    }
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
