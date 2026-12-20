import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { URBAN_CHIBI_FOOT_Y, UrbanChibiRig } from "./components/UrbanChibiRig";
import { getUrbanLayout, UrbanBackdropLayer, UrbanForegroundLayer, UrbanMidgroundLayer } from "./components/UrbanBackdrops";
import { SubtitlesOverlay } from "./components/SubtitlesOverlay";
import type { ActorOverride, ActorSpec, MovieTimeline, SceneSpec } from "./types";

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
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

const EmphasisPopOverlay: React.FC<{
  popSpec: NonNullable<SceneSpec["emphasis_pop"]>;
  W: number;
  H: number;
  localFrame: number;
  fps: number;
}> = ({ popSpec, W, H, localFrame, fps }) => {
  const delayFrames = Math.round((popSpec.delay_sec ?? 0.6) * fps);
  if (localFrame < delayFrames) return null;
  const sp = spring({
    frame: localFrame - delayFrames,
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.65 },
  });
  const isVertical = H > W;
  const col = popSpec.color || "red";
  const bg = col === "yellow" ? "#ffd166" : col === "green" ? "#00b14f" : "#e63946";
  const fg = col === "yellow" ? "#1e1613" : "#fffdf5";

  return (
    <div
      style={{
        position: "absolute",
        left: isVertical ? Math.round(W * 0.08) : Math.round(W * 0.25),
        right: isVertical ? Math.round(W * 0.08) : Math.round(W * 0.25),
        top: isVertical ? Math.round(H * 0.13) : Math.round(H * 0.15),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${(0.45 + 0.55 * sp).toFixed(3)}) rotate(${((-3 + sp * 1.5)).toFixed(1)}deg)`,
        opacity: Math.min(1, sp * 1.5),
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: isVertical ? "14px 26px" : "14px 32px",
          borderRadius: 18,
          border: "5px solid #1e1613",
          background: bg,
          color: fg,
          fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
          fontWeight: 900,
          fontSize: isVertical ? 40 : 38,
          textAlign: "center",
          letterSpacing: 1,
          boxShadow: "8px 8px 0px #1e1613",
          lineHeight: 1.15,
        }}
      >
        {popSpec.text}
        {popSpec.sub && (
          <div style={{ fontSize: isVertical ? 24 : 22, marginTop: 6, opacity: 0.95 }}>
            {popSpec.sub}
          </div>
        )}
      </div>
    </div>
  );
};

const PhoneAlertOverlay: React.FC<{
  alert: NonNullable<SceneSpec["phone_alert"]>;
  W: number;
  H: number;
  localFrame: number;
  fps: number;
}> = ({ alert, W, H, localFrame, fps }) => {
  const pop = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.7 },
  });
  const isVertical = H > W;
  const theme = alert.theme || "vip_k";
  const borderCol = theme === "green" ? "#00b14f" : theme === "red" ? "#e63946" : "#ffd166";
  const badgeBg = theme === "green" ? "#00b14f" : theme === "red" ? "#e63946" : "#e63946";

  return (
    <div
      style={{
        position: "absolute",
        left: isVertical ? Math.round(W * 0.06) : Math.round(W * 0.24),
        right: isVertical ? Math.round(W * 0.06) : Math.round(W * 0.24),
        top: isVertical ? Math.round(H * 0.14) : Math.round(H * 0.14),
        transform: `scale(${(0.7 + 0.3 * pop).toFixed(3)}) translateY(${((1 - pop) * -40).toFixed(1)}px)`,
        opacity: Math.min(1, pop * 1.4),
        background: "rgba(18, 22, 34, 0.94)",
        border: `5px solid ${borderCol}`,
        borderRadius: 24,
        padding: isVertical ? "18px 24px" : "20px 28px",
        boxShadow: "0 14px 36px rgba(0,0,0,0.65)",
        fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
        pointerEvents: "none",
      }}
    >
      {alert.badge && (
        <div
          style={{
            display: "inline-block",
            padding: "5px 14px",
            borderRadius: 999,
            background: badgeBg,
            color: "#ffffff",
            fontWeight: 900,
            fontSize: isVertical ? 24 : 20,
            letterSpacing: 1.2,
            marginBottom: 10,
          }}
        >
          {alert.badge}
        </div>
      )}
      <div
        style={{
          color: "#fff8dc",
          fontWeight: 900,
          fontSize: isVertical ? 36 : 32,
          lineHeight: 1.2,
        }}
      >
        {alert.title}
      </div>
      {alert.subtitle && (
        <div
          style={{
            color: "#ffd166",
            fontWeight: 800,
            fontSize: isVertical ? 26 : 22,
            marginTop: 8,
          }}
        >
          {alert.subtitle}
        </div>
      )}
      {alert.note && (
        <div
          style={{
            marginTop: 12,
            padding: "10px 14px",
            borderRadius: 12,
            background: "rgba(255, 255, 255, 0.08)",
            color: "#f1f5f9",
            fontWeight: 700,
            fontSize: isVertical ? 24 : 21,
            lineHeight: 1.35,
          }}
        >
          {alert.note}
        </div>
      )}
    </div>
  );
};

const UrbanSceneFrameView: React.FC<{
  scene: SceneSpec;
  timeline: MovieTimeline;
  lipsyncMap: Map<number, Record<string, number>>;
}> = ({ scene, timeline, lipsyncMap }) => {
  const globalFrame = useCurrentFrame() + (scene.frame_start - 1);
  const localFrame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();

  const durFrames = Math.max(1, scene.frame_end - scene.frame_start);
  const p = Math.max(0, Math.min(1, localFrame / durFrames));
  const t = globalFrame / fps;
  const shot = scene.camera_shot || "medium_left";

  // Native 9:16 vertical Shorts virtual-stage framing (identical undistorted architecture as HorrorMovie2D!)
  const isVertical = H > W;
  const stageW = isVertical ? 1920 : W;
  const stageH = isVertical ? 1080 : H;
  const layout = getUrbanLayout(scene, stageW, stageH);

  // Dynamic energetic movie camera
  let camX = (p - 0.5) * (stageW * 0.03);
  let camY = 0;
  let zoom = 1.0 + p * 0.025;

  if (shot === "wide_establishing") {
    camX = (p - 0.5) * (stageW * 0.045);
    zoom = 1.0 + p * 0.03;
  } else if (shot === "slow_push_in") {
    camX = (p - 0.5) * (stageW * 0.015);
    zoom = 1.02 + p * 0.085;
  } else if (shot === "closeup_center") {
    camX = Math.sin(t * 0.9) * 5;
    zoom = 1.1 + p * 0.05;
  } else if (shot === "dramatic_shake") {
    camX = Math.sin(t * 42) * 8 * (1 - p * 0.45);
    camY = Math.cos(t * 46) * 6 * (1 - p * 0.45);
    zoom = 1.04 + p * 0.055;
  }

  const rawActors: ActorSpec[] = Array.isArray(scene.actors)
    ? scene.actors
    : Object.entries(scene.actor_actions || {})
        .filter(([, spec]) => spec && spec.action !== "hidden")
        .map(([char_id, spec]) => ({ char_id, ...spec }));

  const frameLipsync = lipsyncMap.get(globalFrame + 1) || {};
  const speakingIds = Object.keys(frameLipsync).filter((k) => frameLipsync[k] > 0.08);
  const hasActiveSpeaker = speakingIds.length > 0;

  const activeSpeakersFromLines = new Set<string>();
  const sceneRelSec = localFrame / fps;
  const speechOriginRel = Math.max(0, (scene.lead_pause ?? 0.22) - (scene.j_cut_sec ?? 0));
  const speechRelSec = sceneRelSec - speechOriginRel;

  // Resolve cumulative per-line state (stage_slide, actor_overrides, line-level emphasis_pop / phone_alert)
  const cumulativeOverrides: Record<string, ActorOverride & { startFrame: number }> = {};
  let activeStageSlide = scene.stage_slide;
  let activeEmphasisPop = scene.emphasis_pop;
  let activeEmphasisStartFrame = 0;
  let activePhoneAlert = scene.phone_alert;
  let activePhoneAlertStartFrame = 0;

  for (const lt of scene.line_timings || []) {
    const ls = speechOriginRel + lt.rel_start;
    const le = ls + Math.max(0.2, lt.dur);
    const lStartFrame = Math.max(0, Math.round(ls * fps));

    if (sceneRelSec >= ls && sceneRelSec <= le) {
      activeSpeakersFromLines.add(lt.speaker);
    }

    if (speechRelSec >= lt.rel_start - 0.02) {
      if (lt.stage_slide) activeStageSlide = lt.stage_slide;
      if (lt.actor_overrides) {
        for (const [cid, ov] of Object.entries(lt.actor_overrides)) {
          if (!ov) continue;
          const prev = cumulativeOverrides[cid];
          const actionChanged = ov.action !== undefined && ov.action !== prev?.action;
          cumulativeOverrides[cid] = {
            ...(prev || {}),
            ...ov,
            startFrame: actionChanged ? lStartFrame : (prev?.startFrame ?? lStartFrame),
          };
        }
      }
      if (lt.phone_alert) {
        activePhoneAlert = lt.phone_alert;
        activePhoneAlertStartFrame = lStartFrame;
      }
    }

    if (lt.emphasis_pop && sceneRelSec >= ls && sceneRelSec <= le + 0.65) {
      activeEmphasisPop = lt.emphasis_pop;
      activeEmphasisStartFrame = lStartFrame;
    }
  }

  const baseScale = isVertical ? 1.06 : 1.0;

  // Compute placed actor coordinates in undistorted 1920x1080 virtual stage
  const placed = rawActors.map((a, idx) => {
    const charDef = (timeline.characters || {})[a.char_id] || {};
    const charScale = Number(charDef.scale || 1.0);
    const actorScale = (a.scale !== undefined ? Number(a.scale) : 1.0) * baseScale;
    const totalScale = charScale * actorScale;

    let x = stageW * 0.5;
    const hasMovement =
      a.x_start_pct !== undefined &&
      a.x_end_pct !== undefined &&
      Math.abs(Number(a.x_end_pct) - Number(a.x_start_pct)) > 0.005;

    const ov = cumulativeOverrides[a.char_id];
    let resolvedAction = ov?.action ?? a.action ?? "idle";
    const resolvedExpression = ov?.expression ?? a.expression ?? "neutral";
    const resolvedFacing = ov?.facing ?? a.facing ?? 1;
    const resolvedProp = ov?.prop !== undefined ? ov.prop : a.prop;
    const resolvedActionFrame = ov ? Math.max(0, localFrame - ov.startFrame) : localFrame;

    // Walk auto-guard: NEVER moonwalk or run in place!
    if ((resolvedAction === "walk" || resolvedAction === "run_panic") && (!hasMovement || p >= 0.96)) {
      resolvedAction = "idle";
    }

    if (a.x_start_pct !== undefined && a.x_end_pct !== undefined) {
      const moveT = a.action === "run_panic" ? p : smoothstep(p);
      x = stageW * (Number(a.x_start_pct) + (Number(a.x_end_pct) - Number(a.x_start_pct)) * moveT);
    } else if (a.x_pct !== undefined) {
      x = stageW * Number(a.x_pct);
    }

    const targetFootY = a.foot_y_pct !== undefined ? stageH * Number(a.foot_y_pct) : layout.footY;
    const y = a.y_pct !== undefined ? stageH * Number(a.y_pct) : targetFootY - URBAN_CHIBI_FOOT_Y * totalScale;

    let mouthOpen = frameLipsync[a.char_id] || 0;
    if (mouthOpen <= 0.01 && activeSpeakersFromLines.has(a.char_id)) {
      mouthOpen = Math.max(0, Math.sin(t * 17 + idx) * 0.45 + Math.sin(t * 29) * 0.25 + 0.35);
    }
    const isSpeaking = mouthOpen > 0.08 || activeSpeakersFromLines.has(a.char_id);
    const isBackLayer = a.depth_layer === "back" || (a.foot_y_pct !== undefined && Number(a.foot_y_pct) < 0.81);

    return {
      ...a,
      charDef,
      x,
      y,
      targetFootY,
      actorScale,
      facing: resolvedFacing,
      action: resolvedAction,
      expression: resolvedExpression,
      propOverride: resolvedProp,
      actionFrame: resolvedActionFrame,
      mouthOpen,
      isSpeaking,
      isBackLayer,
      idx,
    };
  });

  const backActors = placed.filter((a) => a.isBackLayer).sort((a, b) => a.targetFootY - b.targetFootY);
  const frontActors = placed.filter((a) => !a.isBackLayer).sort((a, b) => a.targetFootY - b.targetFootY);

  // Rock-steady 9:16 vertical camera viewBox:
  // NEVER let a running/entering actor drag the background sideways and NEVER shove seated actors off props!
  let vbX = 0;
  let vbY = 0;
  let vbW = stageW;
  let vbH = stageH;

  if (isVertical) {
    vbW = 1040;
    vbH = Math.round((vbW * H) / W); // 1849 for 1080x1920 — wider clean framing for 2-3 actors!
    vbY = -315;

    if (layout.isTitleCard) {
      vbX = (stageW - vbW) * 0.5;
    } else if (scene.camera_x_pct !== undefined) {
      vbX = clamp(stageW * Number(scene.camera_x_pct) - vbW * 0.5, 0, stageW - vbW);
    } else if (placed.length > 0) {
      // Anchor camera strictly to stationary actors (or destination x_end_pct) so running actors never make the world slide!
      const anchorXs = placed.map((a) => {
        if (a.x_end_pct !== undefined) return stageW * Number(a.x_end_pct);
        return a.x;
      });
      const focusX = anchorXs.reduce((s, v) => s + v, 0) / anchorXs.length;
      vbX = clamp(focusX - vbW * 0.5, 0, stageW - vbW);
    } else {
      vbX = (stageW - vbW) * 0.5;
    }
  }

  // Upgraded multi-style studio scene transitions
  const trans = scene.transition || "cut";
  const wipeProgress =
    (trans === "wipe_left" || trans === "wipe_crimson") && localFrame < 9
      ? smoothstep(localFrame / 9)
      : 1;
  const isCrimsonWipe = trans === "wipe_crimson";
  const gavelFlashP = trans === "gavel_flash" && localFrame < 8 ? localFrame / 8 : 1;
  const gavelZoomBonus = gavelFlashP < 1 ? 0.07 * (1 - smoothstep(gavelFlashP)) : 0;
  const gavelBumpY =
    trans === "gavel_flash" && localFrame < 4
      ? Math.sin(localFrame * 3.1) * 5 * (1 - localFrame / 4)
      : 0;
  const curtainProgress = trans === "curtain_open" && localFrame < 10 ? smoothstep(localFrame / 10) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: layout.bgColor }}>
      <svg
        width={W}
        height={H}
        viewBox={`${vbX.toFixed(1)} ${vbY} ${vbW} ${vbH}`}
        style={{
          transform: `scale(${(zoom + gavelZoomBonus).toFixed(4)}) translate(${(-camX * (isVertical ? 0.05 : 0.12)).toFixed(2)}px, ${(camY + gavelBumpY).toFixed(2)}px)`,
          transformOrigin: "center center",
          filter: scene.flashback ? "sepia(0.28) contrast(1.06) saturate(0.88)" : undefined,
        }}
      >
        {isVertical && (
          <defs>
            <linearGradient id={`uBotVignette-${scene.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c0a12" stopOpacity="0" />
              <stop offset="100%" stopColor="#0c0a12" stopOpacity="0.34" />
            </linearGradient>
          </defs>
        )}

        {/* Layer 1: Full-Height Vietnamese Urban Set Backdrop */}
        <UrbanBackdropLayer scene={scene} W={stageW} H={stageH} camX={camX} stageSlide={activeStageSlide} />

        {/* Layer 2: Back-Depth Actors (e.g. Cô Mai standing cleanly BEHIND tea table!) */}
        {backActors.map((a) => (
          <UrbanChibiRig
            key={`${a.char_id}-back-${a.idx}`}
            charDef={a.charDef}
            x={a.x}
            y={a.y}
            scale={a.actorScale}
            facing={a.facing}
            expression={a.expression}
            action={a.action}
            chairColor={a.chair_color}
            mouthOpen={a.mouthOpen}
            isSpeaking={a.isSpeaking}
            propOverride={a.propOverride}
            actionFrame={a.actionFrame}
            dimmed={false}
            stickerOutline={true}
            phase={a.idx * 1.35}
            sceneFrame={localFrame}
          />
        ))}

        {/* Layer 3: Midground Set Props (e.g. Tea Table + Pitcher + Điếu Cày) */}
        <UrbanMidgroundLayer scene={scene} W={stageW} H={stageH} />

        {/* Layer 4: Front-Depth Actors (sorted naturally by foot Y, never dimmed!) */}
        {frontActors.map((a) => (
          <UrbanChibiRig
            key={`${a.char_id}-front-${a.idx}`}
            charDef={a.charDef}
            x={a.x}
            y={a.y}
            scale={a.actorScale}
            facing={a.facing}
            expression={a.expression}
            action={a.action}
            chairColor={a.chair_color}
            mouthOpen={a.mouthOpen}
            isSpeaking={a.isSpeaking}
            propOverride={a.propOverride}
            actionFrame={a.actionFrame}
            dimmed={false}
            stickerOutline={true}
            phase={a.idx * 1.35}
            sceneFrame={localFrame}
          />
        ))}

        {/* Layer 5: Foreground Set Props (motorbike yếm xe, audience silhouettes) */}
        <UrbanForegroundLayer scene={scene} W={stageW} H={stageH} />

        {/* Subtle bottom 12% vignette for crisp boxless subtitle legibility — zero harsh edge bands! */}
        {isVertical && !layout.isTitleCard && (
          <rect
            x={-400}
            y={vbY + vbH * 0.86}
            width={stageW + 800}
            height={vbH * 0.16}
            fill={`url(#uBotVignette-${scene.id})`}
            pointerEvents="none"
          />
        )}
      </svg>

      {/* Top Series Comic Header in 9:16 Vertical Shorts */}
      {isVertical && timeline.short_header && !layout.isTitleCard && (
        <div
          style={{
            position: "absolute",
            top: Math.round(H * 0.032),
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
              padding: "8px 26px",
              borderRadius: 14,
              border: "4px solid #1e1613",
              background: "#ffd166",
              color: "#1e1613",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 900,
              letterSpacing: 1.4,
              fontSize: Math.round(W * 0.034),
              boxShadow: "5px 5px 0px #1e1613",
              textTransform: "uppercase",
            }}
          >
            {timeline.short_header}
          </div>
          {timeline.short_episode && (
            <div
              style={{
                padding: "4px 16px",
                borderRadius: 999,
                background: "rgba(30, 22, 19, 0.82)",
                color: "#fff8dc",
                fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                fontWeight: 800,
                fontSize: Math.round(W * 0.03),
                textAlign: "center",
              }}
            >
              {timeline.short_episode}
            </div>
          )}
        </div>
      )}

      {/* Scene Location Tag (hidden when EmphasisPopOverlay or PhoneAlertOverlay is visibly showing!) */}
      {scene.title_sub &&
        !layout.isTitleCard &&
        !(
          activeEmphasisPop &&
          localFrame >= activeEmphasisStartFrame + Math.round((activeEmphasisPop.delay_sec ?? 0.6) * fps)
        ) &&
        !activePhoneAlert && (
        <div
          style={{
            position: "absolute",
            left: isVertical ? Math.round(W * 0.05) : Math.round(W * 0.03),
            top: isVertical ? Math.round(H * 0.132) : Math.round(H * 0.04),
            padding: isVertical ? "7px 18px" : "10px 22px",
            borderRadius: 12,
            border: "4px solid #1e1613",
            backgroundColor: scene.flashback ? "#ffadad" : "#ffd166",
            color: "#1e1613",
            fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: Math.round(isVertical ? W * 0.028 : (28 * W) / 1920),
            letterSpacing: 0.8,
            boxShadow: "5px 5px 0px #1e1613",
            pointerEvents: "none",
          }}
        >
          {scene.flashback ? `◀ ${scene.flashback_label || scene.title_sub}` : scene.title_sub}
        </div>
      )}

      {/* Phone Alert / Open Ending Card */}
      {activePhoneAlert && (
        <PhoneAlertOverlay
          alert={activePhoneAlert}
          W={W}
          H={H}
          localFrame={Math.max(0, localFrame - activePhoneAlertStartFrame)}
          fps={fps}
        />
      )}

      {/* Punchy Comic Emphasis Stamp on Key Twists / Numbers */}
      {activeEmphasisPop && (
        <EmphasisPopOverlay
          popSpec={activeEmphasisPop}
          W={W}
          H={H}
          localFrame={Math.max(0, localFrame - activeEmphasisStartFrame)}
          fps={fps}
        />
      )}

      {/* Boxless CapCut Pro Subtitles Overlay */}
      <SubtitlesOverlay scene={scene} width={W} height={H} styleMode="urban_capcut" />

      {/* Snappy Diagonal Comic Wipe Transition (Gold or Crimson) */}
      {wipeProgress < 1 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: isCrimsonWipe ? "#c1121f" : "#ffd166",
            borderLeft: isCrimsonWipe ? "12px solid #ffd166" : "10px solid #1e1613",
            transform: `translateX(${(wipeProgress * 108).toFixed(1)}%) skewX(-10deg)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Courtroom Gavel Flash Punch Transition */}
      {gavelFlashP < 1 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 45%, #fff8dc 0%, #ffd166 55%, rgba(193,18,31,0.45) 100%)",
            opacity: Number(((1 - gavelFlashP) * 0.55).toFixed(3)),
            pointerEvents: "none",
          }}
        />
      )}

      {/* Classy Mahogany Dual Shutter Curtain Reveal */}
      {curtainProgress < 1 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: "52%",
              backgroundColor: "#2a1810",
              borderBottom: "8px solid #ffd166",
              transform: `translateY(${(-curtainProgress * 106).toFixed(1)}%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "52%",
              backgroundColor: "#2a1810",
              borderTop: "8px solid #ffd166",
              transform: `translateY(${(curtainProgress * 106).toFixed(1)}%)`,
              pointerEvents: "none",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

export const UrbanMovieComposition: React.FC<{ timeline: MovieTimeline }> = ({ timeline }) => {
  const lipsyncMap = useMemo(() => buildLipsyncLookup(timeline), [timeline]);
  const scenes = timeline.scenes || [];

  return (
    <AbsoluteFill style={{ backgroundColor: "#fce7b2" }}>
      {timeline.audioUrl && <Audio src={timeline.audioUrl} />}
      {scenes.map((sc, idx) => {
        const from = Math.max(0, Number(sc.frame_start || 1) - 1);
        const durationInFrames = Math.max(1, Number(sc.frame_end) - Number(sc.frame_start) + 1);
        return (
          <Sequence key={sc.id ?? idx} from={from} durationInFrames={durationInFrames}>
            <UrbanSceneFrameView scene={sc} timeline={timeline} lipsyncMap={lipsyncMap} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
