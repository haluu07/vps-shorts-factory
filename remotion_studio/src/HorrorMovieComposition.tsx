import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { CHIBI_FOOT_Y, ChibiRig } from "./components/ChibiRig";
import {
  getSceneLayoutSpec,
  getSceneRimColor,
  SceneAtmosphereOverlay,
  SceneBackdropLayer,
  SceneMidForegroundLayer,
} from "./components/SceneBackdrop";
import { SubtitlesOverlay } from "./components/SubtitlesOverlay";
import { RuleCardOverlay, ruleCardShake } from "./components/RuleCardOverlay";
import type { ActorSpec, MovieTimeline, SceneSpec } from "./types";

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function computeCameraState(shot: string, p: number, stageW: number, t: number) {
  const drift = (p - 0.5) * (stageW * 0.045);
  let camX = drift;
  let camY = 0;
  let zoom = 1.0;

  if (shot === "wide_establishing") {
    camX = (p - 0.5) * (stageW * 0.08);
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
    zoom = 1.05 + p * 0.1;
  }
  return { x: camX, y: camY, zoom };
}

function buildLipsyncLookup(timeline: MovieTimeline): Map<number, Record<string, number>> {
  const map = new Map<number, Record<string, number>>();
  for (const seg of timeline.lipsync_segments || []) {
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

const SceneFrameView: React.FC<{
  scene: SceneSpec;
  nextScene?: SceneSpec;
  timeline: MovieTimeline;
  lipsyncMap: Map<number, Record<string, number>>;
}> = ({ scene, nextScene, timeline, lipsyncMap }) => {
  const globalFrame = useCurrentFrame() + (scene.frame_start - 1);
  const localFrame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();

  const durFrames = Math.max(1, scene.frame_end - scene.frame_start);
  const p = Math.max(0, Math.min(1, localFrame / durFrames));
  const t = globalFrame / fps;
  const shot = scene.camera_shot || "medium_left";

  // In 9:16 vertical mode, keep all backdrops & characters in undistorted 1920x1080 virtual stage space
  // and frame them through an undistorted 9:16 dynamic SVG viewBox (zero stretched doors/windows or cut-off actors).
  const isVertical = H > W;
  const stageW = isVertical ? 1920 : W;
  const stageH = isVertical ? 1080 : H;

  const cam = computeCameraState(shot, p, stageW, t);
  if (scene.rule_card) {
    const rs = ruleCardShake(localFrame / fps, scene.rule_card);
    cam.x += rs.x;
    cam.y += rs.y;
  }
  const layout = getSceneLayoutSpec(scene, stageW, stageH, cam.x);
  const rimColor = getSceneRimColor(scene);
  const baseScale = isVertical ? (shot === "closeup_center" ? 0.94 : 1.12) : 1.0;

  const rawActors: ActorSpec[] = Array.isArray(scene.actors)
    ? scene.actors
    : Object.entries(scene.actor_actions || {})
        .filter(([, spec]) => spec && spec.action !== "hidden")
        .map(([char_id, spec]) => ({ char_id, ...spec }));

  const frameLipsync = lipsyncMap.get(globalFrame + 1) || {};
  const speakingIds = Object.keys(frameLipsync).filter((k) => frameLipsync[k] > 0.08);
  const hasActiveSpeaker = speakingIds.length > 0;
  const standCount = rawActors.filter((a) => !a.behind_window).length;
  let standIdx = 0;

  const placed = rawActors.map((a) => {
    const charDef = (timeline.characters || {})[a.char_id] || {};
    const charScale = Number(charDef.scale || 1.0);
    const isWindowActor = Boolean(a.behind_window && layout.windowRect);
    const isDoorEntry = Boolean(
      layout.doorRect &&
        scene.door_open === "opening" &&
        (a.through_door ||
          (a.x_start_pct !== undefined &&
            a.x_end_pct !== undefined &&
            Number(a.x_start_pct) >= 0.58 &&
            Number(a.x_end_pct) < Number(a.x_start_pct))),
    );

    let x = stageW * 0.5;
    let y = stageH * 0.6;
    let scale = baseScale;
    let facing = a.facing ?? 1;
    let entryProgress = 1;
    let hiddenUntilOpen = false;
    let entryOpacity = 1;

    if (isWindowActor && layout.windowRect) {
      const wr = layout.windowRect;
      x = wr.x + wr.w * (a.win_x_pct !== undefined ? Number(a.win_x_pct) : 0.5);
      // Chest/waist-up bust framing clipped cleanly behind bottom window sill (never floating shoes!)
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
      x = stageW * (sx + (ex - sx) * walkT);
      scale = baseScale * (0.88 + 0.12 * walkT);
      if (a.facing === undefined) facing = ex < sx ? -1 : 1;
      const totalScale = scale * charScale;
      const targetFootY = a.foot_y_pct !== undefined ? stageH * Number(a.foot_y_pct) : layout.footY;
      y = targetFootY - CHIBI_FOOT_Y * totalScale;
    } else {
      const si = standIdx++;
      if (shot === "wide_establishing") {
        x = stageW * (standCount === 1 ? 0.34 : si === 0 ? 0.28 : 0.68);
        scale = baseScale * (isVertical ? 0.86 : 0.72);
      } else if (shot === "medium_left") {
        x = stageW * (standCount === 1 ? 0.38 : si === 0 ? 0.34 : 0.68);
        scale = baseScale * 0.96;
      } else if (shot === "medium_right") {
        x = stageW * (standCount === 1 ? 0.62 : si === 0 ? 0.66 : 0.32);
        scale = baseScale * 0.96;
        if (a.facing === undefined) facing = -1;
      } else if (shot === "closeup_center") {
        x = stageW * 0.5 + (standCount > 1 && si > 0 ? stageW * 0.28 : 0);
        scale = baseScale * 1.44;
      } else if (shot === "two_shot_dialogue" || shot === "over_shoulder") {
        if (standCount >= 2) {
          x = stageW * (si === 0 ? 0.3 : 0.7);
          const mult = shot === "over_shoulder" && si === 0 ? 1.24 : 1.02;
          scale = baseScale * mult;
          if (a.facing === undefined) facing = si === 0 ? 1 : -1;
        } else {
          x = stageW * 0.5;
          scale = baseScale * 1.04;
        }
      } else {
        x = stageW * (standCount === 1 ? 0.5 : si === 0 ? 0.35 : 0.65);
        scale = baseScale * (shot === "shake_horror" ? 1.14 : 1.04);
      }

      if (a.x_start_pct !== undefined && a.x_end_pct !== undefined) {
        const sx = Number(a.x_start_pct);
        const ex = Number(a.x_end_pct);
        x = stageW * (sx + (ex - sx) * smoothstep(p));
        if (a.facing === undefined && Math.abs(ex - sx) > 0.01) {
          const moveDir = ex >= sx ? 1 : -1;
          facing = a.action === "step_back" ? -moveDir : moveDir;
        }
      } else if (a.x_pct !== undefined) {
        x = stageW * Number(a.x_pct);
      }
      if (a.scale !== undefined) scale = baseScale * Number(a.scale);

      const totalScale = scale * charScale;
      if (a.y_pct !== undefined) y = stageH * Number(a.y_pct);
      else if (shot === "closeup_center") y = stageH * 0.5;
      else if (layout.behindDesk) y = stageH * 0.55;
      else {
        const targetFootY =
          a.foot_y_pct !== undefined
            ? stageH * Number(a.foot_y_pct)
            : shot === "wide_establishing"
              ? Math.min(layout.footY, stageH * 0.82)
              : layout.footY;
        y = targetFootY - CHIBI_FOOT_Y * totalScale;
      }
    }

    return { ...a, x, y, scale, facing, isWindowActor, isDoorEntry, entryProgress, hiddenUntilOpen, entryOpacity };
  });

  // Smart vertical 9:16 camera framing & safe corridor alignment (never clips window, doorway, or standing characters)
  let vbX = 0;
  let vbY = 0;
  let vbW = stageW;
  let vbH = stageH;

  if (isVertical) {
    vbW = 980;
    vbH = Math.round((vbW * H) / W); // 1742 for 1080x1920
    vbY = -275; // top safe sky/ceiling (-275..0), hero 1:1 stage (0..1080), extended floor + subtitles (1080..1467)

    const winActors = placed.filter((a) => a.isWindowActor);
    const standing = placed.filter((a) => !a.isWindowActor && !a.isDoorEntry);

    if (layout.isTitleCard) {
      vbX = (stageW - vbW) * 0.5;
    } else if (winActors.length > 0 && layout.windowRect) {
      const wr = layout.windowRect;
      vbX = clamp(wr.x - 18, 0, stageW - vbW);
      const rightMin = Math.max(wr.x + wr.w + 26, vbX + vbW * 0.70);
      const rightMax = vbX + vbW - 178;
      if (standing.length === 1) {
        standing[0].x = clamp(standing[0].x, Math.min(rightMin, rightMax), rightMax);
      } else if (standing.length >= 2) {
        // Pan gently right so window remains visible on left while giving 2 standing actors >= 285px separation
        vbX = clamp(wr.x + 70, 0, stageW - vbW);
        const ordered = [...standing].sort((a, b) => a.x - b.x);
        const spanLo = Math.max(vbX + 185, wr.x + wr.w * 0.45);
        const spanHi = vbX + vbW - 172;
        ordered.forEach((a, idx) => {
          const frac = ordered.length === 1 ? 0.5 : idx / (ordered.length - 1);
          a.x = spanLo + Math.max(285, spanHi - spanLo) * frac;
          a.scale *= 0.90;
        });
      }
    } else if (layout.doorRect) {
      const dr = layout.doorRect;
      const hasDoorEntry = placed.some((a) => a.isDoorEntry);
      if (standing.length >= 2 && !hasDoorEntry) {
        // Keep door clearly visible on right while panning left enough for clean >= 295px two-actor spacing
        vbX = clamp(dr.x - 560, 0, stageW - vbW);
        const leftLo = vbX + 178;
        const leftHi = Math.min(dr.x - 76, vbX + 520);
        const ordered = [...standing].sort((a, b) => a.x - b.x);
        ordered.forEach((a, idx) => {
          const frac = idx / (ordered.length - 1);
          a.x = leftLo + Math.max(295, leftHi - leftLo) * frac;
          a.scale *= 0.88;
        });
      } else {
        vbX = clamp(dr.x + dr.w - vbW + 58, 0, stageW - vbW);
        const leftLo = vbX + 168;
        const leftHi = Math.min(dr.x - 65, vbX + 430);
        if (standing.length === 1) {
          standing[0].x = clamp(standing[0].x, leftLo, Math.max(leftLo, leftHi));
        } else if (standing.length >= 2) {
          const ordered = [...standing].sort((a, b) => a.x - b.x);
          ordered.forEach((a, idx) => {
            const frac = idx / (ordered.length - 1);
            a.x = leftLo + Math.max(255, leftHi - leftLo) * frac;
            a.scale *= 0.85;
          });
        }
      }
    } else {
      let focusX = stageW * 0.5;
      if (standing.length > 0) {
        const avgX = standing.reduce((s, a) => s + a.x, 0) / standing.length;
        focusX = avgX;
        const activeActor = standing.find((a) => speakingIds.includes(a.char_id));
        if (activeActor) focusX = avgX * 0.72 + activeActor.x * 0.28;
      }
      if (scene.clue_revealed) {
        focusX = focusX * 0.72 + stageW * 0.58 * 0.28;
      }
      vbX = clamp(focusX - vbW * 0.5, 0, stageW - vbW);

      const safeLo = vbX + 190;
      const safeHi = vbX + vbW - 190;
      if (standing.length === 1) {
        standing[0].x = clamp(standing[0].x, safeLo, safeHi);
      } else if (standing.length >= 2) {
        const ordered = [...standing].sort((a, b) => a.x - b.x);
        const curSpan = ordered[ordered.length - 1].x - ordered[0].x;
        const maxSpan = safeHi - safeLo; // 600px
        if (curSpan > maxSpan || ordered[0].x < safeLo || ordered[ordered.length - 1].x > safeHi) {
          ordered.forEach((a, idx) => {
            const frac = idx / (ordered.length - 1);
            a.x = safeLo + maxSpan * frac;
          });
        }
      }
    }
  }

  const windowActors = placed.filter((a) => a.isWindowActor);
  const doorEntryBehindActors = placed.filter((a) => a.isDoorEntry && !a.hiddenUntilOpen && a.entryProgress < 0.55);
  const mainActors = placed.filter((a) => !a.isWindowActor && !(a.isDoorEntry && (a.hiddenUntilOpen || a.entryProgress < 0.55)));

  const isDawnEnv = Boolean(scene.environment && (scene.environment.endsWith("_dawn") || scene.environment.includes("_dawn_") || scene.environment.startsWith("dawn_")));
  const topFadeColor = scene.crimson_twist ? "#24080d" : isDawnEnv ? "#182b42" : "#080e16";

  // Incoming & outgoing transitions
  let overlayColor = "";
  const trans = scene.transition || "cut";
  if (trans === "dip_black" && localFrame < 8) {
    overlayColor = `rgba(0,0,0,${smoothstep(1 - localFrame / 8).toFixed(3)})`;
  } else if (trans === "flash_white" && localFrame < 6) {
    overlayColor = `rgba(235,245,255,${((1 - localFrame / 6) * 0.85).toFixed(3)})`;
  } else if (nextScene?.transition === "dip_black") {
    const framesToEnd = scene.frame_end - (globalFrame + 1);
    if (framesToEnd >= 0 && framesToEnd < 8) {
      overlayColor = `rgba(0,0,0,${smoothstep(1 - framesToEnd / 8).toFixed(3)})`;
    }
  }
  const fadeOpacity = trans === "crossfade" && localFrame < 12 ? smoothstep(localFrame / 12) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080c12", opacity: fadeOpacity }}>
      <svg
        width={W}
        height={H}
        viewBox={`${vbX.toFixed(1)} ${vbY} ${vbW} ${vbH}`}
        style={{
          transform: `scale(${cam.zoom}) translate(${(cam.x * (isVertical ? 0.06 : 0.15)).toFixed(2)}px, ${cam.y.toFixed(2)}px)`,
          transformOrigin: "center center",
          filter: scene.flashback ? "grayscale(0.78) sepia(0.5) contrast(1.12) brightness(0.9)" : undefined,
        }}
      >
        {isVertical && (
          <defs>
            <linearGradient id={`vTopFade-${scene.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={topFadeColor} stopOpacity="1" />
              <stop offset="68%" stopColor={topFadeColor} stopOpacity="0.96" />
              <stop offset="100%" stopColor={topFadeColor} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`vBotFade-${scene.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#080c12" stopOpacity="0" />
              <stop offset="28%" stopColor="#080c12" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#06090e" stopOpacity="1" />
            </linearGradient>
          </defs>
        )}

        {isVertical && (
          <rect x={-300} y={vbY - 80} width={stageW + 600} height={vbH + 160} fill={topFadeColor} />
        )}

        <SceneBackdropLayer
          scene={scene}
          W={stageW}
          H={stageH}
          camX={cam.x}
          p={p}
          sceneFrame={localFrame}
          isVertical={isVertical}
          renderWindowActors={() =>
            windowActors.map((actor, idx) => {
              const charDef = timeline.characters[actor.char_id];
              if (!charDef) return null;
              return (
                <ChibiRig
                  key={`${actor.char_id}-win-${idx}`}
                  charDef={charDef}
                  x={actor.x}
                  y={actor.y}
                  scale={actor.scale}
                  facing={actor.facing}
                  expression={actor.expression || "neutral"}
                  action={actor.action || "idle"}
                  mouthOpen={frameLipsync[actor.char_id] || 0}
                  dimmed={false}
                  wet={Boolean(actor.wet)}
                  rimColor="rgba(170, 210, 245, 0.45)"
                  phase={idx * 1.4}
                  sceneFrame={localFrame}
                  propOverride={actor.prop}
                  rigUid={`s${scene.id}-w${idx}-${actor.char_id}`}
                />
              );
            })
          }
          renderDoorActors={() =>
            doorEntryBehindActors.map((actor, idx) => {
              const charDef = timeline.characters[actor.char_id];
              if (!charDef) return null;
              return (
                <g key={`${actor.char_id}-door-${idx}`} opacity={actor.entryOpacity}>
                  <ChibiRig
                    charDef={charDef}
                    x={actor.x}
                    y={actor.y}
                    scale={actor.scale}
                    facing={actor.facing}
                    expression={actor.expression || "neutral"}
                    action={actor.action || "walk"}
                    mouthOpen={frameLipsync[actor.char_id] || 0}
                    dimmed={false}
                    wet={Boolean(actor.wet)}
                    rimColor={rimColor}
                    phase={idx * 1.4}
                    sceneFrame={localFrame}
                    propOverride={actor.prop}
                    rigUid={`s${scene.id}-d${idx}-${actor.char_id}`}
                  />
                </g>
              );
            })
          }
        />

        {mainActors.map((actor, idx) => {
          const charDef = timeline.characters[actor.char_id];
          if (!charDef) return null;
          const mouthOpen = frameLipsync[actor.char_id] || 0;
          const isDimmed =
            shot === "two_shot_dialogue" && hasActiveSpeaker && mouthOpen <= 0.08 && mainActors.length > 1;
          return (
            <ChibiRig
              key={`${actor.char_id}-${idx}`}
              charDef={charDef}
              x={actor.x}
              y={actor.y}
              scale={actor.scale}
              facing={actor.facing}
              expression={actor.expression || "neutral"}
              action={actor.action || "idle"}
              mouthOpen={mouthOpen}
              dimmed={isDimmed}
              wet={Boolean(actor.wet)}
              rimColor={rimColor}
              phase={idx * 1.4}
              sceneFrame={localFrame}
              propOverride={actor.prop}
              rigUid={`s${scene.id}-m${idx}-${actor.char_id}`}
            />
          );
        })}

        <SceneMidForegroundLayer scene={scene} W={stageW} H={stageH} camX={cam.x} />

        {/* Seamless vertical sky/ceiling & floor atmospheric extensions in 9:16 */}
        {isVertical && (
          <g pointerEvents="none">
            <rect x={-300} y={vbY - 80} width={stageW + 600} height={Math.abs(vbY) + 170} fill={`url(#vTopFade-${scene.id})`} />
            <rect x={-300} y={stageH - 85} width={stageW + 600} height={vbH - stageH - vbY + 180} fill={`url(#vBotFade-${scene.id})`} />
          </g>
        )}
      </svg>

      {isVertical && timeline.short_header && !scene.rule_card && (
        <div
          style={{
            position: "absolute",
            top: Math.round(H * 0.036),
            left: Math.round(W * 0.05),
            right: Math.round(W * 0.05),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "8px 24px",
              borderRadius: 999,
              border: "2px solid rgba(235, 186, 102, 0.72)",
              background: "rgba(12, 16, 24, 0.78)",
              color: "#f5d08a",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 900,
              letterSpacing: 1.5,
              fontSize: Math.round(W * 0.03),
              textTransform: "uppercase",
            }}
          >
            {timeline.short_header}
          </div>
          {timeline.short_episode && (
            <div
              style={{
                color: "rgba(242, 238, 228, 0.92)",
                fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                fontWeight: 800,
                fontSize: Math.round(W * 0.036),
                textAlign: "center",
                textShadow: "0 3px 10px rgba(0,0,0,0.9)",
              }}
            >
              {timeline.short_episode}
            </div>
          )}
        </div>
      )}

      {scene.flashback && (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.16, mixBlendMode: "overlay" }}>
            <filter id={`grain-${scene.id}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={localFrame % 7} />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width={W} height={H} filter={`url(#grain-${scene.id})`} />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(24,14,6,0.62) 100%)",
              opacity: 0.85 + 0.1 * Math.sin(localFrame * 0.9),
            }}
          />
          <div
            style={{
              position: "absolute",
              left: Math.round(W * 0.04),
              top: Math.round(H * (isVertical ? (timeline.short_header ? 0.132 : 0.05) : 0.06)),
              padding: "6px 16px",
              border: "2px solid rgba(240,210,150,0.85)",
              color: "rgba(246,222,170,0.95)",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 800,
              letterSpacing: 2,
              fontSize: Math.round(isVertical ? W * 0.03 : (26 * W) / 1920),
              background: "rgba(20,12,6,0.62)",
            }}
          >
            {`● ${scene.flashback_label || "HỒI TƯỞNG"}`}
          </div>
        </div>
      )}
      <SceneAtmosphereOverlay scene={scene} W={W} H={H} />
      {scene.livestream_hud && !scene.flashback && (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {/* Diegetic Livestream Top-Right REC + Viewer Counter */}
          <div
            style={{
              position: "absolute",
              top: Math.round(H * (isVertical ? (timeline.short_header ? 0.125 : 0.045) : 0.045)),
              right: Math.round(W * 0.035),
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "5px 14px",
                borderRadius: 8,
                background: "rgba(204, 24, 34, 0.90)",
                color: "#ffffff",
                fontWeight: 900,
                fontSize: Math.round(isVertical ? W * 0.028 : (22 * W) / 1920),
                letterSpacing: 1.2,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: Math.sin(t * 7.5) > 0 ? "#ffffff" : "#ffb3b8",
                  display: "inline-block",
                }}
              />
              LIVE
            </div>
            <div
              style={{
                padding: "5px 14px",
                borderRadius: 8,
                background: "rgba(10, 14, 22, 0.72)",
                border: "1.5px solid rgba(255,255,255,0.22)",
                color: "#f2f5fa",
                fontWeight: 800,
                fontSize: Math.round(isVertical ? W * 0.026 : (21 * W) / 1920),
              }}
            >
              {`👁 ${scene.livestream_hud.viewers || "18.4K"} · ${scene.livestream_hud.rec_time || "00:14:29"}`}
            </div>
          </div>

          {/* Scrolling Live Viewer Warning Chat */}
          {Array.isArray(scene.livestream_hud.comments) && scene.livestream_hud.comments.length > 0 && (
            <div
              style={{
                position: "absolute",
                left: Math.round(W * 0.032),
                bottom: Math.round(H * (isVertical ? 0.24 : 0.165)),
                maxWidth: Math.round(W * (isVertical ? 0.72 : 0.34)),
                display: "flex",
                flexDirection: "column",
                gap: 7,
                fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              }}
            >
              {scene.livestream_hud.comments.slice(0, 3).map((msg, ci) => {
                const showAfter = ci * 0.22;
                const alpha = smoothstep((p - showAfter) / 0.12);
                if (alpha <= 0.02) return null;
                return (
                  <div
                    key={ci}
                    style={{
                      opacity: alpha * 0.92,
                      transform: `translateY(${((1 - alpha) * 12).toFixed(1)}px)`,
                      padding: "6px 12px",
                      borderRadius: 10,
                      background: "rgba(8, 12, 18, 0.66)",
                      borderLeft: "3px solid #ff4757",
                      color: "#eef3fa",
                      fontWeight: 700,
                      fontSize: Math.round(isVertical ? W * 0.026 : (20 * W) / 1920),
                      textShadow: "0 2px 6px rgba(0,0,0,0.9)",
                    }}
                  >
                    {msg}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {scene.rule_card && <RuleCardOverlay rc={scene.rule_card} W={W} H={H} tSec={localFrame / fps} />}
      <SubtitlesOverlay scene={scene} width={W} height={H} />
      {overlayColor && <div style={{ position: "absolute", inset: 0, backgroundColor: overlayColor }} />}
    </AbsoluteFill>
  );
};

export const HorrorMovieComposition: React.FC<{ timeline: MovieTimeline }> = ({ timeline }) => {
  const lipsyncMap = useMemo(() => buildLipsyncLookup(timeline), [timeline]);
  const scenes = timeline.scenes || [];

  return (
    <AbsoluteFill style={{ backgroundColor: "#080c12" }}>
      {timeline.audioUrl && <Audio src={timeline.audioUrl} />}
      {scenes.map((sc, idx) => {
        const from = Math.max(0, Number(sc.frame_start || 1) - 1);
        const durationInFrames = Math.max(1, Number(sc.frame_end) - Number(sc.frame_start) + 1);
        return (
          <Sequence key={sc.id ?? idx} from={from} durationInFrames={durationInFrames}>
            <SceneFrameView
              scene={sc}
              nextScene={idx + 1 < scenes.length ? scenes[idx + 1] : undefined}
              timeline={timeline}
              lipsyncMap={lipsyncMap}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
