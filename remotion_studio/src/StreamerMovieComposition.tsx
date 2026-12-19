import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StreamerChibiRig } from "./components/StreamerChibiRig";
import { StreamerBackdropLayer } from "./components/StreamerBackdrops";
import { PhotoCardOverlay } from "./components/PhotoCardOverlay";
import { RewindOverlay } from "./components/RewindOverlay";
import { LiveChatOverlay } from "./components/LiveChatOverlay";
import { MemeIntercutOverlay } from "./components/MemeIntercutOverlay";
import { SubtitlesOverlay } from "./components/SubtitlesOverlay";
import type { ActorOverride, ActorSpec, MemeIntercutSpec, MovieTimeline, PhotoCardSpec, SceneSpec } from "./types";

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function canonicalSpeakerId(charId: string): string {
  if (charId.startsWith("rambo")) return "rambo";
  if (charId.startsWith("tran_meo")) return "tran_meo";
  return charId;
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

const ParticleLayer: React.FC<{ kind: string; W: number; H: number; localFrame: number; fps: number }> = ({
  kind,
  W,
  H,
  localFrame,
  fps,
}) => {
  if (!kind || kind === "none") return null;
  const t = localFrame / fps;
  const count = kind === "confetti" ? 36 : kind === "hearts" ? 16 : 24;

  const items = [];
  for (let i = 0; i < count; i++) {
    const seed = i * 97.31;
    const baseX = ((Math.sin(seed * 1.37) * 0.5 + 0.5) * W + (kind === "dust_gold" ? Math.sin(t * 0.45 + i) * 34 : 0));
    const speed = kind === "confetti" ? 140 + (i % 5) * 32 : kind === "hearts" ? 72 + (i % 4) * 18 : 28 + (i % 5) * 14;
    const rawY =
      kind === "hearts" || kind === "sparks_red"
        ? H + 60 - ((t * speed + i * 91) % (H + 160))
        : -60 + ((t * speed + i * 73) % (H + 160));
    const size = kind === "snow_bokeh" ? 16 + (i % 4) * 14 : kind === "hearts" ? 22 + (i % 3) * 8 : 6 + (i % 4) * 4;
    const alpha =
      kind === "snow_bokeh"
        ? 0.14 + (i % 3) * 0.06
        : kind === "dust_gold"
          ? 0.25 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.2 + i))
          : 0.78;

    if (kind === "confetti") {
      const cols = ["#ffd166", "#e63946", "#fff8dc", "#4cc9f0", "#ff99c8"];
      const col = cols[i % cols.length];
      items.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX + Math.sin(t * 2.6 + i) * 26,
            top: rawY,
            width: size + 6,
            height: Math.max(5, size * 0.65),
            background: col,
            borderRadius: 2,
            transform: `rotate(${(t * (90 + (i % 5) * 35) + i * 40).toFixed(0)}deg)`,
            opacity: alpha,
          }}
        />,
      );
    } else if (kind === "hearts") {
      const sway = Math.sin(t * 1.9 + i) * 24;
      items.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX + sway,
            top: rawY,
            fontSize: size,
            color: i % 2 === 0 ? "#ff6b8b" : "#ffd1dc",
            opacity: 0.62,
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.22))",
          }}
        >
          ♥
        </div>,
      );
    } else {
      const color =
        kind === "sparks_red" ? (i % 2 === 0 ? "#ff4d5a" : "#ffb703") : kind === "snow_bokeh" ? "#ffe9a8" : "#ffd97d";
      items.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX,
            top: rawY,
            width: size,
            height: size,
            borderRadius: "50%",
            background: color,
            opacity: alpha,
            filter: kind === "snow_bokeh" ? "blur(3px)" : "blur(0.6px)",
            boxShadow: kind === "sparks_red" ? `0 0 10px ${color}` : undefined,
          }}
        />,
      );
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: kind === "confetti" ? 29 : 12 }}>
      {items}
    </AbsoluteFill>
  );
};

const VERTICAL_ENV_CFG: Record<
  string,
  { focalX: number; topColor: string; bottomColor: string; floorLineColor: string }
> = {
  bo_stream_studio_rgb: { focalX: 960, topColor: "#10131a", bottomColor: "#3c261a", floorLineColor: "#24160f" },
  bo_refund_hangout: { focalX: 960, topColor: "#f0e4ce", bottomColor: "#946237", floorLineColor: "#784b28" },
  bo_net_cafe_2017: { focalX: 960, topColor: "#0e131e", bottomColor: "#2d3548", floorLineColor: "#44506b" },
  bo_pubg_erangel: { focalX: 1020, topColor: "#35518a", bottomColor: "#7ea850", floorLineColor: "#5d7d3a" },
  bo_esports_lan_stage: { focalX: 960, topColor: "#0f090e", bottomColor: "#1d202b", floorLineColor: "#363c50" },
  bo_park_hyatt_wedding: { focalX: 960, topColor: "#121c3a", bottomColor: "#f2ebe0", floorLineColor: "#d8cdb8" },
  bo_cao_lanh_river: { focalX: 960, topColor: "#ff8e58", bottomColor: "#b87e4b", floorLineColor: "#7c4e2a" },
  bo_flower_stall_dongthap: { focalX: 720, topColor: "#7acaff", bottomColor: "#e8dcc4", floorLineColor: "#b8ab92" },
  bo_saigon_banh_trang: { focalX: 660, topColor: "#2b305c", bottomColor: "#d9cbbd", floorLineColor: "#b3a191" },
  bo_world_travel_outro: { focalX: 960, topColor: "#5278cc", bottomColor: "#e8dcc8", floorLineColor: "#bfb097" },
};

const DocEmphasisPop: React.FC<{
  popSpec: NonNullable<SceneSpec["emphasis_pop"]>;
  localFrame: number;
  startFrame: number;
  fps: number;
  photoPos?: string;
  isVertical?: boolean;
  hasPhotoCard?: boolean;
  hasLiveChat?: boolean;
  liveChatPos?: string;
}> = ({
  popSpec,
  localFrame,
  startFrame,
  fps,
  photoPos,
  isVertical = false,
  hasPhotoCard = false,
  hasLiveChat = false,
  liveChatPos,
}) => {
  const delayFrames = startFrame + Math.round((popSpec.delay_sec ?? 0.5) * fps);
  if (localFrame < delayFrames) return null;
  const sp = spring({
    frame: localFrame - delayFrames,
    fps,
    config: { damping: 12, stiffness: 195, mass: 0.7 },
  });
  const col = popSpec.color || "yellow";
  const bg = col === "red" ? "#e63946" : col === "green" ? "#06d6a0" : "#ffd166";
  const fg = col === "red" ? "#fffdf8" : "#1e1613";

  // Position cleanly away from any Polaroid photo card OR Live Chat panel
  const alignStyle: React.CSSProperties = isVertical
    ? {
        left: "8%",
        right: "8%",
        top: hasPhotoCard ? "44.5%" : hasLiveChat ? "28.5%" : "16.5%",
        display: "flex",
        justifyContent: "center",
      }
    : photoPos === "right" || (hasLiveChat && liveChatPos !== "left")
      ? { left: "4%", top: "10.5%" }
      : photoPos === "left"
        ? { right: "4%", top: "10.5%" }
        : { right: "4%", top: "6%" };

  return (
    <div
      style={{
        position: "absolute",
        ...alignStyle,
        transform: `scale(${(0.7 + 0.3 * sp).toFixed(3)}) translateY(${((1 - sp) * -22).toFixed(1)}px) rotate(-1.5deg)`,
        opacity: Math.min(1, sp * 1.4),
        pointerEvents: "none",
        zIndex: 42,
        maxWidth: isVertical ? "none" : 580,
      }}
    >
      <div
        style={{
          padding: isVertical ? "11px 22px" : "13px 26px",
          borderRadius: 14,
          border: "4.5px solid #1e1613",
          background: bg,
          color: fg,
          fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
          fontWeight: 900,
          fontSize: isVertical ? 28 : 32,
          letterSpacing: 0.8,
          boxShadow: "7px 7px 0px #1e1613",
          lineHeight: 1.15,
          textAlign: isVertical ? "center" : "left",
        }}
      >
        {popSpec.text}
        {popSpec.sub && (
          <div style={{ fontSize: isVertical ? 18 : 19, fontWeight: 700, marginTop: 5, opacity: 0.94 }}>
            {popSpec.sub}
          </div>
        )}
      </div>
    </div>
  );
};

const ChapterCardView: React.FC<{ scene: SceneSpec; localFrame: number; fps: number; W: number; H: number }> = ({
  scene,
  localFrame,
  fps,
  W,
  H,
}) => {
  const isVertical = H > W;
  const spTitle = spring({ frame: Math.max(0, localFrame - 6), fps, config: { damping: 14, stiffness: 120 } });
  const spLine = spring({ frame: Math.max(0, localFrame - 12), fps, config: { damping: 16, stiffness: 95 } });
  const spSub = spring({ frame: Math.max(0, localFrame - 18), fps, config: { damping: 14, stiffness: 120 } });
  const sweepX = -30 + Math.min(1, localFrame / 90) * 160;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 42%, #2c1418 0%, #140f15 58%, #0b090e 100%)",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Subtle diagonal warm golden light sweep */}
      <div
        style={{
          position: "absolute",
          top: "-25%",
          left: `${sweepX}%`,
          width: "26%",
          height: "150%",
          background: "linear-gradient(90deg, transparent, rgba(255, 209, 102, 0.08), transparent)",
          transform: "rotate(22deg)",
          pointerEvents: "none",
        }}
      />

      {/* Decorative inner gold frame */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? 38 : 54,
          border: "2px solid rgba(255, 209, 102, 0.24)",
          borderRadius: 16,
          pointerEvents: "none",
        }}
      />

      <ParticleLayer kind={scene.particles || "dust_gold"} W={W} H={H} localFrame={localFrame} fps={fps} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: isVertical ? "0 64px" : "0 140px",
          zIndex: 10,
          marginTop: isVertical ? -48 : -28,
        }}
      >
        {/* Eyebrow Chapter Pill */}
        {scene.chapter_num && (
          <div
            style={{
              padding: "9px 28px",
              borderRadius: 999,
              background: "linear-gradient(90deg, #a51518, #7d0f12)",
              border: "2px solid #ffd166",
              color: "#ffd166",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: isVertical ? 22 : 24,
              letterSpacing: 3.2,
              textTransform: "uppercase",
              marginBottom: 26,
              transform: `scale(${(0.8 + 0.2 * spTitle).toFixed(3)})`,
              opacity: Math.min(1, spTitle * 1.4),
              boxShadow: "0 8px 24px rgba(165, 21, 24, 0.42)",
            }}
          >
            {scene.chapter_num}
          </div>
        )}

        {/* Main Chapter Title */}
        <div
          style={{
            color: "#fff8eb",
            fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: isVertical ? 60 : 78,
            lineHeight: 1.12,
            letterSpacing: 0.6,
            textShadow: "0 10px 30px rgba(0, 0, 0, 0.65)",
            transform: `translateY(${((1 - spTitle) * 28).toFixed(1)}px)`,
            opacity: Math.min(1, spTitle * 1.4),
          }}
        >
          {scene.chapter_title || scene.title_main || ""}
        </div>

        {/* Expanding Gold Divider Line */}
        <div
          style={{
            width: Math.round((isVertical ? 360 : 520) * spLine),
            height: 4,
            borderRadius: 2,
            background: "linear-gradient(90deg, transparent, #ffd166, #fff3c4, #ffd166, transparent)",
            marginTop: 30,
            marginBottom: 28,
            boxShadow: "0 0 18px rgba(255, 209, 102, 0.55)",
          }}
        />

        {/* Subtitle / Year Badge */}
        {(scene.chapter_year || scene.title_sub) && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              transform: `translateY(${((1 - spSub) * 18).toFixed(1)}px)`,
              opacity: Math.min(1, spSub * 1.4),
            }}
          >
            {scene.chapter_year && (
              <div
                style={{
                  color: "#ffd166",
                  fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                  fontWeight: 900,
                  fontSize: isVertical ? 28 : 32,
                  letterSpacing: 4,
                }}
              >
                {scene.chapter_year}
              </div>
            )}
            {scene.title_sub && (
              <div
                style={{
                  color: "rgba(255, 248, 235, 0.84)",
                  fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                  fontWeight: 600,
                  fontSize: isVertical ? 24 : 28,
                  letterSpacing: 0.4,
                }}
              >
                {scene.title_sub}
              </div>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const StreamerSceneView: React.FC<{
  scene: SceneSpec;
  timeline: MovieTimeline;
  lipsyncMap: Map<number, Record<string, number>>;
}> = ({ scene, timeline, lipsyncMap }) => {
  const localFrame = useCurrentFrame();
  const globalFrame = localFrame + (scene.frame_start - 1);
  const { width: W, height: H, fps } = useVideoConfig();
  const isVertical = H > W;

  const durFrames = Math.max(1, scene.frame_end - scene.frame_start);
  const p = Math.min(1, Math.max(0, localFrame / durFrames));
  const t = globalFrame / fps;

  // Resolve per-line active speaker, actor_overrides, emphasis_pop, and photo_card
  const sceneRelSec = localFrame / fps;
  const speechOriginRel = Math.max(0, (scene.lead_pause ?? 0.22) - (scene.j_cut_sec ?? 0));
  const speechRelSec = sceneRelSec - speechOriginRel;

  const frameLipsync = lipsyncMap.get(globalFrame + 1) || {};
  const activeSpeakers = new Set<string>();
  const cumulativeOverrides: Record<string, ActorOverride & { startFrame: number }> = {};

  let activePhotoCard: PhotoCardSpec | undefined = scene.photo_card;
  let activePhotoStartFrame = 0;
  let activeEmphasis = scene.emphasis_pop;
  let activeEmphasisStartFrame = 0;
  let activeMemeIntercut: MemeIntercutSpec | undefined = scene.meme_intercut;
  let activeMemeStartFrame = 0;
  let activeStageSlide = scene.stage_slide;

  for (const lt of scene.line_timings || []) {
    const ls = speechOriginRel + lt.rel_start;
    const le = ls + Math.max(0.2, lt.dur);
    const lStartFrame = Math.max(0, Math.round(ls * fps));

    if (sceneRelSec >= ls && sceneRelSec <= le) {
      activeSpeakers.add(lt.speaker);
    }

    if (speechRelSec >= lt.rel_start - 0.02) {
      if (lt.stage_slide) activeStageSlide = lt.stage_slide;
      if (lt.actor_overrides) {
        for (const [cid, ov] of Object.entries(lt.actor_overrides)) {
          if (!ov) continue;
          const prev = cumulativeOverrides[cid];
          const changed = ov.action !== undefined && ov.action !== prev?.action;
          cumulativeOverrides[cid] = {
            ...(prev || {}),
            ...ov,
            startFrame: changed ? lStartFrame : (prev?.startFrame ?? lStartFrame),
          };
        }
      }
      if (lt.photo_card) {
        activePhotoCard = lt.photo_card;
        activePhotoStartFrame = lStartFrame;
      }
    }

    if (lt.emphasis_pop && sceneRelSec >= ls && sceneRelSec <= le + 1.2) {
      activeEmphasis = lt.emphasis_pop;
      activeEmphasisStartFrame = lStartFrame;
    }

    if (lt.meme_intercut && sceneRelSec >= ls && sceneRelSec <= le + 1.4) {
      activeMemeIntercut = lt.meme_intercut;
      activeMemeStartFrame = lStartFrame;
    }
  }

  // Camera choreography on background
  const shot = scene.camera_shot || "wide_establishing";
  let bgScale = 1.03 + p * 0.04;
  let bgTx = 0;
  let bgTy = 0;
  if (shot === "slow_push_in") {
    bgScale = 1.02 + p * 0.095;
  } else if (shot === "pan_left") {
    bgScale = 1.09;
    bgTx = 36 - p * 72;
  } else if (shot === "pan_right") {
    bgScale = 1.09;
    bgTx = -36 + p * 72;
  } else if (shot === "closeup_center") {
    bgScale = 1.12 + p * 0.05;
  } else if (shot === "dramatic_shake") {
    bgScale = 1.07 + p * 0.04;
    bgTx = Math.sin(t * 36) * 7 * (1 - p * 0.5);
    bgTy = Math.cos(t * 40) * 5 * (1 - p * 0.5);
  } else {
    bgTx = (p - 0.5) * -28;
  }

  // Subtle VHS tracking horizontal jitter during tape rewind!
  let rewindJitterX = 0;
  if (scene.rewind_fx) {
    const rwDurFrames = Math.max(12, Math.round((scene.rewind_fx.duration_sec ?? 2.0) * fps));
    if (localFrame < rwDurFrames) {
      const rwU = localFrame / rwDurFrames;
      rewindJitterX = Math.sin(localFrame * 3.7) * 6 * (1 - rwU);
    }
  }

  // Smooth transition-in choreography (snappy 8-frame crossfade avoids lingering dark dip)
  const trans = scene.transition || "crossfade";
  const transOpacity = trans === "crossfade" && localFrame < 8 ? smoothstep(localFrame / 8) : 1;
  const flashOpacity = trans === "flash_white" && localFrame < 12 ? Math.pow(1 - localFrame / 12, 1.8) : 0;
  const wipeProgress =
    (trans === "wipe_gold" || trans === "wipe_crimson") && localFrame < 12 ? smoothstep(localFrame / 12) : 1;
  const punchScale =
    trans === "zoom_punch" && localFrame < 14
      ? 1 + (1 - spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 180 } })) * 0.08
      : 1;

  // Resolve actors (with smart adaptive 9:16 reflow so 1-10 characters NEVER crop or overlap subtitles!)
  const rawActors: ActorSpec[] = Array.isArray(scene.actors) ? scene.actors : [];
  const defaultFootPct = 0.835;
  const smoothWalkVel = Math.min(1, Math.pow(Math.max(0, (6 * p * (1 - p)) / 1.5), 0.55));

  const verticalSlots = useMemo(() => {
    const slots = new Map<number, { xPct?: number; footYPct: number; heightBase: number; isWalkRemap?: boolean }>();
    const n = rawActors.length;
    if (!isVertical || n === 0) return slots;

    if (n === 1) {
      const a0 = rawActors[0];
      slots.set(0, {
        xPct: a0.x_start_pct !== undefined && a0.x_end_pct !== undefined ? undefined : 0.5,
        footYPct: 0.775,
        heightBase: activePhotoCard ? 410 : 460,
        isWalkRemap: a0.x_start_pct !== undefined && a0.x_end_pct !== undefined,
      });
      return slots;
    }
    if (n === 2) {
      const sorted = rawActors.map((a, i) => ({ i, x: a.x_pct ?? 0.5 })).sort((u, v) => u.x - v.x);
      const xs = [0.3, 0.7];
      sorted.forEach((item, k) => {
        slots.set(item.i, { xPct: xs[k], footYPct: 0.775, heightBase: activePhotoCard ? 380 : 420 });
      });
      return slots;
    }
    if (n === 3) {
      const sorted = rawActors.map((a, i) => ({ i, x: a.x_pct ?? 0.5 })).sort((u, v) => u.x - v.x);
      const xs = [0.2, 0.5, 0.8];
      sorted.forEach((item, k) => {
        slots.set(item.i, { xPct: xs[k], footYPct: 0.775, heightBase: activePhotoCard ? 345 : 378 });
      });
      return slots;
    }

    // 4-10 actors: clean 2-row staggered photo formation!
    const hasScriptTwoRows = rawActors.some((a) => (a.foot_y_pct ?? defaultFootPct) <= 0.79);
    const backIdx: number[] = [];
    const frontIdx: number[] = [];
    if (hasScriptTwoRows) {
      rawActors.forEach((a, i) => {
        if ((a.foot_y_pct ?? defaultFootPct) <= 0.79) backIdx.push(i);
        else frontIdx.push(i);
      });
    } else {
      const split = Math.floor(n / 2);
      const sortedAll = rawActors.map((a, i) => ({ i, x: a.x_pct ?? 0.5 })).sort((u, v) => u.x - v.x);
      sortedAll.forEach((item, k) => {
        if (k < split) backIdx.push(item.i);
        else frontIdx.push(item.i);
      });
    }
    backIdx.sort((u, v) => (rawActors[u].x_pct ?? 0.5) - (rawActors[v].x_pct ?? 0.5));
    frontIdx.sort((u, v) => (rawActors[u].x_pct ?? 0.5) - (rawActors[v].x_pct ?? 0.5));

    const spread = (count: number, lo: number, hi: number): number[] => {
      if (count <= 1) return [0.5];
      return Array.from({ length: count }, (_, k) => lo + ((hi - lo) * k) / (count - 1));
    };

    let backXs = n <= 5 ? spread(backIdx.length, backIdx.length === 2 ? 0.3 : 0.18, backIdx.length === 2 ? 0.7 : 0.82) : spread(backIdx.length, 0.14, 0.86);
    let frontXs = n <= 5 ? spread(frontIdx.length, frontIdx.length === 2 ? 0.24 : 0.18, frontIdx.length === 2 ? 0.76 : 0.82) : spread(frontIdx.length, 0.13, 0.87);
    let backFoot = n === 8 ? 0.672 : n <= 5 ? 0.678 : 0.688;
    const baseH = n >= 9 ? 248 : n >= 7 ? 266 : n === 6 ? 284 : n === 4 ? 305 : 296;

    // Chessboard stagger for 5-actor & 7-actor group shots so ZERO faces/pills collide!
    if (n === 5) {
      if (backIdx.length === 3 && frontIdx.length === 2) {
        backXs = [0.18, 0.5, 0.82];
        frontXs = [0.34, 0.66];
        backFoot = 0.678;
      } else if (backIdx.length === 2 && frontIdx.length === 3) {
        backXs = [0.34, 0.66];
        frontXs = [0.18, 0.5, 0.82];
        backFoot = 0.678;
      }
    } else if (n === 7) {
      if (backIdx.length === 3 && frontIdx.length === 4) {
        backXs = [0.25, 0.5, 0.75];
        frontXs = [0.13, 0.377, 0.623, 0.87];
        backFoot = 0.668;
      } else if (backIdx.length === 4 && frontIdx.length === 3) {
        backXs = [0.14, 0.38, 0.62, 0.86];
        frontXs = [0.26, 0.5, 0.74];
        backFoot = 0.668;
      }
    }

    backIdx.forEach((origI, k) => slots.set(origI, { xPct: backXs[k], footYPct: backFoot, heightBase: baseH }));
    frontIdx.forEach((origI, k) => slots.set(origI, { xPct: frontXs[k], footYPct: 0.785, heightBase: baseH }));
    return slots;
  }, [rawActors, isVertical, Boolean(activePhotoCard)]);

  const placedActors = rawActors.map((a, idx) => {
    const charDef = (timeline.characters || {})[a.char_id] || {};
    const ov = cumulativeOverrides[a.char_id];
    const spriteSrc = ov?.sprite_src || charDef.sprite_src || "";
    const action = ov?.action || a.action || "idle";
    const facing = ov?.facing ?? a.facing ?? 1;
    const actionFrame = ov ? Math.max(0, localFrame - ov.startFrame) : localFrame;
    const isMoving = a.x_start_pct !== undefined && a.x_end_pct !== undefined;

    let xPct = a.x_pct ?? 0.5;
    if (isMoving) {
      xPct = a.x_start_pct! + (a.x_end_pct! - a.x_start_pct!) * smoothstep(p);
    }
    let footYPct = a.foot_y_pct ?? defaultFootPct;
    const charScale = Number(charDef.scale ?? 1.0);
    const actorScale = Number(a.scale ?? 1.0);
    const baseHeight = shot === "closeup_center" ? 485 : shot === "wide_establishing" ? 390 : 425;
    let heightPx = Math.round(baseHeight * charScale * actorScale);

    const vSlot = verticalSlots.get(idx);
    if (isVertical && vSlot) {
      if (vSlot.isWalkRemap) {
        xPct = 0.3 + 0.26 * smoothstep(p);
      } else if (vSlot.xPct !== undefined) {
        xPct = vSlot.xPct;
      }
      footYPct = vSlot.footYPct;
      const capActorScale = rawActors.length >= 4 ? 1.0 : Math.min(rawActors.length === 1 ? 1.05 : rawActors.length === 2 ? 1.02 : 1.0, actorScale);
      heightPx = Math.round(vSlot.heightBase * charScale * capActorScale);
    }

    const canonId = canonicalSpeakerId(a.char_id);
    const rms = frameLipsync[a.char_id] || frameLipsync[canonId] || 0;
    const isSpeaking = rms > 0.08 || activeSpeakers.has(a.char_id) || activeSpeakers.has(canonId);
    const mouthOpen = isSpeaking && rms <= 0.01 ? 0.35 + 0.3 * Math.abs(Math.sin(t * 14 + idx)) : rms;

    // Pick distinctive badge color per speaker
    const lineForColor = (scene.line_timings || []).find(
      (lt) => lt.speaker === a.char_id || lt.speaker === canonId,
    );
    const badgeColor = lineForColor?.subtitle_color || "#ffd166";

    return {
      key: `${a.char_id}-${idx}`,
      charId: a.char_id,
      charDef,
      spriteSrc,
      xPx: xPct * W,
      footYPx: footYPct * H,
      heightPx,
      facing,
      action,
      actionFrame,
      mouthOpen,
      isSpeaking,
      badgeColor,
      idx,
      walkVel: isMoving ? smoothWalkVel : 1,
    };
  });

  const anyActorSpeaking = placedActors.some((a) => a.isSpeaking);
  const isChapter = scene.environment === "chapter_card";

  // Hide top-left timeline pill if a Polaroid sits on the left side or on chapter cards (9:16 renders it in the top header!)
  const showTimelinePill =
    !isVertical && Boolean(scene.timeline_label) && !isChapter && activePhotoCard?.position !== "left";

  // Undistorted 9:16 virtual-stage camera parameters
  const envKey = scene.environment || "bo_stream_studio_rgb";
  const vEnv = VERTICAL_ENV_CFG[envKey] || VERTICAL_ENV_CFG.bo_stream_studio_rgb;
  const vbW = 1280;
  const vbH = 2276;
  const vbY = -520;
  const vbX = Math.max(0, Math.min(1920 - vbW, vEnv.focalX - vbW / 2));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e0c12", opacity: transOpacity, transform: `scale(${punchScale.toFixed(4)})` }}>
      {isChapter ? (
        <ChapterCardView scene={scene} localFrame={localFrame} fps={fps} W={W} H={H} />
      ) : (
        <>
          {/* Layer 1: Pixel-Exact Flat-Vector SVG Backdrop with camera motion & seamless 9:16 extension */}
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <svg
              width={W}
              height={H}
              viewBox={isVertical ? `${vbX} ${vbY} ${vbW} ${vbH}` : "0 0 1920 1080"}
              style={{
                display: "block",
                transform: `scale(${bgScale.toFixed(4)}) translate(${(bgTx * (isVertical ? 0.28 : 0.45) + rewindJitterX).toFixed(1)}px, ${(bgTy * 0.45).toFixed(1)}px)`,
                transformOrigin: "center center",
                filter: scene.flashback ? "sepia(0.24) contrast(1.03)" : undefined,
              }}
            >
              {isVertical && (
                <g>
                  {/* Seamless top sky / ceiling wall extension */}
                  <rect x={-260} y={vbY - 140} width={2440} height={-vbY + 180} fill={vEnv.topColor} />
                  {/* Seamless extended perspective floor below y=1116 */}
                  <rect x={-260} y={1114} width={2440} height={780} fill={vEnv.bottomColor} />
                  {/* Per-environment vertical wall / floor continuations */}
                  {envKey === "bo_pubg_erangel" && (
                    <polygon points="-60,1116 1980,1116 2280,1850 -360,1850" fill="#c79e6b" opacity={0.58} />
                  )}
                  {envKey === "bo_park_hyatt_wedding" && (
                    <polygon points="580,1116 1340,1116 1680,1850 240,1850" fill="#c99b3b" opacity={0.62} />
                  )}
                  {[1230, 1370, 1540].map((ly) => (
                    <line
                      key={`ext-fl-${ly}`}
                      x1={-260}
                      y1={ly}
                      x2={2180}
                      y2={ly}
                      stroke={vEnv.floorLineColor}
                      strokeWidth={3}
                      opacity={0.45}
                    />
                  ))}
                </g>
              )}
              <StreamerBackdropLayer
                scene={scene}
                W={1920}
                H={1080}
                camX={bgTx}
                stageSlide={activeStageSlide}
                photoPos={isVertical ? undefined : activePhotoCard?.position}
              />
            </svg>

            {/* Subtle bottom gradient scrim so subtitles stay razor-sharp without muddying the vector art */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: isVertical ? "24%" : "14%",
                background: isVertical
                  ? "linear-gradient(180deg, rgba(12,10,14,0) 0%, rgba(12,10,14,0.68) 100%)"
                  : "linear-gradient(180deg, rgba(16,12,10,0) 0%, rgba(16,12,10,0.48) 100%)",
                pointerEvents: "none",
              }}
            />
          </AbsoluteFill>

          {/* Layer 2: Ambient Documentary Particles */}
          {scene.particles && scene.particles !== "none" && (
            <ParticleLayer kind={scene.particles} W={W} H={H} localFrame={localFrame} fps={fps} />
          )}

          {/* Layer 3: Real Event Photo Polaroid Overlay */}
          {activePhotoCard && (
            <PhotoCardOverlay
              card={activePhotoCard}
              localFrame={localFrame}
              startFrame={activePhotoStartFrame}
              sceneDurationFrames={durFrames}
            />
          )}

          {/* Layer 4: Animated 2D Chibi Sprite Cast */}
          <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
            {placedActors
              .sort((a, b) => a.footYPx - b.footYPx)
              .map((a) =>
                a.spriteSrc ? (
                  <StreamerChibiRig
                    key={a.key}
                    charId={a.charId}
                    charDef={a.charDef}
                    xPx={a.xPx}
                    footYPx={a.footYPx}
                    heightPx={a.heightPx}
                    facing={a.facing}
                    action={a.action}
                    actionFrame={a.actionFrame}
                    mouthOpen={a.mouthOpen}
                    isSpeaking={a.isSpeaking}
                    speakerBadgeColor={a.badgeColor}
                    phase={a.idx * 1.4}
                    dimmed={anyActorSpeaking && !a.isSpeaking && placedActors.length >= 2}
                    walkVel={a.walkVel}
                  />
                ) : null,
              )}
          </AbsoluteFill>

          {/* Layer 5A: Branded 9:16 Top Shorts Header + Location/Timeline Pill */}
          {isVertical && (
            <div
              style={{
                position: "absolute",
                left: 48,
                right: 48,
                top: 44,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
                pointerEvents: "none",
                zIndex: 45,
              }}
            >
              {timeline.short_header && (
                <div
                  style={{
                    padding: "8px 26px",
                    borderRadius: 12,
                    background: "#ffd166",
                    border: "4px solid #1e1613",
                    color: "#1e1613",
                    fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                    fontWeight: 900,
                    fontSize: 26,
                    letterSpacing: 1.1,
                    boxShadow: "5px 5px 0px #1e1613",
                    textAlign: "center",
                  }}
                >
                  {timeline.short_header}
                </div>
              )}
              {timeline.short_episode && (
                <div
                  style={{
                    padding: "6px 22px",
                    borderRadius: 999,
                    background: "rgba(22, 18, 24, 0.90)",
                    border: "2.5px solid rgba(255, 209, 102, 0.72)",
                    color: "#fff8eb",
                    fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                    fontWeight: 800,
                    fontSize: 20,
                    letterSpacing: 0.7,
                    textAlign: "center",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.38)",
                  }}
                >
                  {timeline.short_episode}
                </div>
              )}
              {scene.timeline_label && (
                <div
                  style={{
                    padding: "6px 20px",
                    borderRadius: 10,
                    background: scene.flashback ? "#ffadad" : "#fff3c4",
                    border: "3.5px solid #1e1613",
                    color: "#1e1613",
                    fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                    fontWeight: 900,
                    fontSize: 20,
                    letterSpacing: 0.6,
                    boxShadow: "4px 4px 0px #1e1613",
                    textAlign: "center",
                  }}
                >
                  {scene.flashback && !scene.timeline_label?.startsWith("◀") ? `◀ ${scene.timeline_label}` : scene.timeline_label}
                </div>
              )}
            </div>
          )}

          {/* Layer 5B: 16:9 Top-Left Comic Documentary Location / Timeline Pill */}
          {showTimelinePill && (
            <div
              style={{
                position: "absolute",
                left: 38,
                top: 28,
                padding: "9px 22px",
                borderRadius: 12,
                background: scene.flashback ? "#ffadad" : "#ffd166",
                border: "4.5px solid #1e1613",
                color: "#1e1613",
                fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 22,
                letterSpacing: 0.7,
                boxShadow: "6px 6px 0px #1e1613",
                zIndex: 45,
                pointerEvents: "none",
              }}
            >
              {scene.flashback && !scene.timeline_label?.startsWith("◀") ? `◀ ${scene.timeline_label}` : scene.timeline_label}
            </div>
          )}

          {/* Layer 6: Milestone / Stat Emphasis Stamp (hidden while a meme intercut is active!) */}
          {activeEmphasis && !activeMemeIntercut && (
            <DocEmphasisPop
              popSpec={activeEmphasis}
              localFrame={localFrame}
              startFrame={activeEmphasisStartFrame}
              fps={fps}
              photoPos={activePhotoCard?.position}
              isVertical={isVertical}
              hasPhotoCard={Boolean(activePhotoCard)}
              hasLiveChat={Boolean(scene.live_chat)}
              liveChatPos={scene.live_chat?.position}
            />
          )}

          {/* Layer 6B: Animated Live Chat Easter Egg Overlay */}
          {scene.live_chat && (
            <LiveChatOverlay
              spec={scene.live_chat}
              localFrame={localFrame}
              isVertical={isVertical}
              hasPhotoCard={Boolean(activePhotoCard)}
              isGamingHouse={envKey === "bo_refund_hangout"}
              suppressed={isVertical && Boolean(activeMemeIntercut)}
            />
          )}

          {/* Layer 6C: 7-Second Comedy Roast / Meme Intercut Overlay */}
          {activeMemeIntercut && (
            <MemeIntercutOverlay
              spec={activeMemeIntercut}
              localFrame={localFrame}
              startFrame={activeMemeStartFrame}
              fps={fps}
              isVertical={isVertical}
              hasPhotoCard={Boolean(activePhotoCard)}
              photoPos={activePhotoCard?.position}
              hasLiveChat={Boolean(scene.live_chat)}
            />
          )}

          {/* Layer 6D: VHS / Cassette Rewind Hook Overlay */}
          {scene.rewind_fx && (
            <RewindOverlay
              spec={scene.rewind_fx}
              localFrame={localFrame}
              fps={fps}
              isVertical={isVertical}
            />
          )}
        </>
      )}

      {/* Layer 7: Synchronized Highlighted Vietnamese Subtitles */}
      <SubtitlesOverlay scene={scene} width={W} height={H} styleMode="urban_capcut" />

      {/* Diagonal Wipe Transition Overlay (oversized bounds so skewed edge never exposes corner!) */}
      {wipeProgress < 1 && (
        <div
          style={{
            position: "absolute",
            left: "-14%",
            right: "-14%",
            top: 0,
            bottom: 0,
            background: trans === "wipe_crimson" ? "#8b1114" : "#ffd166",
            borderLeft: trans === "wipe_crimson" ? "10px solid #ffd166" : "10px solid #1e1613",
            transform: `translateX(${(wipeProgress * 128).toFixed(1)}%) skewX(-10deg)`,
            pointerEvents: "none",
            zIndex: 90,
          }}
        />
      )}

      {/* Camera Flash Transition Overlay */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#fffdf8",
            opacity: flashOpacity,
            pointerEvents: "none",
            zIndex: 92,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const StreamerMovieComposition: React.FC<{ timeline: MovieTimeline }> = ({ timeline }) => {
  const lipsyncMap = useMemo(() => buildLipsyncLookup(timeline), [timeline]);
  const scenes = timeline.scenes || [];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e0c12" }}>
      {timeline.audioUrl && <Audio src={timeline.audioUrl} />}
      {scenes.map((sc, idx) => {
        const from = Math.max(0, Number(sc.frame_start || 1) - 1);
        const durationInFrames = Math.max(1, Number(sc.frame_end) - Number(sc.frame_start) + 1);
        return (
          <Sequence key={sc.id ?? idx} from={from} durationInFrames={durationInFrames}>
            <StreamerSceneView scene={sc} timeline={timeline} lipsyncMap={lipsyncMap} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
