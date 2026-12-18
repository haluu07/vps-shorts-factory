import React from "react";
import type { SceneSpec } from "../types";

export const THEMED_ENV_SET = new Set([
  "weigh_highway_night", "weigh_scale_pad", "weigh_booth_window", "weigh_booth_entry", "weigh_control_console", "weigh_truck_cargo", "weigh_dawn_highway",
  "laundry_rainy_street", "laundry_glass_front", "laundry_door_entry", "laundry_washer_row", "laundry_folding_counter", "laundry_back_boiler", "laundry_dawn_street",
  "b4_ramp_entrance", "b4_guard_booth_window", "b4_barrier_gate", "b4_pillar_corridor", "b4_elevator_lobby", "b4_phantom_level_b5", "b4_dawn_courtyard",
  "flower_market_rain", "coldroom_viewport", "coldroom_heavy_door", "coldroom_aisle_shelves", "coldroom_packing_desk", "coldroom_deep_freezer", "flower_market_dawn",
  "pool_rainy_entrance", "pool_office_window", "pool_locker_door", "pool_lane_six", "pool_pump_console", "pool_deep_drain", "pool_dawn_deck",
  "cinema_rainy_marquee", "cinema_projection_glass", "cinema_auditorium_door", "cinema_red_seats", "cinema_projector_room", "cinema_cursed_screen", "cinema_dawn_lobby",
  "workshop_alley_rain", "workshop_glass_partition", "workshop_roller_door", "workshop_mannequin_floor", "workshop_sculpt_table", "workshop_storage_attic", "workshop_dawn_yard",
  "lighthouse_cliff_sea", "lighthouse_porthole_view", "lighthouse_iron_hatch", "lighthouse_lantern_room", "lighthouse_spiral_desk", "lighthouse_sea_cave", "lighthouse_dawn_ocean",
  "barber_foggy_alley", "barber_shop_window", "barber_glass_door", "barber_mirror_chairs", "barber_counter_drawer", "barber_dark_backroom", "barber_dawn_alley",
  "ferry_muddy_pier", "ferry_wheelhouse_window", "ferry_cabin_door", "ferry_open_deck", "ferry_engine_desk", "ferry_lower_hull", "ferry_dawn_riverbank",
]);

export const THEMED_INTERIOR_SET = new Set([
  "weigh_booth_window", "weigh_booth_entry", "weigh_control_console", "weigh_truck_cargo",
  "laundry_glass_front", "laundry_door_entry", "laundry_washer_row", "laundry_folding_counter", "laundry_back_boiler",
  "b4_ramp_entrance", "b4_guard_booth_window", "b4_barrier_gate", "b4_pillar_corridor", "b4_elevator_lobby", "b4_phantom_level_b5",
  "coldroom_viewport", "coldroom_heavy_door", "coldroom_aisle_shelves", "coldroom_packing_desk", "coldroom_deep_freezer",
  "pool_office_window", "pool_locker_door", "pool_lane_six", "pool_pump_console", "pool_deep_drain",
  "cinema_projection_glass", "cinema_auditorium_door", "cinema_red_seats", "cinema_projector_room", "cinema_cursed_screen",
  "workshop_glass_partition", "workshop_roller_door", "workshop_mannequin_floor", "workshop_sculpt_table", "workshop_storage_attic",
  "lighthouse_porthole_view", "lighthouse_iron_hatch", "lighthouse_lantern_room", "lighthouse_spiral_desk", "lighthouse_sea_cave",
  "barber_shop_window", "barber_glass_door", "barber_mirror_chairs", "barber_counter_drawer", "barber_dark_backroom",
  "ferry_wheelhouse_window", "ferry_cabin_door", "ferry_engine_desk", "ferry_lower_hull",
]);

export const THEMED_WINDOW_SET = new Set([
  "weigh_booth_window",
  "laundry_glass_front",
  "b4_guard_booth_window",
  "coldroom_viewport",
  "pool_office_window",
  "cinema_projection_glass",
  "workshop_glass_partition",
  "lighthouse_porthole_view",
  "barber_shop_window",
  "ferry_wheelhouse_window",
]);

export const THEMED_DOOR_SET = new Set([
  "weigh_booth_entry",
  "laundry_door_entry",
  "b4_barrier_gate",
  "coldroom_heavy_door",
  "pool_locker_door",
  "cinema_auditorium_door",
  "workshop_roller_door",
  "lighthouse_iron_hatch",
  "barber_glass_door",
  "ferry_cabin_door",
]);

const FONT = '"Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

export function getThemedLayoutSpec(env: string, W: number, H: number, camX = 0) {
  const windowRect = THEMED_WINDOW_SET.has(env)
    ? { x: W * 0.08 - camX * 0.34, y: H * 0.16, w: W * 0.34, h: H * 0.38 }
    : null;
  const doorRect = THEMED_DOOR_SET.has(env)
    ? {
        x: W * 0.60 - camX * 0.4,
        y: H * 0.14,
        w: W * 0.26,
        h: H * 0.58,
        slideMode: env === "workshop_roller_door" || env === "b4_barrier_gate",
      }
    : null;
  return { env, footY: H * 0.855, behindDesk: false, windowRect, doorRect, isTitleCard: false };
}

export function getThemedRimColor(env: string, crimson: boolean): string {
  if (crimson) return "rgba(255, 78, 78, 0.58)";
  if (env.startsWith("coldroom_") || env.startsWith("pool_")) return "rgba(155, 224, 245, 0.48)";
  if (env.startsWith("laundry_")) return "rgba(135, 232, 220, 0.46)";
  if (env.startsWith("cinema_")) return "rgba(255, 165, 130, 0.48)";
  if (env.startsWith("lighthouse_") || env.startsWith("ferry_")) return "rgba(165, 215, 245, 0.45)";
  if (env.endsWith("_dawn") || env.includes("_dawn_")) return "rgba(255, 218, 175, 0.46)";
  if (THEMED_INTERIOR_SET.has(env)) return "rgba(255, 214, 145, 0.46)";
  return "rgba(160, 206, 244, 0.44)";
}

const SignBox: React.FC<{ x: number; y: number; w: number; h: number; text: string; bg?: string; fg?: string; fs?: number }> = ({
  x, y, w, h, text, bg = "#8a2222", fg = "#f4ede0", fs = 16,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={bg} stroke="#0c1015" strokeWidth={3.5} />
    <text x={x + w * 0.5} y={y + h * 0.5 + 6} textAnchor="middle" fill={fg} fontSize={fs} fontWeight={800} fontFamily={FONT}>
      {text}
    </text>
  </g>
);

const ClueCard: React.FC<{ cx: number; cy: number; l1: string; l2: string }> = ({ cx, cy, l1, l2 }) => (
  <g>
    <rect x={cx - 110} y={cy - 42} width={220} height={84} fill="#181414" stroke="#e06c48" strokeWidth={2.8} />
    <text x={cx} y={cy - 10} textAnchor="middle" fill="#f2c278" fontSize={14} fontWeight={700} fontFamily={FONT}>
      {l1}
    </text>
    <text x={cx} y={cy + 20} textAnchor="middle" fill="#ff7868" fontSize={14} fontWeight={700} fontFamily={FONT}>
      {l2}
    </text>
  </g>
);

const HangingFixtureSvg: React.FC<{ x: number; y: number; w: number; col: string; glowRgba: string }> = ({
  x, y, w, col, glowRgba,
}) => (
  <g>
    {w > 24 ? (
      <rect x={x - w * 0.5} y={y} width={w} height={10} rx={3} fill={col} />
    ) : (
      <g>
        <line x1={x} y1={0} x2={x} y2={y} stroke="#11151b" strokeWidth={4} />
        <circle cx={x} cy={y + 6} r={9} fill={col} />
      </g>
    )}
    <circle cx={x} cy={y + 42} r={190} fill={glowRgba} />
  </g>
);

const InteriorShell: React.FC<{ W: number; H: number; wallCol: string; dadoCol: string; floorCol: string; camX: number; gridCol?: string }> = ({
  W, H, wallCol, dadoCol, floorCol, camX, gridCol = "rgba(10, 14, 18, 0.48)",
}) => (
  <g>
    <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill={wallCol} />
    <rect x={-160} y={H * 0.55} width={W + 320} height={H * 0.175} fill={dadoCol} />
    <rect x={-160} y={H * 0.55} width={W + 320} height={8} fill="#0c1014" />
    <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill={floorCol} />
    {[-5, -3, -1, 1, 3, 5].map((i) => (
      <line
        key={i}
        x1={W * 0.5 + i * W * 0.09 - camX * 0.35}
        y1={H * 0.72}
        x2={W * 0.5 + i * W * 0.2 - camX * 0.65}
        y2={H + 40}
        stroke={gridCol}
        strokeWidth={2}
      />
    ))}
  </g>
);

const DoorwaySvg: React.FC<{
  sceneId: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  W: number;
  H: number;
  p: number;
  t: number;
  doorOpen?: string;
  knockShake?: boolean;
  innerBg: string;
  spill: string;
  leafCol?: string;
  slideMode?: boolean;
  renderDoorActors?: () => React.ReactNode;
}> = ({
  sceneId, dx, dy, dw, dh, W, H, p, t, doorOpen = "closed", knockShake = false,
  innerBg, spill, leafCol = "#2c353f", slideMode = false, renderDoorActors,
}) => {
  const openAmt = doorOpen === "open" ? 1 : doorOpen === "opening" ? smoothstep(p / 0.42) : 0;
  const rattle =
    doorOpen === "closed" && knockShake && (t * 1.4) % 1.0 < 0.28 ? Math.sin(t * 48) * 3.5 : 0;
  const knockPulse = doorOpen === "closed" && knockShake ? Math.pow(Math.max(0, Math.sin(t * 6.5)), 2) : 0;

  const slideX = dx + rattle + dw * 0.84 * openAmt;
  const lw = Math.max(24, dw * (1 - openAmt * 0.84));
  const rollH = Math.max(24, dh * (1 - openAmt * 0.74));
  const entryClipId = `doorActorClip-${sceneId}`;

  return (
    <g>
      <defs>
        <clipPath id={entryClipId}>
          <rect x={openAmt < 0.92 ? dx : dx - W * 0.08} y={dy - 60} width={W - dx + 220} height={H - dy + 120} />
        </clipPath>
      </defs>

      {/* Dark perspective corridor inside the doorway */}
      <rect x={dx} y={dy} width={dw} height={dh} fill={innerBg} />
      <polygon
        points={`${dx},${dy} ${dx + dw * 0.22},${dy + dh * 0.16} ${dx + dw * 0.22},${dy + dh * 0.84} ${dx},${dy + dh}`}
        fill="rgba(0,0,0,0.34)"
      />
      <polygon
        points={`${dx + dw},${dy} ${dx + dw * 0.78},${dy + dh * 0.16} ${dx + dw * 0.78},${dy + dh * 0.84} ${dx + dw},${dy + dh}`}
        fill="rgba(0,0,0,0.34)"
      />
      {openAmt > 0.05 && (
        <polygon
          points={`${dx},${dy + dh} ${dx + dw * Math.max(0.25, openAmt)},${dy + dh} ${dx + dw + 140},${dy + dh + 320} ${dx - 220 * openAmt},${dy + dh + 320}`}
          fill={spill}
        />
      )}

      {/* Actors walking through the open doorway render behind the solid door leaf */}
      {renderDoorActors && <g clipPath={`url(#${entryClipId})`}>{renderDoorActors()}</g>}

      {/* Moving door leaf / roll-up shutter */}
      {slideMode ? (
        <g>
          <rect x={dx + rattle} y={dy} width={dw} height={rollH} fill={leafCol} stroke="#0b0e12" strokeWidth={4} />
          {[0.25, 0.5, 0.75].map((r) => (
            <line key={r} x1={dx + rattle + 6} y1={dy + rollH * r} x2={dx + dw + rattle - 6} y2={dy + rollH * r} stroke="#0b0e12" strokeWidth={2.5} />
          ))}
        </g>
      ) : (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} fill={leafCol} stroke="#0b0e12" strokeWidth={4} />
          {lw > 46 && (
            <g>
              <rect x={slideX + 12} y={dy + 34} width={lw - 24} height={dh * 0.32} fill="rgba(16, 26, 36, 0.82)" stroke="#0f141a" strokeWidth={2} />
              <circle cx={slideX + 16} cy={dy + dh * 0.54} r={5} fill="#c89e48" />
            </g>
          )}
        </g>
      )}

      {/* Knock impact waves on closed door */}
      {knockPulse > 0.05 && (
        <g transform={`translate(${dx + dw * 0.48 + rattle}, ${dy + dh * 0.46})`} opacity={knockPulse}>
          <circle cx={0} cy={0} r={16 + (1 - knockPulse) * 26} fill="none" stroke="#ffbe68" strokeWidth={3} />
          <circle cx={0} cy={0} r={30 + (1 - knockPulse) * 34} fill="none" stroke="#ff7a52" strokeWidth={2} />
        </g>
      )}

      {/* Thick jamb frame */}
      <rect x={dx} y={dy} width={dw} height={dh} fill="none" stroke="#090c10" strokeWidth={8} />
    </g>
  );
};

export const ThemedTitleSkyline: React.FC<{ titleTheme: string; W: number; H: number }> = ({ titleTheme, W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c131c" />
      {titleTheme === "weigh_station" && (
        <g>
          <rect x={W * 0.16} y={horY - 120} width={W * 0.68} height={22} fill="#161f29" />
          <rect x={W * 0.2} y={horY - 98} width={20} height={98} fill="#161f29" />
          <rect x={W * 0.78} y={horY - 98} width={20} height={98} fill="#161f29" />
          <rect x={W * 0.28} y={horY - 78} width={W * 0.32} height={74} fill="#121a22" />
          <rect x={W * 0.6} y={horY - 62} width={W * 0.1} height={58} fill="#121a22" />
          <rect x={W * 0.42} y={horY - 115} width={110} height={12} fill="#e84a3c" />
          <rect x={W * 0.68} y={horY - 46} width={18} height={12} fill="#f2be5c" />
        </g>
      )}
      {titleTheme === "laundromat_24h" && (
        <g>
          <rect x={W * 0.18} y={horY - 150} width={W * 0.64} height={150} fill="#131c24" />
          <rect x={W * 0.22} y={horY - 118} width={W * 0.56} height={98} fill="#1e2e38" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={W * (0.28 + i * 0.088)} cy={horY - 62} r={22} fill={i === 4 ? "#e05a5a" : "#7ad8d0"} />
          ))}
        </g>
      )}
      {titleTheme === "basement_b4" && (
        <g>
          <rect x={W * 0.12} y={horY - 165} width={W * 0.76} height={165} fill="#12171e" />
          <polygon points={`${W * 0.28},${horY} ${W * 0.36},${horY - 90} ${W * 0.64},${horY - 90} ${W * 0.72},${horY}`} fill="#080b0f" />
          <rect x={W * 0.46} y={horY - 135} width={92} height={22} fill="#e05248" />
        </g>
      )}
      {titleTheme === "cold_flower_vault" && (
        <g>
          <rect x={W * 0.16} y={horY - 140} width={W * 0.68} height={140} fill="#121d24" />
          <rect x={W * 0.42} y={horY - 102} width={W * 0.16} height={48} fill="#88d4ec" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={W * (0.24 + i * 0.12)} cy={horY - 22} r={14} fill="#e4d8c0" />
          ))}
        </g>
      )}
      {titleTheme === "night_swimming_pool" && (
        <g>
          <rect x={W * 0.14} y={horY - 150} width={W * 0.72} height={150} fill="#0e1d26" />
          <rect x={W * 0.22} y={horY - 36} width={W * 0.56} height={36} fill="#145b70" />
          <rect x={W * 0.22} y={horY - 38} width={W * 0.56} height={6} fill="#62d6ea" />
          <rect x={W * 0.48} y={horY - 126} width={38} height={18} fill="#d93a32" />
        </g>
      )}
      {titleTheme === "midnight_cinema" && (
        <g>
          <rect x={W * 0.24} y={horY - 175} width={W * 0.52} height={175} fill="#1a141c" />
          <rect x={W * 0.28} y={horY - 125} width={W * 0.44} height={34} fill="#e2b254" />
          <rect x={W * 0.42} y={horY - 72} width={W * 0.16} height={72} fill="#8c2424" />
        </g>
      )}
      {titleTheme === "mannequin_workshop" && (
        <g>
          <rect x={W * 0.16} y={horY - 120} width={W * 0.68} height={120} fill="#161a20" />
          <rect x={W * 0.3} y={horY - 82} width={86} height={52} fill="#dca84e" />
          <rect x={W * 0.58} y={horY - 82} width={86} height={52} fill="#dca84e" />
        </g>
      )}
      {titleTheme === "black_rock_lighthouse" && (
        <g>
          <polygon points={`${W * 0.46},${horY - 40} ${W * 0.48},${horY - 175} ${W * 0.52},${horY - 175} ${W * 0.54},${horY - 40}`} fill="#1a242e" />
          <circle cx={W * 0.5} cy={horY - 170} r={9} fill="#ffe49e" />
        </g>
      )}
      {titleTheme === "midnight_barbershop" && (
        <g>
          <rect x={W * 0.26} y={horY - 165} width={W * 0.48} height={165} fill="#161b22" />
          <rect x={W * 0.34} y={horY - 98} width={W * 0.24} height={72} fill="#dca64c" />
          <rect x={W * 0.3} y={horY - 102} width={14} height={52} fill="#e04848" />
          <rect x={W * 0.3} y={horY - 85} width={14} height={16} fill="#f0ede4" />
        </g>
      )}
      {titleTheme === "foggy_river_ferry" && (
        <g>
          <rect x={W * 0.18} y={horY - 48} width={W * 0.56} height={40} fill="#16212a" />
          <rect x={W * 0.38} y={horY - 105} width={W * 0.18} height={57} fill="#16212a" />
          <rect x={W * 0.41} y={horY - 92} width={48} height={22} fill="#ecc064" />
        </g>
      )}
    </g>
  );
};

const ThemedExteriorWindowScene: React.FC<{ env: string; x: number; y: number; w: number; h: number; t: number; crimson: boolean }> = ({
  env, x, y, w, h, t, crimson,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={crimson ? "#320b12" : "#0a1522"} />
    {env === "weigh_booth_window" && (
      <g>
        <rect x={x} y={y + h * 0.68} width={w} height={h * 0.32} fill="#141a22" />
        <rect x={x + w * 0.14} y={y + h * 0.18} width={44} height={16} fill="#e04a3e" />
        <circle cx={x + w * 0.72} cy={y + h * 0.52} r={46} fill="rgba(255, 220, 140, 0.22)" />
      </g>
    )}
    {(env === "laundry_glass_front" || env === "barber_shop_window") && (
      <g>
        <rect x={x} y={y + h * 0.72} width={w} height={h * 0.28} fill="#181e26" />
        <rect x={x + w * 0.12} y={y + h * 0.24} width={18} height={h * 0.44} fill={env === "barber_shop_window" ? "#d94646" : "#6ed4d4"} />
        <rect x={x + w * 0.78} y={y + h * 0.28} width={22} height={h * 0.38} fill="rgba(255, 200, 120, 0.25)" />
      </g>
    )}
    {(env === "b4_guard_booth_window" || env === "workshop_glass_partition" || env === "cinema_projection_glass") && (
      <g>
        <rect x={x} y={y + h * 0.66} width={w} height={h * 0.34} fill="#0e1319" />
        <rect x={x + w * 0.22} y={y + h * 0.15} width={36} height={h * 0.52} fill="#1b242d" />
        <rect x={x + w * 0.68} y={y + h * 0.15} width={36} height={h * 0.52} fill="#1b242d" />
      </g>
    )}
    {env === "coldroom_viewport" && (
      <g>
        <rect x={x} y={y} width={w} height={h} fill="#182834" />
        <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill="rgba(195, 232, 248, 0.16)" />
      </g>
    )}
    {env === "pool_office_window" && (
      <g>
        <rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} fill="#0e3948" />
        <rect x={x} y={y + h * 0.6} width={w} height={5} fill="#5ad4ec" />
        <rect x={x + w * 0.72} y={y + h * 0.22} width={36} height={18} fill="#e04a3e" />
      </g>
    )}
    {(env === "lighthouse_porthole_view" || env === "ferry_wheelhouse_window") && (
      <g>
        <rect x={x} y={y + h * 0.56} width={w} height={h * 0.44} fill="#0b1a28" />
        <line x1={x} y1={y + h * 0.58} x2={x + w} y2={y + h * 0.58} stroke="rgba(160, 210, 240, 0.28)" strokeWidth={2} />
      </g>
    )}
    {Array.from({ length: 12 }).map((_, i) => {
      const rx = x + ((i * 61 + t * 55) % (w + 20)) - 10;
      const ry = y + ((i * 83 + t * 300) % (h + 20)) - 10;
      return <line key={i} x1={rx} y1={ry} x2={rx - 7} y2={ry + 18} stroke="rgba(182, 214, 240, 0.28)" strokeWidth={1.6} />;
    })}
  </g>
);

export const ThemedBackdropLayer: React.FC<{
  scene: SceneSpec;
  W: number;
  H: number;
  camX: number;
  p: number;
  t?: number;
  windowRect: { x: number; y: number; w: number; h: number } | null;
  renderWindowActors?: () => React.ReactNode;
  renderDoorActors?: () => React.ReactNode;
}> = ({ scene, W, H, camX, p, t = 0, windowRect, renderWindowActors, renderDoorActors }) => {
  const env = scene.environment;
  const crimson = Boolean(scene.crimson_twist);
  const clue = Boolean(scene.clue_revealed);
  const isDawn = env.endsWith("_dawn") || env.includes("_dawn_");
  const isInterior = THEMED_INTERIOR_SET.has(env);
  const knockShake = Boolean(scene.sfx && (scene.sfx.startsWith("knock") || scene.sfx === "stinger" || scene.sfx === "creak"));
  const dx = W * 0.60 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;

  const renderInteriorExtras = () => {
    // Theme-specific interior props, lights, equipment & clue cards (occupying left/background zones safely away from 0.60..0.86 doorway)
    if (env.startsWith("weigh_")) {
      return (
        <g>
          {env === "weigh_booth_window" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.24} w={210} h={44} text="LỊCH TRỰC CÂN ĐÊM" bg="#212b36" fg="#f2c278" />}
          {env === "weigh_booth_entry" && (
            <g>
              <SignBox x={W * 0.12 - camX * 0.35} y={H * 0.22} w={220} h={44} text="CỬA RA SÀN CÂN" bg="#8a2822" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#091119" spill="rgba(165, 210, 245, 0.24)" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "weigh_control_console" && (
            <g>
              <rect x={W * 0.16 - camX * 0.38} y={H * 0.44} width={W * 0.44} height={H * 0.28} fill="#262f38" stroke="#0c1015" strokeWidth={3} />
              <SignBox x={W * 0.20 - camX * 0.38} y={H * 0.22} w={230} h={52} text={clue ? "18.462 KG" : "18.400 KG"} bg="#10161a" fg="#ff5242" fs={22} />
              {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.32} l1="XE 51C-804.19 · RỖNG" l2="CẢM BIẾN: 18.462 KG" />}
            </g>
          )}
          {env === "weigh_truck_cargo" && (
            <g>
              {Array.from({ length: 12 }).map((_, i) => (
                <rect key={i} x={i * 170 - (camX * 0.35) % 170} y={0} width={22} height={H * 0.72} fill="#151c22" />
              ))}
              <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.05} w={140} col={crimson ? "#ff6b6b" : "#9bd4e8"} glowRgba="rgba(155, 215, 240, 0.20)" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.28} l1="KẸP CHÌ 000 · ĐÃ MỞ" l2="BÊN TRONG TRỐNG RỖNG" />}
            </g>
          )}
        </g>
      );
    }
    if (env.startsWith("laundry_")) {
      return (
        <g>
          <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.05} w={190} col={crimson ? "#ff7272" : "#b8f4ee"} glowRgba="rgba(165, 240, 232, 0.22)" />
          {env === "laundry_glass_front" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={42} text="MỞ CỬA XUYÊN ĐÊM" bg="#143038" fg="#8bf2e6" />}
          {env === "laundry_door_entry" && (
            <g>
              <SignBox x={W * 0.12 - camX * 0.35} y={H * 0.24} w={210} h={44} text="LỐI VÀO · ĐẨY" bg="#18464c" fg="#e8fbf8" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#0e1a22" spill="rgba(120, 235, 225, 0.24)" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "laundry_washer_row" && (
            <g>
              {[0, 1, 2, 3].map((i) => {
                const wx = W * (0.14 + i * 0.21) - camX * 0.38;
                return (
                  <g key={i}>
                    <rect x={wx} y={H * 0.28} width={W * 0.15} height={H * 0.44} fill="#2b3740" stroke="#0d1318" strokeWidth={4} />
                    <circle cx={wx + W * 0.075} cy={H * 0.50} r={52} fill={i === 3 ? "#8a1e24" : "#152a33"} stroke="#0d1318" strokeWidth={4} />
                    {i === 3 && <SignBox x={wx + 22} y={H * 0.20} w={120} h={32} text="MÁY SỐ 09" bg="#942228" fs={14} />}
                  </g>
                );
              })}
            </g>
          )}
          {env === "laundry_folding_counter" && (
            <g>
              <rect x={W * 0.18 - camX * 0.38} y={H * 0.50} width={W * 0.56} height={H * 0.22} fill="#2b353e" stroke="#0d1318" strokeWidth={3} />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.28} l1="HÓA ĐƠN #09 · 00:14" l2="CHỦ ĐỒ: KHÔNG TÊN" />}
            </g>
          )}
          {env === "laundry_back_boiler" && (
            <g>
              <rect x={W * 0.26 - camX * 0.38} y={H * 0.16} width={W * 0.22} height={H * 0.56} fill="#262c32" stroke="#0d1318" strokeWidth={4} />
              <rect x={W * 0.54 - camX * 0.38} y={H * 0.24} width={W * 0.16} height={H * 0.48} fill="#343b42" stroke="#0d1318" strokeWidth={4} />
              {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.26} l1="LÒ HƠI ĐÁY · CỐNG 9" l2="NẮP THOÁT NƯỚC MỞ" />}
            </g>
          )}
        </g>
      );
    }
    if (env.startsWith("b4_")) {
      return (
        <g>
          {env === "b4_ramp_entrance" && (
            <g>
              <polygon points={`${W * 0.28},${H * 0.72} ${W * 0.44},${H * 0.24} ${W * 0.68},${H * 0.24} ${W * 0.84},${H * 0.72}`} fill="#141920" />
              <SignBox x={W * 0.44 - camX * 0.35} y={H * 0.14} w={180} h={42} text="TẦNG HẦM B4" bg="#c99628" fg="#141210" fs={18} />
            </g>
          )}
          {env === "b4_guard_booth_window" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={44} text="CHỐT BẢO VỆ B4" bg="#2a323b" fg="#f0c862" />}
          {env === "b4_barrier_gate" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="CỔNG HẦM CỤT" bg="#8a2424" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#070a0e" spill="rgba(190, 215, 240, 0.22)" leafCol="#323a42" slideMode renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "b4_pillar_corridor" &&
            [0.20, 0.50, 0.80].map((xr, idx) => (
              <g key={idx}>
                <rect x={W * xr - camX * 0.38} y={H * 0.05} width={86} height={H * 0.67} fill="#2b323b" />
                <rect x={W * xr - camX * 0.38} y={H * 0.48} width={86} height={26} fill="#c99628" />
                <SignBox x={W * xr - camX * 0.38 + 8} y={H * 0.32} w={70} h={28} text="B4-07" bg="#14181e" fg="#f0e8d0" fs={14} />
              </g>
            ))}
          {env === "b4_elevator_lobby" && (
            <g>
              <rect x={W * 0.56 - camX * 0.38} y={H * 0.18} width={W * 0.24} height={H * 0.54} fill="#283038" stroke="#0d1015" strokeWidth={6} />
              <SignBox x={W * 0.63 - camX * 0.38} y={H * 0.09} w={110} h={40} text="TẦNG B5" bg="#11161b" fg="#ff4a3d" fs={18} />
            </g>
          )}
          {env === "b4_phantom_level_b5" && (
            <g>
              <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.32} fill="rgba(38, 66, 82, 0.45)" />
              <rect x={W * 0.14 - camX * 0.4} y={H * 0.46} width={W * 0.32} height={H * 0.24} fill="#182026" stroke="#0b1015" strokeWidth={4} />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.28} l1="BIỂN 29A-004.09" l2="NƯỚC NGẬP KÍN KÍNH" />}
            </g>
          )}
        </g>
      );
    }
    if (env.startsWith("coldroom_")) {
      return (
        <g>
          <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.04} w={180} col={crimson ? "#ff7272" : "#c4f0ff"} glowRgba="rgba(170, 232, 255, 0.22)" />
          {env === "coldroom_viewport" && <SignBox x={W * 0.66 - camX * 0.38} y={H * 0.22} w={190} h={44} text="NHIỆT ĐỘ: -4°C" bg="#122430" fg="#82e4ff" fs={18} />}
          {env === "coldroom_heavy_door" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="CỬA KHO ĐÔNG" bg="#24445a" fg="#e8f8ff" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#0c1822" spill="rgba(180, 235, 255, 0.28)" leafCol="#6e7d8a" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "coldroom_aisle_shelves" &&
            [0.10, 0.62].map((xr, idx) => (
              <g key={idx}>
                <rect x={W * xr - camX * 0.38} y={H * 0.16} width={W * 0.26} height={H * 0.56} fill="#2b3b47" />
                {[0.24, 0.44, 0.60].map((yr, j) => (
                  <rect key={j} x={W * xr - camX * 0.38 + 18} y={H * yr} width={W * 0.22} height={28} fill="#dce6ea" />
                ))}
              </g>
            ))}
          {env === "coldroom_packing_desk" && (
            <g>
              <rect x={W * 0.20 - camX * 0.38} y={H * 0.48} width={W * 0.52} height={H * 0.24} fill="#31424e" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="PHIẾU XUẤT 04/07" l2="TRONG THÙNG: 38°C" />}
            </g>
          )}
          {env === "coldroom_deep_freezer" && (
            <g>
              <rect x={W * 0.30 - camX * 0.38} y={H * 0.26} width={W * 0.40} height={H * 0.46} fill="#14222c" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="BUỒNG LẠNH CẤM" l2="CÚC TRẮNG NỞ NGƯỢC" />}
            </g>
          )}
        </g>
      );
    }
    if (env.startsWith("pool_")) {
      return (
        <g>
          <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.04} w={210} col={crimson ? "#ff7070" : "#8eeaff"} glowRgba="rgba(110, 225, 250, 0.22)" />
          {env === "pool_office_window" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={44} text="CA TRỰC HỒ BƠI" bg="#133544" fg="#8ceeff" fs={17} />}
          {env === "pool_locker_door" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={230} h={44} text="CỬA RA KHU BỂ BƠI" bg="#163d4c" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#092430" spill="rgba(90, 225, 245, 0.26)" leafCol="#2a3c48" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "pool_lane_six" && (
            <g>
              <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.18} fill={crimson ? "#4a1218" : "#135266"} />
              <line x1={-160} y1={H * 0.62} x2={W + 160} y2={H * 0.62} stroke="#8ce8fa" strokeWidth={4} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={W * (0.14 + i * 0.13) - camX * 0.38} y={H * 0.68} width={54} height={10} fill={i % 2 === 0 ? "#d9443c" : "#eef4f8"} />
              ))}
              <SignBox x={W * 0.68 - camX * 0.38} y={H * 0.44} w={140} h={42} text="LÀN SỐ 06" bg="#8c2224" fg="#fff4ec" fs={18} />
            </g>
          )}
          {env === "pool_pump_console" && (
            <g>
              <rect x={W * 0.18 - camX * 0.38} y={H * 0.46} width={W * 0.46} height={H * 0.26} fill="#223440" />
              <rect x={W * 0.24 - camX * 0.38} y={H * 0.18} width={22} height={H * 0.28} fill="#3c5868" />
              <rect x={W * 0.34 - camX * 0.38} y={H * 0.18} width={22} height={H * 0.28} fill="#3c5868" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.28} l1="MÁY BƠM ĐÁY · 23:45" l2="NẮP CỐNG ĐÃ MỞ" />}
            </g>
          )}
          {env === "pool_deep_drain" && (
            <g>
              <rect x={W * 0.18 - camX * 0.36} y={H * 0.34} width={W * 0.64} height={H * 0.38} fill={crimson ? "#380d12" : "#0b2e3c"} />
              <rect x={W * 0.42 - camX * 0.36} y={H * 0.64} width={150} height={26} fill="#162028" />
            </g>
          )}
        </g>
      );
    }
    if (env.startsWith("cinema_")) {
      return (
        <g>
          {env === "cinema_projection_glass" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={44} text="PHÒNG MÁY CHIẾU" bg="#781d22" />}
          {env === "cinema_auditorium_door" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="CỬA KHÁN ĐÀI G" bg="#841f24" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#14080c" spill="rgba(255, 195, 130, 0.22)" leafCol="#421a20" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "cinema_red_seats" && (
            <g>
              {[0, 1, 2].map((r) => (
                <g key={r}>
                  {[0, 1, 2, 3, 4, 5, 6].map((c) => (
                    <rect key={c} x={W * (0.14 + c * 0.11) - camX * 0.4} y={H * (0.42 + r * 0.11)} width={76} height={62} rx={6} fill="#6e1a22" stroke="#14080a" strokeWidth={3} />
                  ))}
                </g>
              ))}
              <SignBox x={W * 0.72 - camX * 0.38} y={H * 0.18} w={170} h={38} text="HÀNG GHẾ G" bg="#8e2228" />
            </g>
          )}
          {env === "cinema_projector_room" && (
            <g>
              <rect x={W * 0.22 - camX * 0.38} y={H * 0.36} width={150} height={190} fill="#242830" stroke="#0c0e12" strokeWidth={4} />
              <circle cx={W * 0.25 - camX * 0.38} cy={H * 0.26} r={48} fill="#181c22" stroke="#0c0e12" strokeWidth={4} />
              <circle cx={W * 0.34 - camX * 0.38} cy={H * 0.26} r={48} fill="#181c22" stroke="#0c0e12" strokeWidth={4} />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="CUỘN PHIM 1996" l2="KHÔNG CÓ NGUỒN ĐIỆN" />}
            </g>
          )}
          {env === "cinema_cursed_screen" && (
            <g>
              <rect x={W * 0.18 - camX * 0.35} y={H * 0.12} width={W * 0.64} height={H * 0.46} fill="#d8d6c8" stroke="#14080a" strokeWidth={6} />
              <rect x={W * 0.45 - camX * 0.35} y={H * 0.22} width={W * 0.10} height={H * 0.36} fill="rgba(18, 22, 28, 0.85)" />
            </g>
          )}
        </g>
      );
    }
    if (env.startsWith("workshop_")) {
      return (
        <g>
          {env === "workshop_glass_partition" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={44} text="KHU ĐÚC THẠCH CAO" bg="#2d323a" fg="#e8dec8" />}
          {env === "workshop_roller_door" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="CỬA CUỐN KHO 13" bg="#7c2626" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#0c0f14" spill="rgba(210, 220, 235, 0.22)" leafCol="#353a42" slideMode renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "workshop_mannequin_floor" &&
            [0, 1, 2, 3].map((i) => {
              const mx = W * (0.16 + i * 0.20) - camX * 0.38;
              return (
                <g key={i}>
                  <rect x={mx - 18} y={H * 0.40} width={36} height={H * 0.22} rx={8} fill="#c8c2b4" />
                  <rect x={mx - 4} y={H * 0.62} width={8} height={H * 0.10} fill="#2b3036" />
                </g>
              );
            })}
          {env === "workshop_sculpt_table" && (
            <g>
              <rect x={W * 0.18 - camX * 0.38} y={H * 0.48} width={W * 0.52} height={H * 0.24} fill="#383430" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="KIỂM KHO: 12 -> 13" l2="MỘT BỨC TƯỢNG ĐANG THỞ" />}
            </g>
          )}
          {env === "workshop_storage_attic" && (
            <rect x={W * 0.20 - camX * 0.38} y={H * 0.24} width={W * 0.56} height={H * 0.48} fill="#1a1d22" />
          )}
        </g>
      );
    }
    if (env.startsWith("lighthouse_")) {
      return (
        <g>
          {env === "lighthouse_porthole_view" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={44} text="TRẠM ĐÈN ĐÁ ĐEN" bg="#1c3242" fg="#e8f2f8" />}
          {env === "lighthouse_iron_hatch" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="CỬA SẮT RA BỜ ĐÁ" bg="#223442" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#09141d" spill="rgba(170, 218, 248, 0.24)" leafCol="#4c5864" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "lighthouse_lantern_room" && (
            <g>
              <rect x={W * 0.42 - camX * 0.35} y={H * 0.18} width={W * 0.16} height={H * 0.24} fill="#f2c65e" />
              <polygon points={`${W * 0.50},${H * 0.30} ${W},${H * 0.08} ${W},${H * 0.52}`} fill="rgba(255, 222, 130, 0.20)" />
            </g>
          )}
          {env === "lighthouse_spiral_desk" && (
            <g>
              <rect x={W * 0.20 - camX * 0.38} y={H * 0.48} width={W * 0.48} height={H * 0.24} fill="#312922" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="NHẬT KÝ TÀU 1984" l2="CHÌM TẠI ĐÁ ĐEN" />}
            </g>
          )}
          {env === "lighthouse_sea_cave" && <rect x={W * 0.16 - camX * 0.35} y={H * 0.20} width={W * 0.68} height={H * 0.52} fill="#0e151c" />}
        </g>
      );
    }
    if (env.startsWith("barber_")) {
      return (
        <g>
          {env === "barber_shop_window" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={42} text="ĐÈN XOAY TỰ BẬT 0H15" bg="#7c2428" fs={15} />}
          {env === "barber_glass_door" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="CỬA KÍNH RA HẺM" bg="#24303a" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#0c121a" spill="rgba(255, 200, 128, 0.22)" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "barber_mirror_chairs" && (
            <g>
              {[0.22, 0.62].map((xr, idx) => (
                <g key={idx}>
                  <rect x={W * xr - camX * 0.38} y={H * 0.16} width={170} height={220} fill="#121c26" stroke="#6e5a38" strokeWidth={6} />
                  <rect x={W * xr + 30 - camX * 0.38} y={H * 0.48} width={110} height={H * 0.24} fill="#3a1e22" />
                </g>
              ))}
              <SignBox x={W * 0.24 - camX * 0.38} y={H * 0.10} w={130} h={32} text="GHẾ SỐ 01" bg="#8c2426" fs={15} />
            </g>
          )}
          {env === "barber_counter_drawer" && (
            <g>
              <rect x={W * 0.18 - camX * 0.38} y={H * 0.48} width={W * 0.50} height={H * 0.24} fill="#2f241c" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="SỔ CẮT TÓC 00:00" l2="KHÁCH KHÔNG CÓ GÁY" />}
            </g>
          )}
          {env === "barber_dark_backroom" && <rect x={W * 0.28 - camX * 0.38} y={H * 0.24} width={W * 0.42} height={H * 0.48} fill="#14181e" />}
        </g>
      );
    }
    if (env.startsWith("ferry_")) {
      return (
        <g>
          {env === "ferry_wheelhouse_window" && <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.22} w={220} h={44} text="BUỒNG LÁI PHÀ ĐÊM" bg="#1c3442" fg="#f2d896" />}
          {env === "ferry_cabin_door" && (
            <g>
              <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.24} w={210} h={44} text="HẦM MÁY · KHÓA" bg="#8a2424" />
              <DoorwaySvg sceneId={scene.id} dx={dx} dy={dy} dw={dw} dh={dh} W={W} H={H} p={p} t={t} doorOpen={scene.door_open} knockShake={knockShake} innerBg="#091218" spill="rgba(155, 225, 215, 0.24)" leafCol="#364450" renderDoorActors={renderDoorActors} />
            </g>
          )}
          {env === "ferry_engine_desk" && (
            <g>
              <rect x={W * 0.18 - camX * 0.38} y={H * 0.48} width={W * 0.48} height={H * 0.24} fill="#26323c" />
              {clue && <ClueCard cx={W * 0.70 - camX * 0.4} cy={H * 0.26} l1="SỔ BẾN NĂM 1998" l2="7 LÊN · CHỈ 6 BÓNG" />}
            </g>
          )}
          {env === "ferry_lower_hull" && <rect x={W * 0.24 - camX * 0.38} y={H * 0.22} width={W * 0.46} height={H * 0.50} fill="#121a20" />}
        </g>
      );
    }
    return null;
  };

  return (
    <g>
      {!isInterior ? (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
          <rect x={-160} y={H * 0.58} width={W + 320} height={H * 0.48} fill="#151c24" />
          {env.startsWith("weigh_") && (
            <g>
              <polygon points={`${W * 0.44 - camX * 0.4},${H * 0.58} ${W * 0.56 - camX * 0.4},${H * 0.58} ${W * 0.86 - camX * 0.75},${H} ${W * 0.14 - camX * 0.75},${H}`} fill="#222932" />
              <line x1={W * 0.5 - camX * 0.4} y1={H * 0.59} x2={W * 0.5 - camX * 0.75} y2={H} stroke="rgba(232, 198, 78, 0.5)" strokeWidth={4} strokeDasharray="24 22" />
              <rect x={W * 0.06 - camX * 0.45} y={H * 0.34} width={W * 0.24} height={H * 0.38} fill="#1c242d" stroke="#0a0e13" strokeWidth={4} />
              <rect x={W * 0.09 - camX * 0.45} y={H * 0.40} width={W * 0.14} height={H * 0.14} fill={isDawn ? "#2d3b46" : "#dca84e"} />
              <SignBox x={W * 0.08 - camX * 0.45} y={H * 0.26} w={220} h={38} text="TRẠM CÂN KM 18" bg="#9c2824" />
              {env === "weigh_scale_pad" && (
                <g>
                  <rect x={W * 0.32 - camX * 0.55} y={H * 0.68} width={W * 0.46} height={H * 0.14} fill="#2b343e" stroke="#d9a93b" strokeWidth={5} />
                  <SignBox x={W * 0.62 - camX * 0.4} y={H * 0.22} w={240} h={56} text={clue ? "18.462 KG · RỖNG" : "00.000 KG"} bg="#11161b" fg="#ff4a3d" fs={20} />
                </g>
              )}
            </g>
          )}
          {env.startsWith("laundry_") && (
            <g>
              <rect x={W * 0.14 - camX * 0.4} y={H * 0.16} width={W * 0.68} height={H * 0.56} fill="#1a242c" />
              <rect x={W * 0.20 - camX * 0.4} y={H * 0.28} width={W * 0.56} height={H * 0.32} fill={isDawn ? "#30424e" : "#56b5b0"} />
              <SignBox x={W * 0.34 - camX * 0.4} y={H * 0.17} w={290} h={44} text="GIẶT SẤY 24H · TỰ ĐỘNG" bg="#142a32" fg="#88f2e8" fs={18} />
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} cx={W * (0.29 + i * 0.12) - camX * 0.4} cy={H * 0.48} r={34} fill={i === 3 ? "#88222a" : "#18262e"} />
              ))}
            </g>
          )}
          {env.startsWith("flower_") && (
            <g>
              <rect x={W * 0.08 - camX * 0.4} y={H * 0.20} width={W * 0.48} height={H * 0.52} fill="#1a252e" />
              <SignBox x={W * 0.16 - camX * 0.4} y={H * 0.24} w={250} h={42} text="KHO LẠNH HOA TƯƠI -4°C" bg="#163344" fg="#bfefff" />
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={W * (0.62 + i * 0.08) - camX * 0.4} y={H * 0.54} width={48} height={90} fill="#d8d6cc" />
              ))}
            </g>
          )}
          {env.startsWith("pool_") && (
            <g>
              <rect x={W * 0.14 - camX * 0.4} y={H * 0.16} width={W * 0.72} height={H * 0.56} fill="#162630" stroke="#0b1218" strokeWidth={4} />
              <rect x={W * 0.34 - camX * 0.4} y={H * 0.34} width={W * 0.32} height={H * 0.38} fill={isDawn ? "#305264" : "#22687e"} />
              <SignBox x={W * 0.28 - camX * 0.4} y={H * 0.18} w={420} h={44} text="HỒ BƠI TRONG NHÀ · ĐÓNG CỬA 23H" bg="#143442" fg="#88f0fc" fs={17} />
            </g>
          )}
          {env.startsWith("cinema_") && (
            <g>
              <rect x={W * 0.18 - camX * 0.4} y={H * 0.14} width={W * 0.64} height={H * 0.58} fill="#22161c" />
              <SignBox x={W * 0.30 - camX * 0.4} y={H * 0.18} w={420} h={56} text="RẠP ĐẠI NAM · SUẤT 0H" bg="#d49c3d" fg="#181010" fs={22} />
              <rect x={W * 0.38 - camX * 0.4} y={H * 0.36} width={W * 0.24} height={H * 0.36} fill="#7a1c22" />
            </g>
          )}
          {env.startsWith("workshop_") && (
            <g>
              <rect x={W * 0.14 - camX * 0.4} y={H * 0.22} width={W * 0.56} height={H * 0.50} fill="#1d2229" />
              <SignBox x={W * 0.24 - camX * 0.4} y={H * 0.25} w={250} h={42} text="XƯỞNG MA-NƠ-CANH" bg="#2e353f" fg="#f0dec0" />
            </g>
          )}
          {env.startsWith("lighthouse_") && (
            <g>
              <rect x={W * 0.66 - camX * 0.4} y={H * 0.12} width={W * 0.16} height={H * 0.52} fill="#1c2228" />
              <rect x={W * 0.69 - camX * 0.4} y={H * 0.16} width={W * 0.10} height={42} fill="#f2c65e" />
            </g>
          )}
          {env.startsWith("barber_") && (
            <g>
              <rect x={W * 0.22 - camX * 0.4} y={H * 0.18} width={W * 0.52} height={H * 0.54} fill="#1b2026" />
              <rect x={W * 0.28 - camX * 0.4} y={H * 0.32} width={W * 0.26} height={H * 0.26} fill="#dca84e" />
              <rect x={W * 0.23 - camX * 0.4} y={H * 0.28} width={22} height={110} fill="#e8e6dc" />
              <rect x={W * 0.23 - camX * 0.4} y={H * 0.31} width={22} height={24} fill="#c93434" />
              <rect x={W * 0.23 - camX * 0.4} y={H * 0.41} width={22} height={24} fill="#2d5ca8" />
              <SignBox x={W * 0.30 - camX * 0.4} y={H * 0.20} w={260} h={40} text="TIỆM TÓC SAU 0 GIỜ" bg="#6e2226" />
            </g>
          )}
          {env.startsWith("ferry_") && (
            <g>
              <line x1={-160} y1={H * 0.54} x2={W + 160} y2={H * 0.54} stroke="#485460" strokeWidth={5} />
              {[0.08, 0.22, 0.36, 0.50, 0.64, 0.78, 0.92].map((xr, idx) => (
                <rect key={idx} x={W * xr - camX * 0.45} y={H * 0.54} width={12} height={H * 0.18} fill="#2d3640" />
              ))}
              <SignBox x={W * 0.22 - camX * 0.4} y={H * 0.28} w={250} h={42} text={env === "ferry_open_deck" ? "BOONG PHÀ · 7 KHÁCH" : "BẾN PHÀ SÔNG ĐỤC"} bg="#1e3242" fg="#f2dc98" />
            </g>
          )}
        </g>
      ) : (
        <g>
          <InteriorShell
            W={W}
            H={H}
            wallCol={
              crimson
                ? "#260b10"
                : env.startsWith("coldroom_")
                  ? "#1b2c38"
                  : env.startsWith("pool_")
                    ? "#152a36"
                    : env.startsWith("cinema_")
                      ? "#261217"
                      : "#1e262e"
            }
            dadoCol={crimson ? "#1a070b" : env.startsWith("pool_") ? "#0e1d26" : "#141a22"}
            floorCol={env.startsWith("cinema_") ? "#321116" : env.startsWith("pool_") ? "#182d38" : "#1b222a"}
            gridCol={env.startsWith("pool_") ? "rgba(95, 195, 225, 0.25)" : "rgba(10, 14, 18, 0.48)"}
            camX={camX}
          />
          {windowRect && (
            <g>
              <g clipPath={`url(#winClip-${scene.id})`}>
                <ThemedExteriorWindowScene
                  env={env}
                  x={windowRect.x}
                  y={windowRect.y}
                  w={windowRect.w}
                  h={windowRect.h}
                  t={t}
                  crimson={crimson}
                />
                {renderWindowActors && renderWindowActors()}
                {/* Wet glass tint + diagonal glare over exterior & behind_window actor */}
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="rgba(16, 30, 44, 0.22)" />
                <polygon
                  points={`${windowRect.x + windowRect.w * 0.12},${windowRect.y} ${windowRect.x + windowRect.w * 0.28},${windowRect.y} ${windowRect.x + windowRect.w * 0.06},${windowRect.y + windowRect.h} ${windowRect.x - windowRect.w * 0.08},${windowRect.y + windowRect.h}`}
                  fill="rgba(210, 238, 255, 0.09)"
                />
              </g>
              {/* Cross-mullions, thick outer window frame & projecting bottom window sill ledge */}
              <line x1={windowRect.x + windowRect.w * 0.5} y1={windowRect.y} x2={windowRect.x + windowRect.w * 0.5} y2={windowRect.y + windowRect.h} stroke="#0d1217" strokeWidth={5} />
              <line x1={windowRect.x} y1={windowRect.y + windowRect.h * 0.5} x2={windowRect.x + windowRect.w} y2={windowRect.y + windowRect.h * 0.5} stroke="#0d1217" strokeWidth={4} />
              <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="none" stroke="#0d1217" strokeWidth={9} />
              <rect x={windowRect.x - 10} y={windowRect.y + windowRect.h - 4} width={windowRect.w + 20} height={14} fill="#182028" stroke="#090d11" strokeWidth={3} />
            </g>
          )}
          {renderInteriorExtras()}
        </g>
      )}
    </g>
  );
};
