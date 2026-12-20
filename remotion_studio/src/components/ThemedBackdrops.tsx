import React from "react";
import type { SceneSpec } from "../types";
import type { WindowRect } from "./backdrops/shared";
import {
  LaundromatBackdrop,
  LaundromatTitleSkyline,
  WeighStationBackdrop,
  WeighStationTitleSkyline,
} from "./backdrops/theme01_02";
import {
  BasementB4Backdrop,
  BasementB4TitleSkyline,
  ColdFlowerVaultBackdrop,
  ColdFlowerVaultTitleSkyline,
} from "./backdrops/theme03_04";
import {
  CinemaTitleSkyline,
  MidnightCinemaBackdrop,
  NightPoolBackdrop,
  PoolTitleSkyline,
} from "./backdrops/theme05_06";
import {
  LighthouseBackdrop,
  LighthouseTitleSkyline,
  MannequinWorkshopBackdrop,
  WorkshopTitleSkyline,
} from "./backdrops/theme07_08";
import {
  BarbershopTitleSkyline,
  MidnightBarbershopBackdrop,
  RiverFerryBackdrop,
  RiverFerryTitleSkyline,
} from "./backdrops/theme09_10";
import {
  SchoolHorrorBackdrop,
  SchoolHorrorTitleSkyline,
  ZombieLockdownBackdrop,
  ZombieLockdownTitleSkyline,
} from "./backdrops/s2_theme01_02";
import {
  MimicCabinBackdrop,
  MimicCabinTitleSkyline,
  VillageFolkloreBackdrop,
  VillageFolkloreTitleSkyline,
} from "./backdrops/s2_theme03_04";
import {
  AnalogLivestreamBackdrop,
  AnalogLivestreamTitleSkyline,
  CaveCryptidBackdrop,
  CaveCryptidTitleSkyline,
} from "./backdrops/s2_theme05_06";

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
  // Season 2: 6 diverse horror sub-genres (60 brand-new environments)
  "zmb_quarantine_street", "zmb_lobby_window", "zmb_stairwell_door", "zmb_flooded_stairs", "zmb_dark_corridor", "zmb_apt_livingroom", "zmb_pharmacy_room", "zmb_radio_booth", "zmb_rooftop_storm", "zmb_dawn_evac_road",
  "sch_rainy_gate", "sch_guard_window", "sch_classroom_door", "sch_classroom_12a3", "sch_empty_hallway", "sch_biology_lab", "sch_old_library", "sch_restroom_mirror", "sch_bell_tower", "sch_dawn_courtyard",
  "flk_village_gate", "flk_ancestral_window", "flk_wooden_door", "flk_altar_hall", "flk_mud_kitchen", "flk_stone_well", "flk_communal_yard", "flk_bamboo_dike", "flk_abandoned_shrine", "flk_dawn_paddy",
  "mim_storm_trail", "mim_living_window", "mim_cabin_door", "mim_fireplace_hall", "mim_dark_kitchen", "mim_upper_hallway", "mim_bedroom_mirror", "mim_cellar_trap", "mim_woodshed_storm", "mim_dawn_hilltop",
  "anl_mansion_gate", "anl_parlor_window", "anl_foyer_door", "anl_grand_staircase", "anl_draped_salon", "anl_portrait_hall", "anl_vhs_archive", "anl_doll_attic", "anl_wine_cellar", "anl_dawn_garden",
  "cav_misty_jungle", "cav_camp_tent", "cav_mouth_arch", "cav_crystal_window", "cav_narrow_tunnel", "cav_glowing_lake", "cav_ancient_tombs", "cav_collapsed_shaft", "cav_cliff_slide", "cav_dawn_exit",
]);

// Matches continuity_rules.py (exterior vs interior): b4_ramp_entrance is exterior rainy courtyard ramp
export const THEMED_INTERIOR_SET = new Set([
  "weigh_booth_window", "weigh_booth_entry", "weigh_control_console", "weigh_truck_cargo",
  "laundry_glass_front", "laundry_door_entry", "laundry_washer_row", "laundry_folding_counter", "laundry_back_boiler",
  "b4_guard_booth_window", "b4_barrier_gate", "b4_pillar_corridor", "b4_elevator_lobby", "b4_phantom_level_b5",
  "coldroom_viewport", "coldroom_heavy_door", "coldroom_aisle_shelves", "coldroom_packing_desk", "coldroom_deep_freezer",
  "pool_office_window", "pool_locker_door", "pool_lane_six", "pool_pump_console", "pool_deep_drain",
  "cinema_projection_glass", "cinema_auditorium_door", "cinema_red_seats", "cinema_projector_room", "cinema_cursed_screen",
  "workshop_glass_partition", "workshop_roller_door", "workshop_mannequin_floor", "workshop_sculpt_table", "workshop_storage_attic",
  "lighthouse_porthole_view", "lighthouse_iron_hatch", "lighthouse_lantern_room", "lighthouse_spiral_desk", "lighthouse_sea_cave",
  "barber_shop_window", "barber_glass_door", "barber_mirror_chairs", "barber_counter_drawer", "barber_dark_backroom",
  "ferry_wheelhouse_window", "ferry_cabin_door", "ferry_engine_desk", "ferry_lower_hull",
  // Season 2 interiors
  "zmb_lobby_window", "zmb_stairwell_door", "zmb_flooded_stairs", "zmb_dark_corridor", "zmb_apt_livingroom", "zmb_pharmacy_room", "zmb_radio_booth",
  "sch_guard_window", "sch_classroom_door", "sch_classroom_12a3", "sch_empty_hallway", "sch_biology_lab", "sch_old_library", "sch_restroom_mirror", "sch_bell_tower",
  "flk_ancestral_window", "flk_wooden_door", "flk_altar_hall", "flk_mud_kitchen", "flk_abandoned_shrine",
  "mim_living_window", "mim_cabin_door", "mim_fireplace_hall", "mim_dark_kitchen", "mim_upper_hallway", "mim_bedroom_mirror", "mim_cellar_trap",
  "anl_parlor_window", "anl_foyer_door", "anl_grand_staircase", "anl_draped_salon", "anl_portrait_hall", "anl_vhs_archive", "anl_doll_attic", "anl_wine_cellar",
  "cav_crystal_window", "cav_mouth_arch", "cav_narrow_tunnel", "cav_glowing_lake", "cav_ancient_tombs", "cav_collapsed_shaft",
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
  // Season 2 windows
  "zmb_lobby_window",
  "sch_guard_window",
  "flk_ancestral_window",
  "mim_living_window",
  "anl_parlor_window",
  "cav_crystal_window",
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
  // Season 2 doors
  "zmb_stairwell_door",
  "sch_classroom_door",
  "flk_wooden_door",
  "mim_cabin_door",
  "anl_foyer_door",
  "cav_mouth_arch",
]);

export function getThemedLayoutSpec(env: string, W: number, H: number, camX = 0) {
  let windowRect: WindowRect | null = null;
  if (THEMED_WINDOW_SET.has(env)) {
    const ox = camX * 0.34;
    if (env === "lighthouse_porthole_view") {
      const d = Math.min(W * 0.34, H * 0.40);
      windowRect = { x: W * 0.10 - ox, y: H * 0.15, w: d, h: d, shape: "circle" };
    } else if (env === "barber_shop_window" || env === "anl_parlor_window") {
      windowRect = { x: W * 0.08 - ox, y: H * 0.15, w: W * 0.34, h: H * 0.40, shape: "arch" };
    } else if (env === "coldroom_viewport") {
      windowRect = { x: W * 0.11 - ox, y: H * 0.17, w: W * 0.28, h: H * 0.34, shape: "rect", rx: 16 };
    } else if (env === "cinema_projection_glass") {
      windowRect = { x: W * 0.07 - ox, y: H * 0.18, w: W * 0.38, h: H * 0.33, shape: "rect", rx: 4 };
    } else if (env === "laundry_glass_front") {
      windowRect = { x: W * 0.06 - ox, y: H * 0.14, w: W * 0.38, h: H * 0.41, shape: "rect", rx: 2 };
    } else if (env === "pool_office_window") {
      windowRect = { x: W * 0.06 - ox, y: H * 0.15, w: W * 0.40, h: H * 0.37, shape: "rect", rx: 4 };
    } else if (env === "ferry_wheelhouse_window") {
      windowRect = { x: W * 0.06 - ox, y: H * 0.15, w: W * 0.39, h: H * 0.36, shape: "rect", rx: 8 };
    } else if (env === "workshop_glass_partition") {
      windowRect = { x: W * 0.07 - ox, y: H * 0.14, w: W * 0.36, h: H * 0.40, shape: "rect", rx: 0 };
    } else if (env === "weigh_booth_window") {
      windowRect = { x: W * 0.07 - ox, y: H * 0.16, w: W * 0.36, h: H * 0.36, shape: "rect", rx: 4 };
    } else {
      windowRect = { x: W * 0.08 - ox, y: H * 0.16, w: W * 0.34, h: H * 0.36, shape: "rect", rx: 2 };
    }
  }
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
  if (env.startsWith("coldroom_") || env.startsWith("flower_")) return "rgba(165, 232, 255, 0.50)";
  if (env.startsWith("pool_")) return "rgba(115, 230, 250, 0.48)";
  if (env.startsWith("laundry_")) return "rgba(130, 240, 232, 0.48)";
  if (env.startsWith("cinema_")) return "rgba(255, 178, 128, 0.48)";
  if (env.startsWith("barber_") || env.startsWith("workshop_")) return "rgba(255, 212, 140, 0.48)";
  if (env.startsWith("b4_")) return "rgba(222, 232, 165, 0.44)";
  if (env.startsWith("lighthouse_") || env.startsWith("ferry_")) return "rgba(175, 218, 245, 0.46)";
  if (env.startsWith("zmb_")) return "rgba(165, 224, 175, 0.46)";
  if (env.startsWith("sch_")) return "rgba(218, 232, 172, 0.46)";
  if (env.startsWith("flk_")) return "rgba(255, 168, 92, 0.50)";
  if (env.startsWith("mim_")) return "rgba(255, 198, 126, 0.48)";
  if (env.startsWith("anl_")) return "rgba(182, 165, 245, 0.48)";
  if (env.startsWith("cav_")) return "rgba(110, 242, 226, 0.48)";
  if (env.endsWith("_dawn") || env.includes("_dawn_")) return "rgba(255, 220, 175, 0.48)";
  return "rgba(255, 210, 138, 0.46)";
}

export const ThemedTitleSkyline: React.FC<{ titleTheme: string; W: number; H: number }> = ({ titleTheme, W, H }) => {
  switch (titleTheme) {
    case "weigh_station":
      return <WeighStationTitleSkyline W={W} H={H} />;
    case "laundromat_24h":
      return <LaundromatTitleSkyline W={W} H={H} />;
    case "basement_b4":
      return <BasementB4TitleSkyline W={W} H={H} />;
    case "cold_flower_vault":
      return <ColdFlowerVaultTitleSkyline W={W} H={H} />;
    case "night_swimming_pool":
      return <PoolTitleSkyline W={W} H={H} />;
    case "midnight_cinema":
      return <CinemaTitleSkyline W={W} H={H} />;
    case "mannequin_workshop":
      return <WorkshopTitleSkyline W={W} H={H} />;
    case "black_rock_lighthouse":
      return <LighthouseTitleSkyline W={W} H={H} />;
    case "midnight_barbershop":
      return <BarbershopTitleSkyline W={W} H={H} />;
    case "foggy_river_ferry":
      return <RiverFerryTitleSkyline W={W} H={H} />;
    case "zombie_lockdown":
      return <ZombieLockdownTitleSkyline W={W} H={H} />;
    case "school_horror":
      return <SchoolHorrorTitleSkyline W={W} H={H} />;
    case "village_folklore":
      return <VillageFolkloreTitleSkyline W={W} H={H} />;
    case "mimic_cabin":
      return <MimicCabinTitleSkyline W={W} H={H} />;
    case "analog_livestream":
      return <AnalogLivestreamTitleSkyline W={W} H={H} />;
    case "cave_cryptid":
      return <CaveCryptidTitleSkyline W={W} H={H} />;
    default:
      return null;
  }
};

export const ThemedBackdropLayer: React.FC<{
  scene: SceneSpec;
  W: number;
  H: number;
  camX: number;
  p: number;
  t?: number;
  windowRect: WindowRect | null;
  renderWindowActors?: () => React.ReactNode;
  renderDoorActors?: () => React.ReactNode;
}> = ({ scene, W, H, camX, p, t = 0, windowRect, renderWindowActors, renderDoorActors }) => {
  const env = scene.environment;
  const crimson = Boolean(scene.crimson_twist);
  const clue = Boolean(scene.clue_revealed);
  const isDawn = env.endsWith("_dawn") || env.includes("_dawn_");
  const knockShake = Boolean(scene.sfx && (scene.sfx.startsWith("knock") || scene.sfx === "stinger" || scene.sfx === "creak"));

  const common = {
    scene,
    W,
    H,
    camX,
    p,
    t,
    crimson,
    clue,
    isDawn,
    knockShake,
    windowRect,
    renderWindowActors,
    renderDoorActors,
  };

  if (env.startsWith("weigh_")) return <WeighStationBackdrop {...common} />;
  if (env.startsWith("laundry_")) return <LaundromatBackdrop {...common} />;
  if (env.startsWith("b4_")) return <BasementB4Backdrop {...common} />;
  if (env.startsWith("flower_") || env.startsWith("coldroom_")) return <ColdFlowerVaultBackdrop {...common} />;
  if (env.startsWith("pool_")) return <NightPoolBackdrop {...common} />;
  if (env.startsWith("cinema_")) return <MidnightCinemaBackdrop {...common} />;
  if (env.startsWith("workshop_")) return <MannequinWorkshopBackdrop {...common} />;
  if (env.startsWith("lighthouse_")) return <LighthouseBackdrop {...common} />;
  if (env.startsWith("barber_")) return <MidnightBarbershopBackdrop {...common} />;
  if (env.startsWith("ferry_")) return <RiverFerryBackdrop {...common} />;
  if (env.startsWith("zmb_")) return <ZombieLockdownBackdrop {...common} />;
  if (env.startsWith("sch_")) return <SchoolHorrorBackdrop {...common} />;
  if (env.startsWith("flk_")) return <VillageFolkloreBackdrop {...common} />;
  if (env.startsWith("mim_")) return <MimicCabinBackdrop {...common} />;
  if (env.startsWith("anl_")) return <AnalogLivestreamBackdrop {...common} />;
  if (env.startsWith("cav_")) return <CaveCryptidBackdrop {...common} />;
  return null;
};
