import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneSpec } from "../types";
import {
  THEMED_ENV_SET,
  THEMED_INTERIOR_SET,
  getThemedLayoutSpec,
  getThemedRimColor,
  ThemedTitleSkyline,
  ThemedBackdropLayer,
} from "./ThemedBackdrops";

export interface SceneLayout {
  env: string;
  footY: number;
  behindDesk: boolean;
  windowRect: { x: number; y: number; w: number; h: number; shape?: "rect" | "circle" | "arch"; rx?: number } | null;
  doorRect?: { x: number; y: number; w: number; h: number; slideMode?: boolean } | null;
  isTitleCard: boolean;
}

export function normalizeEnv(env?: string): string {
  return env === "guard_post_door_porch" ? "window_peek_inside" : env || "misty_pine_pass";
}

export function isInteriorEnv(env: string): boolean {
  const e = normalizeEnv(env);
  if (THEMED_INTERIOR_SET.has(e)) return true;
  return [
    "window_peek_inside",
    "door_opening_entry",
    "guard_post_interior",
    "guard_post_desk",
    "guard_post_bedroom_door",
    "guard_post_clock_wall",
    "guard_post_floor_dry",
    "guard_post_storm_breach",
    "station_ticket_hall",
    "train_carriage_interior",
    "train_vestibule_door",
    "train_ghost_carriage",
    "interior_beam",
    "boarding_hallway",
    "night_bedroom",
  ].includes(e);
}

export function getSceneLayoutSpec(scene: SceneSpec, W: number, H: number, camX = 0): SceneLayout {
  const env = normalizeEnv(scene.environment);
  if (THEMED_ENV_SET.has(env)) return getThemedLayoutSpec(env, W, H, camX);
  if (env === "intro_title_card") {
    return { env, footY: H * 0.86, behindDesk: false, windowRect: null, isTitleCard: true };
  }
  if (env === "window_peek_inside") {
    return {
      env,
      footY: H * 0.855,
      behindDesk: false,
      windowRect: { x: W * 0.08 - camX * 0.35, y: H * 0.16, w: W * 0.32, h: H * 0.4 },
      isTitleCard: false,
    };
  }
  if (env === "train_carriage_interior") {
    return {
      env,
      footY: H * 0.855,
      behindDesk: false,
      windowRect: { x: W * 0.08 - camX * 0.32, y: H * 0.18, w: W * 0.36, h: H * 0.36 },
      isTitleCard: false,
    };
  }
  if (env === "guard_post_desk") {
    return { env, footY: H * 0.86, behindDesk: true, windowRect: null, isTitleCard: false };
  }
  if (env === "guard_post_floor_dry") {
    return { env, footY: H * 0.875, behindDesk: false, windowRect: null, isTitleCard: false };
  }
  if (env === "mountain_ravine_storm" || env === "railway_cliff_storm") {
    return { env, footY: H * 0.86, behindDesk: false, windowRect: null, isTitleCard: false };
  }
  return { env, footY: H * 0.855, behindDesk: false, windowRect: null, isTitleCard: false };
}

export function getSceneRimColor(scene: SceneSpec): string {
  if (scene.crimson_twist) return "rgba(255, 78, 78, 0.58)";
  const env = normalizeEnv(scene.environment);
  if (THEMED_ENV_SET.has(env)) return getThemedRimColor(env, Boolean(scene.crimson_twist));
  if (env === "exterior_porch_rain" || env === "rainy_station_platform") return "rgba(182, 214, 246, 0.48)";
  if (env === "train_ghost_carriage") return "rgba(155, 224, 200, 0.44)";
  if (isInteriorEnv(env)) return "rgba(255, 212, 138, 0.48)";
  if (env === "dawn_memorial_pass" || env === "dawn_coastal_station") return "rgba(255, 218, 175, 0.46)";
  return "rgba(155, 205, 245, 0.44)";
}

const PineTree: React.FC<{ x: number; baseY: number; h: number; swaySeed: number; t: number; color: string }> = ({
  x,
  baseY,
  h,
  swaySeed,
  t,
  color,
}) => {
  const sway = Math.sin(t * 1.1 + swaySeed) * 6;
  return (
    <g fill={color}>
      <rect x={x - 4} y={baseY - h * 0.25} width={8} height={h * 0.25} />
      {[0, 1, 2, 3].map((tier) => {
        const tyTop = baseY - h * (0.42 + tier * 0.17);
        const tyBot = baseY - h * (0.14 + tier * 0.18);
        const halfW = h * (0.22 - tier * 0.036);
        const ox = sway * (0.35 + tier * 0.2);
        return (
          <polygon
            key={tier}
            points={`${x + ox},${tyTop} ${x + halfW + ox * 0.5},${tyBot} ${x - halfW + ox * 0.5},${tyBot}`}
          />
        );
      })}
    </g>
  );
};

const RainPuddle: React.FC<{ cx: number; cy: number; rx: number; ry: number; t: number; warm?: boolean }> = ({
  cx,
  cy,
  rx,
  ry,
  t,
  warm = true,
}) => (
  <g>
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill={warm ? "rgba(128, 118, 86, 0.48)" : "rgba(48, 72, 94, 0.56)"}
      stroke="rgba(160, 200, 230, 0.28)"
      strokeWidth={2}
    />
    {[0, 1].map((k) => {
      const cyc = (t * 1.15 + k * 0.52 + cx * 0.01) % 1.0;
      const a = ((1 - cyc) * 0.48).toFixed(2);
      return (
        <ellipse
          key={k}
          cx={cx + (k === 0 ? -rx * 0.18 : rx * 0.22)}
          cy={cy}
          rx={rx * (0.18 + cyc * 0.55)}
          ry={ry * (0.18 + cyc * 0.55)}
          fill="none"
          stroke={`rgba(210, 235, 255, ${a})`}
          strokeWidth={1.6}
        />
      );
    })}
  </g>
);

const WoodWallAndFloor: React.FC<{ W: number; H: number; camX: number; crimson: boolean; wallBotPct?: number }> = ({
  W,
  H,
  camX,
  crimson,
  wallBotPct = 0.72,
}) => {
  const wallBot = H * wallBotPct;
  const plankYs: number[] = [];
  for (let y = 38; y < wallBot - 14; y += 64) plankYs.push(y);

  return (
    <g>
      <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#260b0f" : "#221a14"} />
      {plankYs.map((y) => (
        <line key={y} x1={-160} y1={y} x2={W + 160} y2={y} stroke="rgba(10, 8, 6, 0.52)" strokeWidth={3} />
      ))}
      <rect x={-160} y={wallBot - 14} width={W + 320} height={16} fill={crimson ? "#190609" : "#15100b"} stroke="#0b0806" strokeWidth={2.5} />
      <rect x={-160} y={wallBot + 2} width={W + 320} height={H - wallBot + 60} fill="url(#floorGrad)" />
      {[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line
          key={i}
          x1={W * 0.5 + i * W * 0.085 - camX * 0.35}
          y1={wallBot + 2}
          x2={W * 0.5 + i * W * 0.21 - camX * 0.65}
          y2={H + 40}
          stroke="rgba(10, 7, 4, 0.72)"
          strokeWidth={2.6}
        />
      ))}
    </g>
  );
};

export const SceneBackdropLayer: React.FC<{
  scene: SceneSpec;
  W: number;
  H: number;
  camX: number;
  p: number;
  sceneFrame: number;
  isVertical?: boolean;
  renderWindowActors?: () => React.ReactNode;
  renderDoorActors?: () => React.ReactNode;
}> = ({ scene, W, H, camX, p, sceneFrame, isVertical = false, renderWindowActors, renderDoorActors }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = normalizeEnv(scene.environment);
  const crimson = Boolean(scene.crimson_twist);
  const layout = getSceneLayoutSpec(scene, W, H, camX);
  const blurDof = scene.camera_shot === "closeup_center" ? "blur(2.2px)" : undefined;

  const titleSpring = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const renderWindowPines = (x: number, y: number, w: number, h: number, scrolling = false) => {
    const scroll = scrolling ? (t * 260) % 140 : 0;
    return (
      <svg x={x} y={y} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} style={{ overflow: "hidden" }}>
        <rect x={x} y={y} width={w} height={h} fill={crimson ? "#320c12" : "#0b1521"} />
        {(scrolling ? [-1, 0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5]).map((i) => (
          <PineTree
            key={i}
            x={scrolling ? x + i * 110 - scroll : x + w * (0.08 + i * 0.18) - camX * 0.08}
            baseY={y + h * 0.92}
            h={h * 0.72}
            swaySeed={i * 1.1}
            t={t}
            color="#0b1116"
          />
        ))}
        {!scrolling && (
          <>
            <rect x={x} y={y + h * 0.78} width={w} height={h * 0.22} fill="#191c22" />
            <RainPuddle cx={x + w * 0.5} cy={y + h * 0.9} rx={w * 0.34} ry={h * 0.06} t={t} warm />
          </>
        )}
      </svg>
    );
  };

  const renderTrainWindow = (x: number, y: number, w: number, h: number, scrolling = false) => {
    const scroll = scrolling ? (t * 360) % 190 : 0;
    return (
      <svg x={x} y={y} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} style={{ overflow: "hidden" }}>
        <rect x={x} y={y} width={w} height={h} fill={crimson ? "#320c12" : "#07101c"} />
        <rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} fill={crimson ? "#22080d" : "#0c1926"} />
        <polygon
          points={`${x},${y + h * 0.56} ${x + w * 0.25},${y + h * 0.34} ${x + w * 0.56},${y + h * 0.46} ${x + w * 0.84},${y + h * 0.3} ${x + w},${y + h * 0.42} ${x + w},${y + h * 0.64} ${x},${y + h * 0.64}`}
          fill="#0b131d"
        />
        {(scrolling ? [-1, 0, 1, 2, 3, 4] : [0, 1, 2]).map((i) => {
          const px = scrolling ? x + i * 190 - scroll : x + w * (0.18 + i * 0.34) - camX * 0.08;
          return (
            <g key={i}>
              <rect x={px} y={y + h * 0.14} width={6} height={h * 0.86} fill="#141c24" />
              <line x1={px - 12} y1={y + h * 0.22} x2={px + 18} y2={y + h * 0.22} stroke="#1a2430" strokeWidth={3} />
            </g>
          );
        })}
        <path
          d={`M ${x} ${y + h * 0.26} Q ${x + w * 0.5} ${y + h * 0.31 + (scrolling ? Math.sin(t * 9) * 3 : 0)} ${x + w} ${y + h * 0.26}`}
          fill="none"
          stroke="rgba(120, 155, 190, 0.22)"
          strokeWidth={1.6}
        />
      </svg>
    );
  };

  return (
    <g style={{ filter: blurDof }}>
      <defs>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={crimson ? "#321317" : "#3a2a1d"} />
          <stop offset="100%" stopColor={crimson ? "#18080a" : "#1f150e"} />
        </linearGradient>
        <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={crimson ? "#26090e" : "#08101a"} />
          <stop offset="100%" stopColor={crimson ? "#45111a" : "#243647"} />
        </linearGradient>
        <linearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#182b42" />
          <stop offset="60%" stopColor="#46637a" />
          <stop offset="100%" stopColor="#d49664" />
        </linearGradient>
        {layout.windowRect && (
          <clipPath id={`winClip-${scene.id}`}>
            {layout.windowRect.shape === "circle" ? (
              <circle
                cx={layout.windowRect.x + layout.windowRect.w * 0.5}
                cy={layout.windowRect.y + layout.windowRect.h * 0.5}
                r={Math.min(layout.windowRect.w, layout.windowRect.h) * 0.5}
              />
            ) : layout.windowRect.shape === "arch" ? (
              <path
                d={`M ${layout.windowRect.x} ${layout.windowRect.y + layout.windowRect.h} L ${layout.windowRect.x} ${layout.windowRect.y + layout.windowRect.w * 0.34} A ${layout.windowRect.w * 0.5} ${layout.windowRect.w * 0.34} 0 0 1 ${layout.windowRect.x + layout.windowRect.w} ${layout.windowRect.y + layout.windowRect.w * 0.34} L ${layout.windowRect.x + layout.windowRect.w} ${layout.windowRect.y + layout.windowRect.h} Z`}
              />
            ) : (
              <rect
                x={layout.windowRect.x}
                y={layout.windowRect.y}
                width={layout.windowRect.w}
                height={layout.windowRect.h}
                rx={layout.windowRect.rx ?? (env === "train_carriage_interior" ? 14 : 0)}
              />
            )}
          </clipPath>
        )}
      </defs>

      {env === "intro_title_card" && (
        <g>
          <rect x={-140} y={-40} width={W + 280} height={H + 80} fill="url(#skyNight)" />
          <circle cx={W * 0.78 - camX * 0.1} cy={H * 0.2} r={140} fill="rgba(210, 232, 250, 0.18)" />
          {scene.title_theme === "railway" ? (
            <g>
              <rect x={-140} y={H * 0.74} width={W + 280} height={H * 0.34} fill="#0a1622" />
              <polygon
                points={`-40,${H * 0.74} ${W * 0.18},${H * 0.54} ${W * 0.34},${H * 0.66} ${W * 0.74},${H * 0.66} ${W * 0.88},${H * 0.52} ${W + 40},${H * 0.66} ${W + 40},${H * 0.74} -40,${H * 0.74}`}
                fill="#0d1721"
              />
              {/* Steel truss viaduct bridge & night passenger train (positioned clearly below title card text) */}
              <rect x={-40} y={H * 0.725} width={W + 80} height={14} fill="#161f29" />
              {[0.12, 0.32, 0.52, 0.72, 0.9].map((xr, idx) => (
                <rect key={idx} x={W * xr - 14} y={H * 0.735} width={28} height={H * 0.3} fill="#101821" />
              ))}
              <line x1={-40} y1={H * 0.695} x2={W + 40} y2={H * 0.695} stroke="#1d2834" strokeWidth={4} />
              {Array.from({ length: 16 }).map((_, idx) => {
                const bx = W * (idx / 15);
                return (
                  <g key={idx} stroke="#18222e" strokeWidth={2.4}>
                    <line x1={bx} y1={H * 0.695} x2={bx} y2={H * 0.73} />
                    <line x1={bx} y1={H * 0.695} x2={bx + W / 15} y2={H * 0.73} />
                  </g>
                );
              })}
              {/* Headlight beam piercing right fog */}
              <polygon
                points={`${W * 0.715},${H * 0.682} ${W + 60},${H * 0.58} ${W + 60},${H * 0.77} ${W * 0.715},${H * 0.704}`}
                fill="rgba(255, 224, 148, 0.17)"
              />
              {/* 3 lit passenger coaches + locomotive silhouette */}
              {[0.14, 0.31, 0.48].map((cxr, cIdx) => (
                <g key={cIdx}>
                  <rect x={W * cxr} y={H * 0.668} width={W * 0.155} height={H * 0.056} rx={4} fill="#141d26" stroke="#090e14" strokeWidth={2.5} />
                  {[0, 1, 2, 3, 4].map((wIdx) => (
                    <rect
                      key={wIdx}
                      x={W * cxr + 18 + wIdx * (W * 0.026)}
                      y={H * 0.682}
                      width={W * 0.018}
                      height={H * 0.022}
                      rx={2}
                      fill={cIdx === 2 && wIdx === 4 ? "#59b59a" : "#e8b458"}
                    />
                  ))}
                </g>
              ))}
              {/* Locomotive */}
              <path
                d={`M ${W * 0.65} ${H * 0.724} L ${W * 0.65} ${H * 0.664} L ${W * 0.706} ${H * 0.664} L ${W * 0.722} ${H * 0.692} L ${W * 0.722} ${H * 0.724} Z`}
                fill="#18222c"
                stroke="#090e14"
                strokeWidth={2.5}
              />
              <circle cx={W * 0.716} cy={H * 0.692} r={7} fill="#ffe49e" />
            </g>
          ) : scene.title_theme && scene.title_theme !== "watchtower" ? (
            <ThemedTitleSkyline titleTheme={scene.title_theme} W={W} H={H} />
          ) : (
            <g>
              <polygon
                points={`0,${H * 0.66} ${W * 0.22},${H * 0.44} ${W * 0.48},${H * 0.56} ${W * 0.74},${H * 0.4} ${W},${H * 0.54} ${W},${H} 0,${H}`}
                fill="#0e1720"
              />
              {Array.from({ length: 14 }).map((_, i) => (
                <PineTree key={i} x={W * (-0.02 + i * 0.085) - camX * 0.24} baseY={H * 0.69} h={H * (0.24 + (i % 3) * 0.05)} swaySeed={i} t={t} color="#090f13" />
              ))}
              <rect x={W * 0.12} y={H * 0.64} width={W * 0.06} height={42} fill="#181410" />
              <rect x={W * 0.138} y={H * 0.65} width={W * 0.022} height={16} fill="#f2b857" />
            </g>
          )}
          <g opacity={titleSpring} transform={`translate(0, ${(1 - titleSpring) * 18})`}>
            <text
              x={W * 0.5}
              y={H * 0.31}
              textAnchor="middle"
              fill="#e8bc72"
              fontSize={Math.round(((isVertical ? 18 : 28) * W) / 1920)}
              fontWeight={700}
              fontFamily='"Segoe UI", "Noto Sans", sans-serif'
            >
              {scene.title_eyebrow || "CHUYỆN KINH DỊ ĐÊM KHUYA  ·  KM 47"}
            </text>
            <text
              x={W * 0.5}
              y={H * 0.43}
              textAnchor="middle"
              fill="#f4f1e6"
              fontSize={Math.round(((isVertical ? 48 : 86) * W) / 1920)}
              fontWeight={900}
              fontFamily='"Segoe UI", "Noto Sans", sans-serif'
            >
              {scene.title_main || "TRẠM GÁC ĐÈO SƯƠNG"}
            </text>
            <line x1={W * 0.5 - ((isVertical ? 160 : 220) * W * titleSpring) / 1920} y1={H * 0.51} x2={W * 0.5 + ((isVertical ? 160 : 220) * W * titleSpring) / 1920} y2={H * 0.51} stroke="#d95d46" strokeWidth={3} />
            <text
              x={W * 0.5}
              y={H * 0.59}
              textAnchor="middle"
              fill="#e68562"
              fontSize={Math.round(((isVertical ? 20 : 38) * W) / 1920)}
              fontWeight={700}
              fontFamily='"Segoe UI", "Noto Sans", sans-serif'
            >
              {scene.title_sub || "CA TRỰC ĐÊM THỨ BẢY"}
            </text>
          </g>
        </g>
      )}

      {env === "misty_pine_pass" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.65} fill="url(#skyNight)" />
          <circle cx={W * 0.72 - camX * 0.12} cy={H * 0.2} r={96} fill="rgba(210, 232, 250, 0.24)" />
          {Array.from({ length: 11 }).map((_, i) => (
            <PineTree key={i} x={W * (-0.04 + i * 0.11) - camX * 0.32} baseY={H * 0.57} h={H * (0.28 + (i % 3) * 0.06)} swaySeed={i} t={t} color="#10191d" />
          ))}
          <rect x={-160} y={H * 0.56} width={W + 320} height={H * 0.5} fill="#12191c" />
          <path
            d={`M ${W * 0.46 - camX * 0.4} ${H * 0.56} L ${W * 0.54 - camX * 0.4} ${H * 0.56} Q ${W * 0.62} ${H * 0.78} ${W * 0.78 - camX * 0.75} ${H} L ${W * 0.22 - camX * 0.75} ${H} Q ${W * 0.38} ${H * 0.78} ${W * 0.46 - camX * 0.4} ${H * 0.56} Z`}
            fill="#222930"
          />
          <line x1={W * 0.5 - camX * 0.4} y1={H * 0.57} x2={W * 0.5 - camX * 0.75} y2={H} stroke="rgba(220,226,232,0.4)" strokeWidth={4} strokeDasharray="22 20" />
          {scene.weather === "rain" && <RainPuddle cx={W * 0.48 - camX * 0.6} cy={H * 0.85} rx={86} ry={18} t={t} warm={false} />}
          <rect x={W * 0.08 - camX * 0.58} y={H * 0.52} width={W * 0.22} height={H * 0.26} fill="#261d17" stroke="#0e1014" strokeWidth={3.2} />
          <rect x={W * 0.115 - camX * 0.58} y={H * 0.577} width={W * 0.084} height={H * 0.094} fill="#f2b857" stroke="#0e1014" strokeWidth={2.5} />
          <rect x={W * 0.22 - camX * 0.58} y={H * 0.593} width={W * 0.052} height={H * 0.187} fill="#3a281a" stroke="#0e1014" strokeWidth={2.5} />
        </g>
      )}

      {env === "exterior_porch_rain" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill="url(#skyNight)" />
          {Array.from({ length: 6 }).map((_, i) => (
            <PineTree key={i} x={W * (-0.02 + i * 0.11) - camX * 0.25} baseY={H * 0.62} h={H * 0.32} swaySeed={i} t={t} color="#0c1418" />
          ))}
          <rect x={-160} y={H * 0.66} width={W * 0.65 + 160} height={H * 0.08} fill="#11171c" />
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.32} fill="#261d17" />
          {[-4, -2, 0, 2, 4].map((i) => (
            <line key={i} x1={W * 0.5 + i * W * 0.11} y1={H * 0.72} x2={W * 0.5 + i * W * 0.22} y2={H} stroke="rgba(8,8,10,0.65)" strokeWidth={2.5} />
          ))}
          <rect x={W * 0.48 - camX * 0.42} y={H * 0.08} width={W * 0.62} height={H * 0.64} fill={crimson ? "#2e1114" : "#2b1f16"} stroke="#0e0c0a" strokeWidth={4} />
          <rect x={W * 0.62 - camX * 0.45} y={H * 0.16} width={W * 0.22} height={H * 0.56} fill="#3f2b1c" stroke="#0e0c0a" strokeWidth={4} />
          <rect x={W * 0.52 - camX * 0.42} y={H * 0.22} width={W * 0.09} height={H * 0.16} fill={crimson ? "#b03232" : "#d99d4a"} stroke="#0e0c0a" strokeWidth={3} />
          <circle cx={W * 0.62 - camX * 0.45 + 24} cy={H * 0.46} r={7} fill="#c9a455" stroke="#0e0c0a" strokeWidth={2} />
          <RainPuddle cx={W * 0.45 - camX * 0.5} cy={H * 0.855} rx={125} ry={24} t={t} warm />
          <RainPuddle cx={W * 0.25 - camX * 0.5} cy={H * 0.825} rx={84} ry={16} t={t + 0.4} warm={false} />
        </g>
      )}

      {env === "window_peek_inside" && layout.windowRect && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.72} />
          <g clipPath={`url(#winClip-${scene.id})`}>
            {renderWindowPines(layout.windowRect.x, layout.windowRect.y, layout.windowRect.w, layout.windowRect.h, false)}
            {renderWindowActors && renderWindowActors()}
            <rect x={layout.windowRect.x} y={layout.windowRect.y} width={layout.windowRect.w} height={layout.windowRect.h} fill="rgba(18, 28, 40, 0.18)" />
          </g>
          <rect x={layout.windowRect.x} y={layout.windowRect.y} width={layout.windowRect.w} height={layout.windowRect.h} fill="none" stroke="#14100d" strokeWidth={9} />
          <line x1={layout.windowRect.x + layout.windowRect.w * 0.5} y1={layout.windowRect.y} x2={layout.windowRect.x + layout.windowRect.w * 0.5} y2={layout.windowRect.y + layout.windowRect.h} stroke="#14100d" strokeWidth={4} />
          <line x1={layout.windowRect.x} y1={layout.windowRect.y + layout.windowRect.h * 0.5} x2={layout.windowRect.x + layout.windowRect.w} y2={layout.windowRect.y + layout.windowRect.h * 0.5} stroke="#14100d" strokeWidth={4} />
          <rect x={W * 0.68 - camX * 0.42} y={H * 0.14} width={W * 0.24} height={H * 0.58} fill="#3c2a1c" stroke="#110d0a" strokeWidth={4} />
          <rect x={W * 0.68 - camX * 0.42 - 14} y={H * 0.44} width={72} height={16} fill="#525861" stroke="#110d0a" strokeWidth={2.5} />
        </g>
      )}

      {env === "door_opening_entry" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.72} />
          {(() => {
            const dx = W * 0.58 - camX * 0.42;
            const dy = H * 0.14;
            const dw = W * 0.24;
            const dh = H * 0.58;
            const openAmt = scene.door_open === "open" ? 1 : scene.door_open === "opening" ? Math.min(1, p * 2.2) : 0;
            const leafW = Math.max(24, dw * (1 - openAmt * 0.82));
            return (
              <g>
                {renderWindowPines(dx, dy, dw, dh, false)}
                {openAmt > 0.05 && (
                  <polygon
                    points={`${dx},${H * 0.72} ${dx + dw * Math.max(0.25, openAmt)},${H * 0.72} ${dx + dw + W * 0.08},${H} ${dx - W * 0.18 * openAmt},${H}`}
                    fill={`rgba(148, 198, 238, ${(0.28 * openAmt).toFixed(2)})`}
                  />
                )}
                <rect x={dx + dw - leafW} y={dy} width={leafW} height={dh} fill="#3f2b1c" stroke="#100c08" strokeWidth={4} />
                <rect x={dx} y={dy} width={dw} height={dh} fill="none" stroke="#0e0a08" strokeWidth={8} />
              </g>
            );
          })()}
        </g>
      )}

      {env === "guard_post_interior" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.72} />
          {renderWindowPines(W * 0.18 - camX * 0.35, H * 0.12, W * 0.58, H * 0.4, false)}
          <rect x={W * 0.18 - camX * 0.35} y={H * 0.12} width={W * 0.58} height={H * 0.4} fill="none" stroke="#14100d" strokeWidth={10} />
          <circle cx={W * 0.88 - camX * 0.4} cy={H * 0.24} r={38} fill="#d9d4c6" stroke="#161210" strokeWidth={5} />
          <line x1={W * 0.88 - camX * 0.4} y1={H * 0.24} x2={W * 0.88 - camX * 0.4} y2={H * 0.24 - 22} stroke="#161210" strokeWidth={3} />
        </g>
      )}

      {env === "guard_post_desk" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.72} />
          {renderWindowPines(W * 0.08 - camX * 0.34, H * 0.14, W * 0.18, H * 0.28, false)}
          <rect x={W * 0.08 - camX * 0.34} y={H * 0.14} width={W * 0.18} height={H * 0.28} fill="none" stroke="#14100d" strokeWidth={7} />
          <rect x={W * 0.68 - camX * 0.38} y={H * 0.14} width={W * 0.22} height={H * 0.24} fill="#7b5e3f" stroke="#14100d" strokeWidth={5} />
          <rect x={W * 0.68 - camX * 0.38 + 18} y={H * 0.165} width={W * 0.08} height={H * 0.14} fill="#d5ccb8" />
          <rect x={W * 0.68 - camX * 0.38 + W * 0.11} y={H * 0.18} width={W * 0.07} height={H * 0.1} fill="#c93636" />
        </g>
      )}

      {env === "guard_post_bedroom_door" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.72} />
          <rect x={W * 0.12 - camX * 0.38} y={H * 0.14} width={W * 0.22} height={H * 0.58} fill="#0e0c0a" stroke="#100c08" strokeWidth={7} />
          <rect x={W * 0.12 - camX * 0.38 + W * 0.22 - 54} y={H * 0.14} width={54} height={H * 0.58} fill="#3a2719" stroke="#100c08" strokeWidth={4} />
          <rect x={W * 0.72 - camX * 0.35} y={H * 0.2} width={82} height={108} fill="#d8d0be" stroke="#12100e" strokeWidth={3} />
          <rect x={W * 0.72 - camX * 0.35} y={H * 0.2} width={82} height={26} fill="#b83028" />
          <rect x={W * 0.72 - camX * 0.35 - 20} y={H * 0.44} width={140} height={14} fill="#2a1e15" stroke="#12100e" strokeWidth={2.5} />
          <rect x={W * 0.72 - camX * 0.35 + 10} y={H * 0.44 - 32} width={22} height={32} fill="#384836" stroke="#12100e" strokeWidth={2.5} />
        </g>
      )}

      {env === "guard_post_clock_wall" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.72} />
          <rect x={W * 0.1 - camX * 0.35} y={H * 0.16} width={W * 0.24} height={H * 0.3} fill="#c8beaa" stroke="#161210" strokeWidth={6} />
          <circle cx={W * 0.21 - camX * 0.35} cy={H * 0.29} r={6} fill="#c92a2a" />
          <rect x={W * 0.1 - camX * 0.35 + 12} y={H * 0.52} width={W * 0.24 - 24} height={H * 0.21} fill="#2c1e14" stroke="#100c08" strokeWidth={3.5} />
          {(() => {
            const cx = W * 0.74 - camX * 0.4;
            const cy = H * 0.28;
            return (
              <g>
                <rect x={cx - 46} y={cy + 40} width={92} height={190} fill="#3a2718" stroke="#120e0b" strokeWidth={5} />
                <rect x={cx - 28} y={cy + 68} width={56} height={138} fill="#17110c" />
                <g transform={`translate(${cx}, ${cy + 68}) rotate(${Math.sin(t * 3.1) * 12})`}>
                  <line x1={0} y1={0} x2={0} y2={108} stroke="#c8a45a" strokeWidth={4} />
                  <circle cx={0} cy={114} r={16} fill="#d9b462" />
                </g>
                {scene.clock_revealed && (
                  <g>
                    <rect x={cx - 72} y={cy + 78} width={144} height={72} fill="#2a1911" stroke="#e06c48" strokeWidth={2.6} />
                    <text x={cx} y={cy + 106} textAnchor="middle" fill="#f2c278" fontSize={14} fontWeight={700} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
                      17/12 · 29B-054.28
                    </text>
                    <text x={cx} y={cy + 132} textAnchor="middle" fill="#ff7868" fontSize={14} fontWeight={700} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
                      KÍP TRỰC: NĂM
                    </text>
                  </g>
                )}
                <circle cx={cx} cy={cy} r={74} fill="#e3ddd0" stroke="#4d3522" strokeWidth={7} />
                <line x1={cx} y1={cy} x2={cx} y2={cy - 48} stroke="#161412" strokeWidth={5} />
                <line x1={cx} y1={cy} x2={cx - (scene.clock_revealed ? 4 : 12)} y2={cy - 52} stroke="#161412" strokeWidth={4} />
              </g>
            );
          })()}
        </g>
      )}

      {env === "guard_post_floor_dry" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson={crimson} wallBotPct={0.62} />
          <rect x={W * 0.44 - camX * 0.35} y={H * 0.14} width={W * 0.16} height={H * 0.48} fill="#2e2016" stroke="#100c08" strokeWidth={4} />
          {renderWindowPines(W * 0.72 - camX * 0.35, H * 0.16, W * 0.14, H * 0.22, false)}
          <rect x={W * 0.72 - camX * 0.35} y={H * 0.16} width={W * 0.14} height={H * 0.22} fill="none" stroke="#100c08" strokeWidth={5} />
          <rect x={W * 0.1 - camX * 0.45 + 32} y={0} width={24} height={H * 0.48} fill="#22262c" />
          <rect x={W * 0.1 - camX * 0.45} y={H * 0.48} width={88} height={H * 0.24} fill="#22262c" stroke="#0e1014" strokeWidth={3.5} />
          <rect x={W * 0.1 - camX * 0.45 + 22} y={H * 0.48 + 52} width={44} height={34} fill="#ff9933" />
        </g>
      )}

      {env === "guard_post_storm_breach" && (
        <g>
          <WoodWallAndFloor W={W} H={H} camX={camX} crimson wallBotPct={0.72} />
          {renderWindowPines(W * 0.2 - camX * 0.35, H * 0.12, W * 0.6, H * 0.42, false)}
          <rect x={W * 0.2 - camX * 0.35} y={H * 0.12} width={W * 0.6} height={H * 0.42} fill="none" stroke="#160a0c" strokeWidth={10} />
          {Array.from({ length: 8 }).map((_, i) => {
            const prog = (t * 0.65 + i * 0.14) % 1.0;
            const sx = W * 0.2 + prog * (W * 0.85) - W * 0.1;
            const sy = H * 0.25 + Math.sin(t * 4.5 + i * 1.6) * H * 0.16 + prog * H * 0.12;
            return (
              <rect
                key={i}
                x={-16}
                y={-11}
                width={32}
                height={22}
                transform={`translate(${sx}, ${sy}) rotate(${((t * 180 + i * 45) % 360).toFixed(1)})`}
                fill="rgba(220, 212, 194, 0.82)"
                stroke="#161210"
                strokeWidth={2}
              />
            );
          })}
        </g>
      )}

      {env === "mountain_ravine_storm" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.68} fill="url(#skyNight)" />
          <polygon
            points={`-160,${H * 0.56} ${W * 0.28 - camX * 0.2},${H * 0.34} ${W * 0.56 - camX * 0.2},${H * 0.58} ${W * 0.85 - camX * 0.2},${H * 0.3} ${W + 160},${H * 0.44} ${W + 160},${H + 60} -160,${H + 60}`}
            fill="#101922"
          />
          <circle cx={W * 0.68 - camX * 0.35} cy={H * 0.72} r={34} fill="rgba(255, 226, 150, 0.26)" />
          <path d={`M 0 ${H * 0.64} Q ${W * 0.44} ${H * 0.68} ${W * 0.62 - camX * 0.5} ${H} L 0 ${H} Z`} fill="#1b2128" />
          <path d={`M 0 ${H * 0.62} Q ${W * 0.32} ${H * 0.66} ${W * 0.44 - camX * 0.5} ${H * 0.8}`} fill="none" stroke="#b9c0c9" strokeWidth={8} />
        </g>
      )}

      {env === "dawn_memorial_pass" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill="url(#skyDawn)" />
          {Array.from({ length: 10 }).map((_, i) => (
            <PineTree key={i} x={W * (-0.02 + i * 0.12) - camX * 0.3} baseY={H * 0.57} h={H * (0.28 + (i % 3) * 0.05)} swaySeed={i} t={t} color="#142022" />
          ))}
          <rect x={-160} y={H * 0.56} width={W + 320} height={H * 0.5} fill="#1b251f" />
          <polygon
            points={`${W * 0.46 - camX * 0.4},${H * 0.56} ${W * 0.54 - camX * 0.4},${H * 0.56} ${W * 0.78 - camX * 0.75},${H} ${W * 0.22 - camX * 0.75},${H}`}
            fill="#2b3238"
          />
          <rect x={W * 0.2 - camX * 0.55 - 40} y={H * 0.74} width={80} height={18} fill="#3d4248" stroke="#14181e" strokeWidth={3} />
          <rect x={W * 0.2 - camX * 0.55 - 28} y={H * 0.67} width={56} height={76} rx={10} fill="#626a73" stroke="#14181e" strokeWidth={3} />
          <line x1={W * 0.78 - camX * 0.55} y1={H * 0.78} x2={W * 0.78 - camX * 0.55} y2={H * 0.44} stroke="#2c333d" strokeWidth={7} />
          <circle cx={W * 0.78 - camX * 0.55} cy={H * 0.44} r={8} fill="#ffb84d" />
        </g>
      )}

      {env === "station_ticket_hall" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill={crimson ? "#220c10" : "#1a2128"} />
          <rect x={-160} y={H * 0.55} width={W + 320} height={H * 0.18} fill={crimson ? "#18080b" : "#12181f"} />
          <rect x={-160} y={H * 0.55} width={W + 320} height={10} fill="#0e1318" />
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill="#212830" />
          {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => (
            <line
              key={i}
              x1={W * 0.5 + i * W * 0.09 - camX * 0.35}
              y1={H * 0.72}
              x2={W * 0.5 + i * W * 0.2 - camX * 0.65}
              y2={H + 40}
              stroke="rgba(10, 14, 18, 0.55)"
              strokeWidth={2.2}
            />
          ))}
          <line x1={-160} y1={H * 0.8} x2={W + 160} y2={H * 0.8} stroke="rgba(10, 14, 18, 0.42)" strokeWidth={2} />
          <line x1={-160} y1={H * 0.9} x2={W + 160} y2={H * 0.9} stroke="rgba(10, 14, 18, 0.42)" strokeWidth={2} />
          {/* Ticket booth */}
          <rect x={W * 0.08 - camX * 0.35} y={H * 0.22} width={W * 0.25} height={H * 0.5} fill="#141a21" stroke="#0b0e12" strokeWidth={5} />
          <rect x={W * 0.105 - camX * 0.35} y={H * 0.27} width={W * 0.2} height={H * 0.21} fill="#dca84e" stroke="#0e1216" strokeWidth={4} />
          {[0.145, 0.185, 0.225, 0.265].map((bxr, k) => (
            <line key={k} x1={W * bxr - camX * 0.35} y1={H * 0.27} x2={W * bxr - camX * 0.35} y2={H * 0.48} stroke="#232830" strokeWidth={3.5} />
          ))}
          <rect x={W * 0.095 - camX * 0.35} y={H * 0.48} width={W * 0.22} height={18} fill="#2e353d" stroke="#0b0e12" strokeWidth={3} />
          <rect x={W * 0.14 - camX * 0.35} y={H * 0.16} width={W * 0.13} height={34} fill="#8a2c24" stroke="#0e1014" strokeWidth={3} />
          <text x={W * 0.205 - camX * 0.35} y={H * 0.16 + 23} textAnchor="middle" fill="#f2e6cf" fontSize={16} fontWeight={800} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            PHÒNG VÉ
          </text>
          {/* Timetable board + wall clock */}
          <rect x={W * 0.39 - camX * 0.35} y={H * 0.23} width={W * 0.24} height={H * 0.24} fill="#10151b" stroke="#2c353f" strokeWidth={5} />
          <text x={W * 0.51 - camX * 0.35} y={H * 0.29} textAnchor="middle" fill="#f0c164" fontSize={17} fontWeight={800} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            TÀU SỐ 7 · 23:50
          </text>
          <text x={W * 0.51 - camX * 0.35} y={H * 0.35} textAnchor="middle" fill="#77d6ab" fontSize={14} fontWeight={700} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            GA ĐÈO CẢ → SÂN GA 1
          </text>
          <text x={W * 0.51 - camX * 0.35} y={H * 0.41} textAnchor="middle" fill="#d97564" fontSize={13} fontWeight={700} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            TOA 08: NIÊM PHONG
          </text>
          <circle cx={W * 0.51 - camX * 0.35} cy={H * 0.13} r={34} fill="#dfd7c8" stroke="#181e24" strokeWidth={5} />
          <line x1={W * 0.51 - camX * 0.35} y1={H * 0.13} x2={W * 0.51 - camX * 0.35} y2={H * 0.13 - 20} stroke="#14181e" strokeWidth={3.5} />
          <line x1={W * 0.51 - camX * 0.35} y1={H * 0.13} x2={W * 0.51 - camX * 0.35 + 14} y2={H * 0.13 - 6} stroke="#14181e" strokeWidth={3} />
          {/* Station bench grounded at y=0.72 */}
          <rect x={W * 0.41 - camX * 0.4} y={H * 0.59} width={W * 0.2} height={H * 0.08} rx={4} fill="#362c24" stroke="#0f1216" strokeWidth={3.5} />
          <rect x={W * 0.43 - camX * 0.4} y={H * 0.67} width={14} height={H * 0.055} fill="#181c22" />
          <rect x={W * 0.575 - camX * 0.4} y={H * 0.67} width={14} height={H * 0.055} fill="#181c22" />
          {/* Glass exit doors to rainy platform */}
          <rect x={W * 0.72 - camX * 0.38} y={H * 0.16} width={W * 0.17} height={H * 0.56} fill="#0c1520" stroke="#101418" strokeWidth={6} />
          <line x1={W * 0.805 - camX * 0.38} y1={H * 0.16} x2={W * 0.805 - camX * 0.38} y2={H * 0.72} stroke="#101418" strokeWidth={5} />
          <rect x={W * 0.735 - camX * 0.38} y={H * 0.21} width={W * 0.058} height={H * 0.28} fill="rgba(110, 155, 195, 0.18)" />
          <rect x={W * 0.818 - camX * 0.38} y={H * 0.21} width={W * 0.058} height={H * 0.28} fill="rgba(110, 155, 195, 0.18)" />
        </g>
      )}

      {env === "rainy_station_platform" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.74} fill="url(#skyNight)" />
          {/* Distant coastal headland (zero pine woods) */}
          <polygon
            points={`-160,${H * 0.56} ${W * 0.22},${H * 0.46} ${W * 0.54},${H * 0.58} ${W + 160},${H * 0.5} ${W + 160},${H * 0.74} -160,${H * 0.74}`}
            fill="#0d151e"
          />
          {/* Ga Đèo Cả concrete station facade on the left */}
          <rect x={-120 - camX * 0.35} y={H * 0.14} width={W * 0.52} height={H * 0.58} fill="#1b222a" stroke="#0b0e12" strokeWidth={5} />
          {[0, 1].map((i) => (
            <rect key={i} x={W * (0.04 + i * 0.15) - camX * 0.35} y={H * 0.27} width={W * 0.1} height={H * 0.17} fill="#dca950" stroke="#0b0e12" strokeWidth={4} />
          ))}
          <rect x={W * 0.31 - camX * 0.35} y={H * 0.24} width={W * 0.08} height={H * 0.48} fill="#121820" stroke="#0b0e12" strokeWidth={4} />
          {/* Steel station canopy + iron support columns */}
          <rect x={-160} y={0} width={W + 320} height={H * 0.14} fill="#192028" stroke="#0a0d12" strokeWidth={4} />
          {[0.14, 0.44].map((cxr, idx) => (
            <rect key={idx} x={W * cxr - camX * 0.38} y={H * 0.14} width={16} height={H * 0.58} fill="#141920" stroke="#090c10" strokeWidth={3} />
          ))}
          <rect x={W * 0.24 - camX * 0.35 - 150} y={H * 0.155} width={300} height={44} fill="#d9a94e" stroke="#121418" strokeWidth={4} />
          <text x={W * 0.24 - camX * 0.35} y={H * 0.155 + 29} textAnchor="middle" fill="#161412" fontSize={18} fontWeight={800} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            GA ĐÈO CẢ · SÂN GA 1
          </text>
          {/* Teal & gold steel train coach docked on the right */}
          <rect x={W * 0.5 - camX * 0.4} y={H * 0.2} width={W * 0.58} height={H * 0.48} rx={18} fill="#172824" stroke="#0a0e10" strokeWidth={5} />
          <rect x={W * 0.5 - camX * 0.4} y={H * 0.49} width={W * 0.58} height={12} fill="#cfa14c" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={W * 0.5 - camX * 0.4 + 48 + i * W * 0.12} y={H * 0.28} width={W * 0.085} height={H * 0.15} rx={6} fill={i === 3 ? "#111a1d" : "#ecc169"} stroke="#0a0e10" strokeWidth={3.5} />
          ))}
          <rect x={W * 0.53 - camX * 0.4} y={H * 0.68} width={W * 0.52} height={H * 0.05} fill="#0e1318" />
          {/* Concrete wet platform floor & yellow tactile edge line */}
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill="#1e242b" />
          <rect x={-160} y={H * 0.72 + 24} width={W + 320} height={12} fill="rgba(218, 178, 56, 0.75)" />
          <RainPuddle cx={W * 0.34 - camX * 0.5} cy={H * 0.86} rx={120} ry={22} t={t} warm />
          <RainPuddle cx={W * 0.7 - camX * 0.5} cy={H * 0.89} rx={95} ry={18} t={t + 0.5} warm />
        </g>
      )}

      {env === "train_carriage_interior" && layout.windowRect && (
        <g transform={`translate(0, ${Math.sin(t * 5.2) * 1.4})`}>
          {/* Brushed aluminum/steel coach walls + lower dado (ZERO wooden planks) */}
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill={crimson ? "#260b10" : "#28323c"} />
          <rect x={-160} y={H * 0.56} width={W + 320} height={H * 0.18} fill={crimson ? "#1c080c" : "#1c242b"} />
          <rect x={-160} y={H * 0.56} width={W + 320} height={8} fill="#11161c" />
          {[-1, 0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={W * (i * 0.24) - camX * 0.32} y1={-40} x2={W * (i * 0.24) - camX * 0.32} y2={H * 0.72} stroke="rgba(12, 16, 22, 0.55)" strokeWidth={3} />
          ))}
          {/* Overhead chrome luggage rack + suitcase */}
          <rect x={layout.windowRect.x - 16} y={H * 0.105} width={layout.windowRect.w + 32} height={9} rx={4} fill="#8a96a3" stroke="#14181e" strokeWidth={2.5} />
          <rect x={layout.windowRect.x + 28} y={H * 0.045} width={96} height={54} rx={6} fill="#5e3e28" stroke="#120e0b" strokeWidth={3} />
          <rect x={layout.windowRect.x + 150} y={H * 0.055} width={64} height={44} rx={10} fill="#2d3c47" stroke="#10151b" strokeWidth={3} />
          {/* Ribbed steel floor + burgundy aisle carpet runner */}
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill="#1d2329" />
          <polygon
            points={`${W * 0.42 - camX * 0.35},${H * 0.72} ${W * 0.58 - camX * 0.35},${H * 0.72} ${W * 0.74 - camX * 0.65},${H} ${W * 0.26 - camX * 0.65},${H}`}
            fill={crimson ? "#4f151b" : "#5e2228"}
            stroke="#c29547"
            strokeWidth={3}
          />
          {/* Rounded train window showing fast-scrolling coastal night & utility poles */}
          <g clipPath={`url(#winClip-${scene.id})`}>
            {renderTrainWindow(layout.windowRect.x, layout.windowRect.y, layout.windowRect.w, layout.windowRect.h, true)}
            {renderWindowActors && renderWindowActors()}
            <rect x={layout.windowRect.x} y={layout.windowRect.y} width={layout.windowRect.w} height={layout.windowRect.h} fill="rgba(16, 28, 40, 0.16)" />
          </g>
          {/* Navy window curtains */}
          <rect x={layout.windowRect.x} y={layout.windowRect.y} width={34} height={layout.windowRect.h} fill="#1b2638" stroke="#0c1018" strokeWidth={2.5} />
          <rect x={layout.windowRect.x + layout.windowRect.w - 34} y={layout.windowRect.y} width={34} height={layout.windowRect.h} fill="#1b2638" stroke="#0c1018" strokeWidth={2.5} />
          <rect x={layout.windowRect.x} y={layout.windowRect.y} width={layout.windowRect.w} height={layout.windowRect.h} rx={14} fill="none" stroke="#161a20" strokeWidth={9} />
          {/* TOA 07 · GHẾ 12 plaque & teal passenger sleeper bench */}
          <rect x={W * 0.72 - camX * 0.35} y={H * 0.16} width={156} height={36} fill="#a8302a" stroke="#12100e" strokeWidth={3} />
          <text x={W * 0.72 - camX * 0.35 + 78} y={H * 0.16 + 24} textAnchor="middle" fill="#f2ede2" fontSize={15} fontWeight={800} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            TOA 07 · GHẾ 12
          </text>
          <rect x={W * 0.56 - camX * 0.38} y={H * 0.43} width={W * 0.32} height={H * 0.29} rx={8} fill="#1d3b37" stroke="#0e1210" strokeWidth={4} />
          <rect x={W * 0.56 - camX * 0.38} y={H * 0.57} width={W * 0.32} height={H * 0.11} rx={6} fill="#152b28" stroke="#0e1210" strokeWidth={3} />
        </g>
      )}

      {env === "train_vestibule_door" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill={crimson ? "#230c10" : "#1e252c"} />
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill="#191f26" />
          <rect x={W * 0.12 - camX * 0.35} y={H * 0.26} width={W * 0.2} height={54} fill="#8a2222" stroke="#0e1014" strokeWidth={4} />
          <text x={W * 0.12 - camX * 0.35 + W * 0.1} y={H * 0.26 + 34} textAnchor="middle" fill="#f2eae0" fontSize={17} fontWeight={800} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            TOA 8 · CẤM QUA
          </text>
          {(() => {
            const dx = W * 0.54 - camX * 0.4;
            const dy = H * 0.14;
            const dw = W * 0.28;
            const dh = H * 0.58;
            const openAmt = scene.door_open === "open" ? 1 : scene.door_open === "opening" ? Math.min(1, p * 2.2) : 0;
            const slideX = dx + dw * 0.84 * openAmt;
            const leafW = Math.max(26, dw * (1 - openAmt * 0.84));
            const pulse = Math.sin(t * 9) > 0.2 ? 0.9 : 0.45;
            return (
              <g>
                {/* Perspective Coach 8 metal corridor revealed inside sliding bulkhead door */}
                <rect x={dx} y={dy} width={dw} height={dh} fill="#0c1215" />
                <polygon points={`${dx},${dy} ${dx + dw * 0.26},${dy + dh * 0.18} ${dx + dw * 0.26},${dy + dh * 0.82} ${dx},${dy + dh}`} fill="#141d21" />
                <polygon points={`${dx + dw},${dy} ${dx + dw * 0.74},${dy + dh * 0.18} ${dx + dw * 0.74},${dy + dh * 0.82} ${dx + dw},${dy + dh}`} fill="#141d21" />
                <polygon points={`${dx},${dy + dh} ${dx + dw * 0.26},${dy + dh * 0.82} ${dx + dw * 0.74},${dy + dh * 0.82} ${dx + dw},${dy + dh}`} fill="#10181c" />
                <rect x={dx + dw * 0.34} y={dy + dh * 0.24} width={dw * 0.32} height={dh * 0.58} fill="#070b0d" stroke="#1e2a2e" strokeWidth={2.5} />
                <rect x={dx + dw * 0.36} y={dy + dh * 0.06} width={dw * 0.28} height={8} fill={`rgba(130, 232, 195, ${pulse})`} />
                {openAmt > 0.05 && (
                  <polygon
                    points={`${dx},${H * 0.72} ${dx + dw * Math.max(0.25, openAmt)},${H * 0.72} ${dx + dw + W * 0.08},${H} ${dx - W * 0.18 * openAmt},${H}`}
                    fill={`rgba(140, 220, 200, ${(0.26 * openAmt).toFixed(2)})`}
                  />
                )}
                <rect x={slideX} y={dy} width={leafW} height={dh} fill="#313a44" stroke="#0e1216" strokeWidth={4} />
                <rect x={slideX + Math.min(18, leafW * 0.18)} y={dy + 42} width={Math.max(8, leafW * 0.52)} height={dh * 0.3} fill="#101a22" stroke="#161d24" strokeWidth={2} />
                <rect x={dx} y={dy} width={dw} height={dh} fill="none" stroke="#0b0e12" strokeWidth={8} />
              </g>
            );
          })()}
        </g>
      )}

      {env === "train_ghost_carriage" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill={crimson ? "#260b10" : "#161f22"} />
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill={crimson ? "#2a0e12" : "#182124"} />
          <g clipPath={`url(#ghostWinClip-${scene.id})`}>
            {renderTrainWindow(W * 0.14 - camX * 0.35, H * 0.16, W * 0.46, H * 0.34, true)}
          </g>
          <clipPath id={`ghostWinClip-${scene.id}`}>
            <rect x={W * 0.14 - camX * 0.35} y={H * 0.16} width={W * 0.46} height={H * 0.34} rx={14} />
          </clipPath>
          <rect x={W * 0.14 - camX * 0.35} y={H * 0.16} width={W * 0.46} height={H * 0.34} rx={14} fill="none" stroke="#0e1214" strokeWidth={8} />
          {/* Broken vintage seat + locker silhouette */}
          <rect x={W * 0.18 - camX * 0.38} y={H * 0.55} width={W * 0.28} height={H * 0.17} rx={6} fill="#1b2626" stroke="#0b1010" strokeWidth={3.5} />
          <rect x={W * 0.72 - camX * 0.4} y={H * 0.18} width={152} height={224} fill="#232c30" stroke="#0c1012" strokeWidth={5} />
          {scene.clue_revealed && (
            <g>
              <rect x={W * 0.72 - camX * 0.4 - 18} y={H * 0.24} width={188} height={86} fill="#1d1414" stroke="#e06c48" strokeWidth={2.8} />
              <text x={W * 0.72 - camX * 0.4 + 76} y={H * 0.24 + 34} textAnchor="middle" fill="#f2c278" fontSize={14} fontWeight={700} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
                HỒ SƠ PHANH 12/08
              </text>
              <text x={W * 0.72 - camX * 0.4 + 76} y={H * 0.24 + 62} textAnchor="middle" fill="#ff7868" fontSize={14} fontWeight={700} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
                TRƯỞNG TOA: TƯ
              </text>
            </g>
          )}
          <rect x={W * 0.44 - camX * 0.25} y={H * 0.04} width={130} height={10} fill={crimson ? "#ff8888" : "#bfe8da"} />
        </g>
      )}

      {env === "railway_cliff_storm" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.68} fill="url(#skyNight)" />
          {/* Rocky coastal mountain ridge + Khe Đá stone tunnel portal */}
          <polygon
            points={`-160,${H * 0.64} ${W * 0.18 - camX * 0.2},${H * 0.24} ${W * 0.46 - camX * 0.2},${H * 0.34} ${W * 0.72 - camX * 0.2},${H * 0.58} ${W + 160},${H * 0.44} ${W + 160},${H + 60} -160,${H + 60}`}
            fill="#0f1720"
          />
          {/* Stone railway tunnel */}
          <path
            d={`M ${W * 0.12 - camX * 0.35} ${H * 0.65} L ${W * 0.12 - camX * 0.35} ${H * 0.46} A ${W * 0.11} ${H * 0.13} 0 0 1 ${W * 0.34 - camX * 0.35} ${H * 0.46} L ${W * 0.34 - camX * 0.35} ${H * 0.65} Z`}
            fill="#080c10"
            stroke="#323b45"
            strokeWidth={10}
          />
          <rect x={W * 0.17 - camX * 0.35} y={H * 0.315} width={W * 0.12} height={26} fill="#362c22" stroke="#101318" strokeWidth={2.5} />
          <text x={W * 0.23 - camX * 0.35} y={H * 0.315 + 18} textAnchor="middle" fill="#e6cf9c" fontSize={13} fontWeight={800} fontFamily='"Segoe UI", "Noto Sans", sans-serif'>
            HẦM KHE ĐÁ
          </text>
          {/* Ballast track bed & curving twin steel rails */}
          <path d={`M -80 ${H * 0.64} Q ${W * 0.4} ${H * 0.65} ${W * 0.64 - camX * 0.5} ${H} L -80 ${H} Z`} fill="#192027" />
          {[0.18, 0.24, 0.31, 0.39, 0.48].map((tr, k) => (
            <line key={k} x1={W * tr - 56 - camX * 0.4} y1={H * (0.64 + k * 0.065)} x2={W * tr + 68 - camX * 0.4} y2={H * (0.66 + k * 0.065)} stroke="#2d241c" strokeWidth={8} />
          ))}
          <path d={`M ${W * 0.17 - camX * 0.35} ${H * 0.64} Q ${W * 0.29} ${H * 0.74} ${W * 0.32 - camX * 0.5} ${H}`} fill="none" stroke="#9aa6b4" strokeWidth={5} />
          <path d={`M ${W * 0.29 - camX * 0.35} ${H * 0.64} Q ${W * 0.44} ${H * 0.75} ${W * 0.52 - camX * 0.5} ${H}`} fill="none" stroke="#9aa6b4" strokeWidth={5} />
          {/* Broken iron cliff railing (outside right of tunnel mouth) + faint train lights down in ravine */}
          <path d={`M ${W * 0.38} ${H * 0.64} L ${W * 0.53} ${H * 0.675} L ${W * 0.61} ${H * 0.76}`} fill="none" stroke="#6f7b87" strokeWidth={6} />
          <circle cx={W * 0.76 - camX * 0.35} cy={H * 0.76} r={34} fill="rgba(255, 226, 150, 0.28)" />
        </g>
      )}

      {env === "dawn_coastal_station" && (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill="url(#skyDawn)" />
          {/* Calm coastal sea & distant headland (ZERO pine woods) */}
          <rect x={-160} y={H * 0.46} width={W + 320} height={H * 0.11} fill="#264054" />
          <polygon points={`-160,${H * 0.46} ${W * 0.18},${H * 0.36} ${W * 0.38},${H * 0.46} ${W * 0.42},${H * 0.46} -160,${H * 0.46}`} fill="#1a2a36" />
          <rect x={-160} y={H * 0.56} width={W + 320} height={H * 0.5} fill="#22292e" />
          {/* Railway wooden sleepers + converging twin steel tracks */}
          {[0.6, 0.66, 0.73, 0.81, 0.9].map((yr, idx) => {
            const cxTrack = W * (0.58 + (yr - 0.56) * 0.14) - camX * (0.35 + idx * 0.05);
            const hw = 28 + idx * 24;
            return <line key={idx} x1={cxTrack - hw} y1={H * yr} x2={cxTrack + hw} y2={H * yr} stroke="#362b21" strokeWidth={7} />;
          })}
          <line x1={W * 0.56 - camX * 0.35} y1={H * 0.56} x2={W * 0.55 - camX * 0.65} y2={H} stroke="#9ca6b0" strokeWidth={4.5} />
          <line x1={W * 0.6 - camX * 0.35} y1={H * 0.56} x2={W * 0.73 - camX * 0.65} y2={H} stroke="#9ca6b0" strokeWidth={4.5} />
          <rect x={W * 0.2 - camX * 0.55 - 40} y={H * 0.74} width={80} height={18} fill="#3d4248" stroke="#14181e" strokeWidth={3} />
          <rect x={W * 0.2 - camX * 0.55 - 28} y={H * 0.67} width={56} height={76} rx={10} fill="#626a73" stroke="#14181e" strokeWidth={3} />
          <line x1={W * 0.84 - camX * 0.5} y1={H * 0.78} x2={W * 0.84 - camX * 0.5} y2={H * 0.4} stroke="#2b323c" strokeWidth={7} />
          <circle cx={W * 0.84 - camX * 0.5} cy={H * 0.4} r={8} fill="#ffca62" />
        </g>
      )}

      {THEMED_ENV_SET.has(env) && (
        <ThemedBackdropLayer
          scene={scene}
          W={W}
          H={H}
          camX={camX}
          p={p}
          t={t}
          windowRect={layout.windowRect}
          renderWindowActors={renderWindowActors}
          renderDoorActors={renderDoorActors}
        />
      )}
    </g>
  );
};

export const SceneMidForegroundLayer: React.FC<{ scene: SceneSpec; W: number; H: number; camX: number }> = ({
  scene,
  W,
  H,
  camX,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (normalizeEnv(scene.environment) !== "guard_post_desk") return null;

  const deskY = H * 0.72;
  const rx = W * 0.52 - camX * 0.48;
  const ry = deskY - 56;
  const bx = W * 0.8 - camX * 0.5;
  const by = deskY + 20;
  const batteryOut = Boolean(scene.radio_battery_out);
  const staticFx = Boolean(scene.radio_static_fx);

  return (
    <g>
      <rect x={-160} y={deskY} width={W + 320} height={H - deskY + 60} fill="#312217" stroke="#0e0a06" strokeWidth={4} />
      <rect x={bx - 110} y={by} width={104} height={72} fill="#cfc6b2" stroke="#161412" strokeWidth={3} />
      <polygon points={`${bx},${by} ${bx + 104},${by} ${bx + 104},${by + 46} ${bx + 56},${by + 70} ${bx},${by + 72}`} fill="#cfc6b2" stroke="#161412" strokeWidth={3} />
      <rect x={rx} y={ry} width={124} height={78} fill="#1d222b" stroke="#0b0d12" strokeWidth={3.5} />
      <line x1={rx + 20} y1={ry} x2={rx + 20} y2={ry - 82} stroke="#0b0d12" strokeWidth={5} />
      <rect x={rx + 18} y={ry + 16} width={62} height={20} fill={batteryOut ? "#1c2822" : "#48cf78"} />
      <circle cx={rx + 100} cy={ry + 26} r={6} fill={batteryOut ? "#2a1212" : Math.sin(t * 7) > 0 ? "#ff3e3e" : "#4a1212"} />
      {batteryOut && <rect x={rx - 74} y={deskY + 14} width={54} height={28} fill="#14181e" stroke="#080a0d" strokeWidth={3} />}
      {staticFx &&
        [0, 1, 2].map((k) => {
          const cyc = (t * 1.9 + k * 0.33) % 1.0;
          return (
            <circle
              key={k}
              cx={rx + 62}
              cy={ry + 30}
              r={24 + cyc * 90}
              fill="none"
              stroke={`rgba(120, 235, 195, ${((1 - cyc) * 0.85).toFixed(2)})`}
              strokeWidth={3}
            />
          );
        })}
    </g>
  );
};

export const SceneAtmosphereOverlay: React.FC<{ scene: SceneSpec; W: number; H: number }> = ({ scene, W, H }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = normalizeEnv(scene.environment);
  const indoor = isInteriorEnv(env);
  const weather = scene.weather || "mist";

  const cycle = t % 3.2;
  let boltAlpha = 0;
  if (scene.lightning) {
    if (cycle >= 0.14 && cycle <= 0.42) boltAlpha = Math.sin(((cycle - 0.14) / 0.28) * Math.PI);
    else if (cycle >= 1.62 && cycle <= 1.78) boltAlpha = 0.62 * Math.sin(((cycle - 1.62) / 0.16) * Math.PI);
  }
  const bx = W * (0.28 + (0.36 * ((Math.floor(t / 3.2) * 37) % 10)) / 10);

  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {(weather === "rain" || weather === "storm") && !indoor && (
        <g stroke={weather === "storm" ? "rgba(198, 228, 250, 0.36)" : "rgba(188, 220, 245, 0.28)"} strokeWidth={weather === "storm" ? 2.1 : 1.8}>
          {Array.from({ length: weather === "storm" ? 72 : 45 }).map((_, i) => {
            const rx = ((i * 193 + t * (weather === "storm" ? 340 : 230)) % (W + 80)) - 40;
            const ry = ((i * 227 + t * (weather === "storm" ? 1240 : 980)) % (H + 80)) - 40;
            const slant = weather === "storm" ? 24 : 15;
            return <line key={i} x1={rx} y1={ry} x2={rx - slant} y2={ry + (weather === "storm" ? 44 : 36)} />;
          })}
        </g>
      )}
      {boltAlpha > 0.03 && (
        <g>
          <rect x={0} y={0} width={W} height={H} fill={`rgba(195, 228, 255, ${(boltAlpha * (indoor ? 0.22 : 0.3)).toFixed(2)})`} />
          {(!indoor || env === "guard_post_storm_breach") && (
            <polyline
              points={`${bx},0 ${bx - 26},${H * 0.14} ${bx + 18},${H * 0.25} ${bx - 20},${H * 0.4} ${bx + 6},${H * 0.52}`}
              fill="none"
              stroke={`rgba(225, 245, 255, ${Math.min(1, boltAlpha * 1.15).toFixed(2)})`}
              strokeWidth={4.2}
              strokeLinecap="round"
            />
          )}
        </g>
      )}
      {scene.crimson_twist && (
        <rect x={0} y={0} width={W} height={H} fill={`rgba(180, 12, 18, ${(0.1 + 0.1 * (0.5 + 0.5 * Math.sin(t * 6))).toFixed(2)})`} />
      )}
      <defs>
        <radialGradient id="vigGrad">
          <stop offset="55%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(4,6,10,0.52)" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#vigGrad)" />
    </svg>
  );
};
