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

const FONT = '"Segoe UI", "Noto Sans", sans-serif';

export function getThemedLayoutSpec(env: string, W: number, H: number, camX = 0) {
  if (THEMED_WINDOW_SET.has(env)) {
    return {
      env,
      footY: H * 0.855,
      behindDesk: false,
      windowRect: { x: W * 0.08 - camX * 0.34, y: H * 0.16, w: W * 0.34, h: H * 0.38 },
      isTitleCard: false,
    };
  }
  return { env, footY: H * 0.855, behindDesk: false, windowRect: null, isTitleCard: false };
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
    <rect x={cx - 105} y={cy - 42} width={210} height={84} fill="#181414" stroke="#e06c48" strokeWidth={2.8} />
    <text x={cx} y={cy - 10} textAnchor="middle" fill="#f2c278" fontSize={14} fontWeight={700} fontFamily={FONT}>
      {l1}
    </text>
    <text x={cx} y={cy + 20} textAnchor="middle" fill="#ff7868" fontSize={14} fontWeight={700} fontFamily={FONT}>
      {l2}
    </text>
  </g>
);

const InteriorShell: React.FC<{ W: number; H: number; wallCol: string; dadoCol: string; floorCol: string; camX: number }> = ({
  W, H, wallCol, dadoCol, floorCol, camX,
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
        stroke="rgba(10, 14, 18, 0.48)"
        strokeWidth={2}
      />
    ))}
  </g>
);

const DoorwaySvg: React.FC<{ dx: number; dy: number; dw: number; dh: number; p: number; doorOpen?: string; innerBg: string; spill: string; leafCol?: string }> = ({
  dx, dy, dw, dh, p, doorOpen = "closed", innerBg, spill, leafCol = "#2c353f",
}) => {
  const openAmt = doorOpen === "open" ? 1 : doorOpen === "opening" ? Math.min(1, p * 2.2) : 0;
  const slideX = dx + dw * 0.84 * openAmt;
  const lw = Math.max(24, dw * (1 - openAmt * 0.84));
  return (
    <g>
      <rect x={dx} y={dy} width={dw} height={dh} fill={innerBg} />
      {openAmt > 0.05 && (
        <polygon
          points={`${dx},${dy + dh} ${dx + dw * Math.max(0.25, openAmt)},${dy + dh} ${dx + dw + 140},${dy + dh + 320} ${dx - 220 * openAmt},${dy + dh + 320}`}
          fill={spill}
        />
      )}
      <rect x={slideX} y={dy} width={lw} height={dh} fill={leafCol} stroke="#0b0e12" strokeWidth={4} />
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
          <rect x={W * 0.28} y={horY - 78} width={W * 0.32} height={74} fill="#121a22" />
          <rect x={W * 0.42} y={horY - 115} width={110} height={12} fill="#e84a3c" />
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
          <rect x={W * 0.46} y={horY - 135} width={92} height={22} fill="#e05248" />
        </g>
      )}
      {titleTheme === "cold_flower_vault" && (
        <g>
          <rect x={W * 0.16} y={horY - 140} width={W * 0.68} height={140} fill="#121d24" />
          <rect x={W * 0.42} y={horY - 102} width={W * 0.16} height={48} fill="#88d4ec" />
        </g>
      )}
      {titleTheme === "night_swimming_pool" && (
        <g>
          <rect x={W * 0.14} y={horY - 150} width={W * 0.72} height={150} fill="#0e1d26" />
          <rect x={W * 0.22} y={horY - 36} width={W * 0.56} height={36} fill="#145b70" />
          <rect x={W * 0.48} y={horY - 126} width={38} height={18} fill="#d93a32" />
        </g>
      )}
      {titleTheme === "midnight_cinema" && (
        <g>
          <rect x={W * 0.24} y={horY - 175} width={W * 0.52} height={175} fill="#1a141c" />
          <rect x={W * 0.28} y={horY - 125} width={W * 0.44} height={34} fill="#e2b254" />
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
        </g>
      )}
      {titleTheme === "foggy_river_ferry" && (
        <g>
          <rect x={W * 0.18} y={horY - 48} width={W * 0.56} height={40} fill="#16212a" />
          <rect x={W * 0.41} y={horY - 92} width={48} height={22} fill="#ecc064" />
        </g>
      )}
    </g>
  );
};

export const ThemedBackdropLayer: React.FC<{
  scene: SceneSpec;
  W: number;
  H: number;
  camX: number;
  p: number;
  windowRect: { x: number; y: number; w: number; h: number } | null;
  renderWindowActors?: () => React.ReactNode;
}> = ({ scene, W, H, camX, p, windowRect, renderWindowActors }) => {
  const env = scene.environment;
  const crimson = Boolean(scene.crimson_twist);
  const clue = Boolean(scene.clue_revealed);
  const isDawn = env.endsWith("_dawn") || env.includes("_dawn_");
  const isInterior = THEMED_INTERIOR_SET.has(env);
  const Wx = windowRect ? windowRect.x : W * 0.08 - camX * 0.34;
  const Wy = windowRect ? windowRect.y : H * 0.16;
  const Ww = windowRect ? windowRect.w : W * 0.34;
  const Wh = windowRect ? windowRect.h : H * 0.38;

  return (
    <g>
      {!isInterior ? (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
          <rect x={-160} y={H * 0.58} width={W + 320} height={H * 0.48} fill="#192128" />
          {env.startsWith("weigh_") && <SignBox x={W * 0.12 - camX * 0.4} y={H * 0.28} w={230} h={42} text={env === "weigh_scale_pad" && clue ? "18.400 KG · RỖNG" : "TRẠM CÂN KM 18"} bg="#9c2824" />}
          {env.startsWith("laundry_") && <SignBox x={W * 0.34 - camX * 0.4} y={H * 0.18} w={290} h={44} text="GIẶT SẤY 24H · TỰ ĐỘNG" bg="#142a32" fg="#88f2e8" />}
          {env.startsWith("flower_") && <SignBox x={W * 0.16 - camX * 0.4} y={H * 0.24} w={250} h={42} text="KHO LẠNH HOA TƯƠI -4°C" bg="#163344" fg="#bfefff" />}
          {env.startsWith("pool_") && <SignBox x={W * 0.28 - camX * 0.4} y={H * 0.18} w={360} h={44} text="HỒ BƠI ĐÊM · LÀN 6" bg="#143442" fg="#88f0fc" />}
          {env.startsWith("cinema_") && <SignBox x={W * 0.30 - camX * 0.4} y={H * 0.18} w={420} h={54} text="RẠP ĐẠI NAM · SUẤT 0H" bg="#d49c3d" fg="#181010" fs={21} />}
          {env.startsWith("workshop_") && <SignBox x={W * 0.24 - camX * 0.4} y={H * 0.25} w={250} h={42} text="XƯỞNG MA-NƠ-CANH" bg="#2e353f" fg="#f0dec0" />}
          {env.startsWith("lighthouse_") && <rect x={W * 0.66 - camX * 0.4} y={H * 0.12} width={W * 0.16} height={H * 0.50} fill="#1c2228" />}
          {env.startsWith("barber_") && <SignBox x={W * 0.30 - camX * 0.4} y={H * 0.20} w={260} h={40} text="TIỆM TÓC SAU 0 GIỜ" bg="#6e2226" />}
          {env.startsWith("ferry_") && <SignBox x={W * 0.22 - camX * 0.4} y={H * 0.28} w={250} h={42} text={env === "ferry_open_deck" ? "BOONG PHÀ · 7 KHÁCH" : "BẾN PHÀ SÔNG ĐỤC"} bg="#1e3242" fg="#f2dc98" />}
        </g>
      ) : (
        <g>
          <InteriorShell
            W={W}
            H={H}
            wallCol={crimson ? "#260b10" : env.startsWith("coldroom_") ? "#1b2c38" : env.startsWith("cinema_") ? "#261217" : "#1e262e"}
            dadoCol={crimson ? "#1a070b" : "#141a22"}
            floorCol={env.startsWith("cinema_") ? "#321116" : "#1b222a"}
            camX={camX}
          />
          {windowRect && (
            <g>
              <g clipPath={`url(#winClip-${scene.id})`}>
                <rect x={Wx} y={Wy} width={Ww} height={Wh} fill="#08121c" />
                {renderWindowActors && renderWindowActors()}
              </g>
              <rect x={Wx} y={Wy} width={Ww} height={Wh} fill="none" stroke="#0d1217" strokeWidth={8} />
            </g>
          )}
          {(env.endsWith("_entry") || env.endsWith("_door") || env.endsWith("_gate") || env.endsWith("_hatch")) && (
            <DoorwaySvg
              dx={W * 0.54 - camX * 0.4}
              dy={H * 0.14}
              dw={W * 0.26}
              dh={H * 0.58}
              p={p}
              doorOpen={scene.door_open}
              innerBg="#080e14"
              spill="rgba(165, 225, 240, 0.22)"
            />
          )}
          {clue && (
            <ClueCard
              cx={W * 0.70 - camX * 0.4}
              cy={H * 0.28}
              l1="HỒ SƠ BẤT THƯỜNG"
              l2={scene.environment.toUpperCase()}
            />
          )}
        </g>
      )}
    </g>
  );
};
