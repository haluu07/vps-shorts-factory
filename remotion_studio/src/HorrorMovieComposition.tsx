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

function computeCameraState(shot: string, p: number, W: number, t: number) {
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

  const cam = computeCameraState(shot, p, W, t);
  if (scene.rule_card) {
    const rs = ruleCardShake(localFrame / fps, scene.rule_card);
    cam.x += rs.x;
    cam.y += rs.y;
  }
  const layout = getSceneLayoutSpec(scene, W, H, cam.x);
  const rimColor = getSceneRimColor(scene);
  const isVertical = H > W;
  const baseScale = isVertical ? 1.48 : 1.0;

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

    let x = W * 0.5;
    let y = H * 0.6;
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
      x = W * (sx + (ex - sx) * walkT);
      scale = baseScale * (0.88 + 0.12 * walkT);
      if (a.facing === undefined) facing = ex < sx ? -1 : 1;
      const totalScale = scale * charScale;
      const targetFootY = a.foot_y_pct !== undefined ? H * Number(a.foot_y_pct) : layout.footY;
      y = targetFootY - CHIBI_FOOT_Y * totalScale;
    } else {
      const si = standIdx++;
      if (shot === "wide_establishing") {
        x = W * (standCount === 1 ? 0.34 : si === 0 ? 0.28 : 0.68);
        scale = baseScale * 0.72;
      } else if (shot === "medium_left") {
        x = W * (standCount === 1 ? 0.38 : si === 0 ? 0.34 : 0.68);
        scale = baseScale * 0.96;
      } else if (shot === "medium_right") {
        x = W * (standCount === 1 ? 0.62 : si === 0 ? 0.66 : 0.32);
        scale = baseScale * 0.96;
        if (a.facing === undefined) facing = -1;
      } else if (shot === "closeup_center") {
        x = W * 0.5 + (standCount > 1 && si > 0 ? W * 0.28 : 0);
        scale = baseScale * 1.44;
      } else if (shot === "two_shot_dialogue" || shot === "over_shoulder") {
        if (standCount >= 2) {
          x = W * (si === 0 ? (isVertical ? 0.26 : 0.3) : isVertical ? 0.74 : 0.7);
          const mult = shot === "over_shoulder" && si === 0 ? 1.24 : isVertical ? 0.86 : 1.02;
          scale = baseScale * mult;
          if (a.facing === undefined) facing = si === 0 ? 1 : -1;
        } else {
          x = W * 0.5;
          scale = baseScale * 1.04;
        }
      } else {
        x = W * (standCount === 1 ? 0.5 : si === 0 ? 0.35 : 0.65);
        scale = baseScale * (shot === "shake_horror" ? 1.14 : 1.04);
      }

      if (a.x_start_pct !== undefined && a.x_end_pct !== undefined) {
        x = W * (Number(a.x_start_pct) + (Number(a.x_end_pct) - Number(a.x_start_pct)) * smoothstep(p));
      } else if (a.x_pct !== undefined) {
        x = W * Number(a.x_pct);
      }
      if (a.scale !== undefined) scale = baseScale * Number(a.scale);

      const totalScale = scale * charScale;
      if (a.y_pct !== undefined) y = H * Number(a.y_pct);
      else if (shot === "closeup_center") y = H * 0.5;
      else if (layout.behindDesk) y = H * (isVertical ? 0.5 : 0.55);
      else {
        const targetFootY =
          a.foot_y_pct !== undefined
            ? H * Number(a.foot_y_pct)
            : shot === "wide_establishing"
              ? Math.min(layout.footY, H * 0.82)
              : layout.footY;
        y = targetFootY - CHIBI_FOOT_Y * totalScale;
      }
    }

    return { ...a, x, y, scale, facing, isWindowActor, isDoorEntry, entryProgress, hiddenUntilOpen, entryOpacity };
  });

  const windowActors = placed.filter((a) => a.isWindowActor);
  const doorEntryBehindActors = placed.filter((a) => a.isDoorEntry && !a.hiddenUntilOpen && a.entryProgress < 0.55);
  const mainActors = placed.filter((a) => !a.isWindowActor && !(a.isDoorEntry && (a.hiddenUntilOpen || a.entryProgress < 0.55)));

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
        viewBox={`0 0 ${W} ${H}`}
        style={{
          transform: `scale(${cam.zoom}) translate(${(cam.x * 0.15).toFixed(2)}px, ${cam.y.toFixed(2)}px)`,
          transformOrigin: "center center",
          filter: scene.flashback ? "grayscale(0.78) sepia(0.5) contrast(1.12) brightness(0.9)" : undefined,
        }}
      >
        <SceneBackdropLayer
          scene={scene}
          W={W}
          H={H}
          camX={cam.x}
          p={p}
          sceneFrame={localFrame}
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
            />
          );
        })}

        <SceneMidForegroundLayer scene={scene} W={W} H={H} camX={cam.x} />
      </svg>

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
              left: Math.round(W * 0.035),
              top: Math.round(H * 0.06),
              padding: "6px 16px",
              border: "2px solid rgba(240,210,150,0.85)",
              color: "rgba(246,222,170,0.95)",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 800,
              letterSpacing: 2,
              fontSize: Math.round((26 * W) / 1920),
              background: "rgba(20,12,6,0.55)",
            }}
          >
            {`● ${scene.flashback_label || "HỒI TƯỞNG"}`}
          </div>
        </div>
      )}
      <SceneAtmosphereOverlay scene={scene} W={W} H={H} />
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
