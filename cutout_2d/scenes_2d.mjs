/**
 * Multi-layer 2D/2.5D Flat-Vector Vietnamese Horror Environments (v9 Studio Engine)
 * Delegates 10 bespoke story themes (70 envs) cleanly to ./themed_scenes_2d.mjs.
 */

import {
  THEMED_ENVIRONMENTS,
  THEMED_INTERIOR_ENVS,
  getThemedLayoutSpec,
  getThemedRimColor,
  drawThemedTitleSkyline,
  drawThemedExteriorBehindWindow,
  drawThemedBackground,
  drawThemedDoorLeafOverlay,
} from "./themed_scenes_2d.mjs";

export const VALID_ENVIRONMENTS = new Set([
  "intro_title_card",
  "misty_pine_pass",
  "exterior_porch_rain",
  "window_peek_inside",
  "door_opening_entry",
  "guard_post_interior",
  "guard_post_desk",
  "guard_post_bedroom_door",
  "guard_post_clock_wall",
  "guard_post_floor_dry",
  "guard_post_storm_breach",
  "mountain_ravine_storm",
  "dawn_memorial_pass",
  "station_ticket_hall",
  "rainy_station_platform",
  "train_carriage_interior",
  "train_vestibule_door",
  "train_ghost_carriage",
  "railway_cliff_storm",
  "dawn_coastal_station",
  "guard_post_door_porch",
  "graveyard_shack",
  "interior_beam",
  "village_bamboo_road",
  "foggy_alley",
  "boarding_hallway",
  "night_bedroom",
  // 10 bespoke isolated themes (70 additional envs)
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
  // Season 2: 6 diverse non-rule horror worlds (60 brand-new unique environments)
  "zmb_quarantine_street", "zmb_lobby_window", "zmb_stairwell_door", "zmb_flooded_stairs", "zmb_dark_corridor", "zmb_apt_livingroom", "zmb_pharmacy_room", "zmb_radio_booth", "zmb_rooftop_storm", "zmb_dawn_evac_road",
  "sch_rainy_gate", "sch_guard_window", "sch_classroom_door", "sch_classroom_12a3", "sch_empty_hallway", "sch_biology_lab", "sch_old_library", "sch_restroom_mirror", "sch_bell_tower", "sch_dawn_courtyard",
  "flk_village_gate", "flk_ancestral_window", "flk_wooden_door", "flk_altar_hall", "flk_mud_kitchen", "flk_stone_well", "flk_communal_yard", "flk_bamboo_dike", "flk_abandoned_shrine", "flk_dawn_paddy",
  "mim_storm_trail", "mim_living_window", "mim_cabin_door", "mim_fireplace_hall", "mim_dark_kitchen", "mim_upper_hallway", "mim_bedroom_mirror", "mim_cellar_trap", "mim_woodshed_storm", "mim_dawn_hilltop",
  "anl_mansion_gate", "anl_parlor_window", "anl_foyer_door", "anl_grand_staircase", "anl_draped_salon", "anl_portrait_hall", "anl_vhs_archive", "anl_doll_attic", "anl_wine_cellar", "anl_dawn_garden",
  "cav_misty_jungle", "cav_camp_tent", "cav_mouth_arch", "cav_crystal_window", "cav_narrow_tunnel", "cav_glowing_lake", "cav_ancient_tombs", "cav_collapsed_shaft", "cav_cliff_slide", "cav_dawn_exit",
]);

function _clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function _smoothstep(x) {
  const t = _clamp01(x);
  return t * t * (3 - 2 * t);
}

function _normalizeEnv(env) {
  return env === "guard_post_door_porch" ? "window_peek_inside" : (env || "misty_pine_pass");
}

function _isInteriorEnv(env) {
  const e = _normalizeEnv(env);
  if (THEMED_INTERIOR_ENVS.has(e)) return true;
  return (
    e === "window_peek_inside" ||
    e === "door_opening_entry" ||
    e === "guard_post_interior" ||
    e === "guard_post_desk" ||
    e === "guard_post_bedroom_door" ||
    e === "guard_post_clock_wall" ||
    e === "guard_post_floor_dry" ||
    e === "guard_post_storm_breach" ||
    e === "station_ticket_hall" ||
    e === "train_carriage_interior" ||
    e === "train_vestibule_door" ||
    e === "train_ghost_carriage" ||
    e === "interior_beam" ||
    e === "boarding_hallway" ||
    e === "night_bedroom"
  );
}

export function getSceneLayoutSpec(sceneSpec, W, H, cam = { x: 0, y: 0 }) {
  const env = _normalizeEnv(sceneSpec && sceneSpec.environment);
  if (THEMED_ENVIRONMENTS.has(env)) return getThemedLayoutSpec(env, W, H, cam);
  const px = cam ? cam.x : 0;
  if (env === "intro_title_card") {
    return { env, footY: H * 0.86, behindDesk: false, windowRect: null, isTitleCard: true };
  }
  if (env === "window_peek_inside") {
    return {
      env,
      footY: H * 0.855,
      behindDesk: false,
      windowRect: { x: W * 0.08 - px * 0.35, y: H * 0.16, w: W * 0.32, h: H * 0.40 },
      isTitleCard: false,
    };
  }
  if (env === "train_carriage_interior") {
    return {
      env,
      footY: H * 0.855,
      behindDesk: false,
      windowRect: { x: W * 0.08 - px * 0.32, y: H * 0.18, w: W * 0.36, h: H * 0.36 },
      isTitleCard: false,
    };
  }
  if (env === "guard_post_desk") {
    return { env, footY: H * 0.86, behindDesk: true, deskY: H * 0.72, windowRect: null, isTitleCard: false };
  }
  if (env === "guard_post_floor_dry") {
    return { env, footY: H * 0.875, behindDesk: false, windowRect: null, isTitleCard: false };
  }
  if (env === "mountain_ravine_storm" || env === "railway_cliff_storm") {
    return { env, footY: H * 0.86, behindDesk: false, windowRect: null, isTitleCard: false };
  }
  return { env, footY: H * 0.855, behindDesk: false, windowRect: null, doorRect: null, isTitleCard: false };
}

export function getSceneRimColor(sceneSpec) {
  if (sceneSpec && sceneSpec.crimson_twist) {
    return "rgba(255, 78, 78, 0.58)";
  }
  const env = _normalizeEnv(sceneSpec && sceneSpec.environment);
  if (THEMED_ENVIRONMENTS.has(env)) return getThemedRimColor(env, Boolean(sceneSpec && sceneSpec.crimson_twist));
  if (env === "exterior_porch_rain" || env === "rainy_station_platform" || env === "station_ticket_hall") {
    return "rgba(182, 214, 246, 0.48)";
  }
  if (env === "train_carriage_interior" || env === "train_vestibule_door") {
    return "rgba(195, 224, 244, 0.44)";
  }
  if (_isInteriorEnv(env) && env !== "boarding_hallway" && env !== "night_bedroom" && env !== "train_ghost_carriage") {
    return "rgba(255, 212, 138, 0.48)";
  }
  if (env === "train_ghost_carriage") {
    return "rgba(155, 224, 200, 0.44)";
  }
  if (env === "dawn_memorial_pass" || env === "dawn_coastal_station") {
    return "rgba(255, 218, 175, 0.46)";
  }
  if (env === "foggy_alley") {
    return "rgba(255, 198, 118, 0.42)";
  }
  if (env === "boarding_hallway") {
    return "rgba(175, 232, 210, 0.40)";
  }
  return "rgba(155, 205, 245, 0.44)";
}

function _drawStars(ctx, W, H, t, camX, count = 45) {
  for (let i = 0; i < count; i++) {
    const sx = (((i * 397.7) % W) - camX * 0.08 + W) % W;
    const sy = ((i * 193.3) % (H * 0.46));
    const twinkle = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.7));
    ctx.fillStyle = `rgba(220, 232, 248, ${twinkle.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
    ctx.fill();
  }
}

function _drawSoftClouds(ctx, W, H, t, camX) {
  const drift = (t * 8) % (W + 400);
  const clouds = [
    [W * 0.36 + drift * 0.2 - camX * 0.12, H * 0.18, W * 0.26, H * 0.11, 0.16],
    [W * 0.72 - drift * 0.15 - camX * 0.12, H * 0.15, W * 0.28, H * 0.13, 0.22],
    [W * 0.15 + drift * 0.1 - camX * 0.10, H * 0.24, W * 0.20, H * 0.08, 0.12],
  ];
  for (const [cx, cy, rx, ry, alpha] of clouds) {
    const g = ctx.createRadialGradient(0, 0, ry * 0.1, 0, 0, rx);
    g.addColorStop(0, `rgba(170, 192, 212, ${alpha})`);
    g.addColorStop(0.55, `rgba(170, 192, 212, ${(alpha * 0.35).toFixed(3)})`);
    g.addColorStop(1, "rgba(170, 192, 212, 0)");
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }
}

function _drawBambooCluster(ctx, baseX, baseY, height, scale, t, seed) {
  const stalks = [-2, -1, 0, 1, 2];
  ctx.strokeStyle = "rgba(38, 44, 34, 0.85)";
  for (const idx of stalks) {
    const sway = Math.sin(t * 1.15 + seed + idx * 0.8) * 10 * scale;
    const x0 = baseX + idx * 14 * scale;
    const tipX = baseX + idx * 52 * scale + sway;
    const tipY = baseY - height * (0.88 + ((idx + 3) % 2) * 0.12);
    ctx.lineWidth = 4.2 * scale;
    ctx.beginPath();
    ctx.moveTo(x0, baseY);
    ctx.quadraticCurveTo(x0 + idx * 18 * scale, baseY - height * 0.55, tipX, tipY);
    ctx.stroke();

    // Bamboo leaf fans along upper stem
    ctx.fillStyle = "rgba(34, 40, 30, 0.86)";
    for (let k = 0.45; k <= 0.96; k += 0.17) {
      const lx = x0 + (tipX - x0) * k;
      const ly = baseY + (tipY - baseY) * k;
      for (const ang of [-0.9, -0.4, 0.4, 0.9]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang + idx * 0.15 + sway * 0.008);
        ctx.beginPath();
        ctx.ellipse(16 * scale, 0, 18 * scale, 3.6 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}

function _drawTombstone(ctx, x, y, s, withIncense = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Earth mound
  ctx.beginPath();
  ctx.ellipse(0, 14, 52, 16, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = "#1c2219";
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = "#111410";
  ctx.stroke();

  // Stone base slab + stele
  ctx.beginPath();
  ctx.roundRect(-30, 4, 60, 12, 3);
  ctx.fillStyle = "#343b37";
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.lineTo(-20, -44);
  ctx.arc(0, -44, 20, Math.PI, 0);
  ctx.lineTo(20, 4);
  ctx.closePath();
  ctx.fillStyle = "#3a403d";
  ctx.fill();
  ctx.stroke();

  // Subtle carved lines
  ctx.strokeStyle = "#242926";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(0, -14);
  ctx.moveTo(-10, -34);
  ctx.lineTo(10, -34);
  ctx.stroke();

  if (withIncense) {
    for (const ix of [-6, 0, 6]) {
      ctx.strokeStyle = "#5a4636";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ix, 2);
      ctx.lineTo(ix, -16);
      ctx.stroke();
      ctx.fillStyle = "#ff5b2b";
      ctx.beginPath();
      ctx.arc(ix, -17, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function _drawGraveyardShack(ctx, W, H, cam, t) {
  const px = cam.x;
  // 1. Deep night sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.56);
  sky.addColorStop(0, "#0b111a");
  sky.addColorStop(0.65, "#192634");
  sky.addColorStop(1, "#2a3840");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.56);

  _drawStars(ctx, W, H, t, px, 48);
  _drawSoftClouds(ctx, W, H, t, px);

  // 2. Bamboo silhouettes along horizon
  const horizonY = H * 0.54;
  for (let i = 0; i < 6; i++) {
    const bx = W * (0.08 + i * 0.18) - px * 0.25;
    _drawBambooCluster(ctx, bx, horizonY + 8, H * 0.34, W / 1920, t, i * 1.3);
  }

  // 3. Dark olive ground plane
  const ground = ctx.createLinearGradient(0, horizonY, 0, H);
  ground.addColorStop(0, "#212b1f");
  ground.addColorStop(1, "#161d14");
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Horizon mist band
  const hMist = ctx.createLinearGradient(0, horizonY - 35, 0, horizonY + 55);
  hMist.addColorStop(0, "rgba(110, 130, 145, 0)");
  hMist.addColorStop(0.5, "rgba(110, 130, 145, 0.20)");
  hMist.addColorStop(1, "rgba(110, 130, 145, 0)");
  ctx.fillStyle = hMist;
  ctx.fillRect(0, horizonY - 35, W, 90);

  // 4. Perspective dirt cemetery path with glowing incense/candle rows
  const pathTopX = W * 0.56 - px * 0.5;
  const pathBotX = W * 0.44 - px * 0.72;
  ctx.beginPath();
  ctx.moveTo(pathTopX - W * 0.025, horizonY);
  ctx.lineTo(pathTopX + W * 0.025, horizonY);
  ctx.lineTo(pathBotX + W * 0.11, H);
  ctx.lineTo(pathBotX - W * 0.11, H);
  ctx.closePath();
  ctx.fillStyle = "#363329";
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const p = i / 7;
    const py = horizonY + 18 + Math.pow(p, 1.45) * (H - horizonY - 40);
    const cx = pathTopX + (pathBotX - pathTopX) * Math.pow(p, 1.45);
    const halfW = W * (0.028 + Math.pow(p, 1.45) * 0.088);
    const cH = 12 + p * 18;
    for (const side of [-1, 1]) {
      const ix = cx + side * halfW;
      ctx.fillStyle = "#dbd4c4";
      ctx.fillRect(ix - 3, py - cH, 6, cH);
      const flick = 0.7 + 0.3 * Math.sin(t * 9 + i + side);
      const cg = ctx.createRadialGradient(ix, py - cH, 1, ix, py - cH, 14 + p * 10);
      cg.addColorStop(0, `rgba(255, 165, 80, ${0.85 * flick})`);
      cg.addColorStop(1, "rgba(255, 110, 40, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(ix, py - cH, 14 + p * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Scattered tombs at varying depths (cleanly clear of wooden shack)
  const tombs = [
    [0.14, 0.74, 0.95], [0.47, 0.70, 0.85], [0.32, 0.88, 1.30],
    [0.57, 0.84, 1.05], [0.22, 0.62, 0.62], [0.68, 0.60, 0.56],
  ];
  for (const [tx, ty, ts] of tombs) {
    _drawTombstone(ctx, W * tx - px * (0.4 + ts * 0.25), H * ty, ts * (W / 1920), ts > 0.7);
  }

  // 5. Watchman wooden shack + swaying warm kerosene lantern (right side)
  const sx = W * 0.78 - px * 0.65;
  const sy = H * 0.60;
  const sw = W * 0.24;
  const sh = H * 0.24;
  ctx.save();
  // Shack body
  ctx.fillStyle = "#483a27";
  ctx.strokeStyle = "#161412";
  ctx.lineWidth = 3.5;
  ctx.fillRect(sx - sw * 0.5, sy, sw, sh);
  ctx.strokeRect(sx - sw * 0.5, sy, sw, sh);
  // Dark interior door/bunk on right half
  ctx.fillStyle = "#241d15";
  ctx.fillRect(sx + sw * 0.04, sy + sh * 0.08, sw * 0.42, sh * 0.92);
  // Sloped corrugated roof
  ctx.beginPath();
  ctx.moveTo(sx - sw * 0.58, sy + 8);
  ctx.lineTo(sx - sw * 0.50, sy - sh * 0.22);
  ctx.lineTo(sx + sw * 0.56, sy - sh * 0.26);
  ctx.lineTo(sx + sw * 0.52, sy + 6);
  ctx.closePath();
  ctx.fillStyle = "#2c343d";
  ctx.fill();
  ctx.stroke();

  // Warm swaying kerosene lantern + atmospheric radial light
  const lx = sx + sw * 0.02;
  const ly = sy + sh * 0.36;
  const lanternGlow = ctx.createRadialGradient(lx, ly, 8, lx, ly, sw * 0.85);
  lanternGlow.addColorStop(0, "rgba(255, 222, 130, 0.72)");
  lanternGlow.addColorStop(0.35, "rgba(235, 168, 78, 0.28)");
  lanternGlow.addColorStop(1, "rgba(235, 168, 78, 0)");
  ctx.fillStyle = lanternGlow;
  ctx.beginPath();
  ctx.arc(lx, ly, sw * 0.85, 0, Math.PI * 2);
  ctx.fill();

  const swg = Math.sin(t * 2.1) * 0.06;
  ctx.translate(lx, sy);
  ctx.rotate(swg);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, sh * 0.24);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-12, sh * 0.24, 24, 34, 8);
  ctx.fillStyle = "#ffd97d";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function _drawInteriorBeam(ctx, W, H, cam, t) {
  // Rich sepia brown interior wall (matching Thang Sinh close-up shot)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#3d3324");
  bg.addColorStop(0.72, "#242228");
  bg.addColorStop(1, "#181a24");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Faint ceiling rafters / diagonal lines at top
  ctx.strokeStyle = "rgba(25, 20, 14, 0.45)";
  ctx.lineWidth = 3;
  for (let x = -120; x < W + 240; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x - cam.x * 0.3, 0);
    ctx.lineTo(x + 48 - cam.x * 0.3, H * 0.14);
    ctx.stroke();
  }

  // Soft back ambient rim highlight behind center
  const halo = ctx.createRadialGradient(W * 0.48, H * 0.56, 30, W * 0.48, H * 0.56, W * 0.42);
  halo.addColorStop(0, "rgba(180, 150, 105, 0.16)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Dramatic diagonal warm light shaft cutting across right side
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W * 0.56 - cam.x * 0.4, 0);
  ctx.lineTo(W * 0.72 - cam.x * 0.4, 0);
  ctx.lineTo(W * 0.94 - cam.x * 0.4, H);
  ctx.lineTo(W * 0.68 - cam.x * 0.4, H);
  ctx.closePath();
  const beamG = ctx.createLinearGradient(0, 0, 0, H);
  beamG.addColorStop(0, "rgba(255, 232, 185, 0.14)");
  beamG.addColorStop(1, "rgba(255, 220, 170, 0.04)");
  ctx.fillStyle = beamG;
  ctx.fill();
  ctx.restore();
}

function _drawVillageBambooRoad(ctx, W, H, cam, t) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  sky.addColorStop(0, "#0a1018");
  sky.addColorStop(1, "#1e2c36");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.58);
  _drawStars(ctx, W, H, t, px, 35);

  // Hazy pale full moon
  const mx = W * 0.30 - px * 0.1;
  const my = H * 0.22;
  const mg = ctx.createRadialGradient(mx, my, 18, mx, my, 150);
  mg.addColorStop(0, "rgba(225, 236, 245, 0.65)");
  mg.addColorStop(0.25, "rgba(180, 204, 224, 0.22)");
  mg.addColorStop(1, "rgba(180, 204, 224, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 150, 0, Math.PI * 2);
  ctx.fill();

  const horY = H * 0.56;
  ctx.fillStyle = "#182118";
  ctx.fillRect(0, horY, W, H - horY);

  // Winding dirt path
  ctx.beginPath();
  ctx.moveTo(W * 0.48 - px * 0.4, horY);
  ctx.quadraticCurveTo(W * 0.42, H * 0.78, W * 0.34 - px * 0.7, H);
  ctx.lineTo(W * 0.66 - px * 0.7, H);
  ctx.quadraticCurveTo(W * 0.56, H * 0.78, W * 0.54 - px * 0.4, horY);
  ctx.closePath();
  ctx.fillStyle = "#2b2922";
  ctx.fill();

  // Overarching swaying bamboo clusters on left & right
  _drawBambooCluster(ctx, W * 0.12 - px * 0.45, horY + 40, H * 0.48, (W / 1920) * 1.25, t, 0.5);
  _drawBambooCluster(ctx, W * 0.88 - px * 0.45, horY + 40, H * 0.48, (W / 1920) * 1.25, t, 2.1);

  // Roadside small brick shrine with glowing incense
  const rx = W * 0.72 - px * 0.58;
  const ry = H * 0.62;
  ctx.fillStyle = "#3a322c";
  ctx.strokeStyle = "#121318";
  ctx.lineWidth = 3;
  ctx.fillRect(rx - 22, ry, 44, 52);
  ctx.strokeRect(rx - 22, ry, 44, 52);
  ctx.beginPath();
  ctx.moveTo(rx - 30, ry);
  ctx.lineTo(rx, ry - 20);
  ctx.lineTo(rx + 30, ry);
  ctx.closePath();
  ctx.fillStyle = "#522f24";
  ctx.fill();
  ctx.stroke();
  const sg = ctx.createRadialGradient(rx, ry + 18, 2, rx, ry + 18, 55);
  sg.addColorStop(0, "rgba(255, 110, 45, 0.6)");
  sg.addColorStop(1, "rgba(255, 110, 45, 0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(rx, ry + 18, 55, 0, Math.PI * 2);
  ctx.fill();
}

function _drawFoggyAlley(ctx, W, H, cam, t) {
  const px = cam.x;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0b131d");
  bg.addColorStop(0.55, "#19242f");
  bg.addColorStop(1, "#12181f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Row-house silhouettes narrowing toward center
  ctx.fillStyle = "#151c24";
  ctx.strokeStyle = "#0b0e12";
  ctx.lineWidth = 3;
  for (const [bx, bw, bh] of [[-0.02, 0.24, 0.52], [0.18, 0.14, 0.36], [0.68, 0.14, 0.36], [0.80, 0.24, 0.52]]) {
    const x = W * bx - px * 0.4;
    const y = H * (0.62 - bh * 0.5);
    ctx.fillRect(x, y, W * bw, H * bh);
    ctx.strokeRect(x, y, W * bw, H * bh);
  }

  // Asphalt lane
  ctx.beginPath();
  ctx.moveTo(W * 0.40 - px * 0.45, H * 0.56);
  ctx.lineTo(W * 0.60 - px * 0.45, H * 0.56);
  ctx.lineTo(W * 0.90 - px * 0.7, H);
  ctx.lineTo(W * 0.10 - px * 0.7, H);
  ctx.closePath();
  ctx.fillStyle = "#1e2329";
  ctx.fill();

  // Warm streetlamp + cone
  const lx = W * 0.27 - px * 0.52;
  const ly = H * 0.22;
  ctx.strokeStyle = "#2b323b";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(lx, H * 0.78);
  ctx.lineTo(lx, ly);
  ctx.lineTo(lx + 42, ly);
  ctx.stroke();

  const cone = ctx.createRadialGradient(lx + 42, ly + 8, 6, lx + 42, H * 0.55, H * 0.52);
  cone.addColorStop(0, "rgba(255, 200, 105, 0.55)");
  cone.addColorStop(0.5, "rgba(255, 170, 75, 0.14)");
  cone.addColorStop(1, "rgba(255, 170, 75, 0)");
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(lx + 32, ly + 6);
  ctx.lineTo(lx + 210, H * 0.88);
  ctx.lineTo(lx - 120, H * 0.88);
  ctx.closePath();
  ctx.fill();
}

function _drawBoardingHallway(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const vx = W * 0.5 - px * 0.25;
  const vy = H * 0.42;

  // Damp corridor back wall + walls
  ctx.fillStyle = crimson ? "#260c10" : "#1f2422";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#101314";
  ctx.lineWidth = 3;
  // Perspective ceiling & floor
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(vx - 110, vy - 120);
  ctx.lineTo(vx + 110, vy - 120); ctx.lineTo(W, 0);
  ctx.closePath();
  ctx.fillStyle = crimson ? "#1e090c" : "#171b1a";
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(vx - 110, vy + 150);
  ctx.lineTo(vx + 110, vy + 150); ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fillStyle = "#262825";
  ctx.fill(); ctx.stroke();

  // Perspective hallway doors on left & right walls
  for (const [d0, d1] of [[0.14, 0.28], [0.38, 0.56]]) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      const xA = vx + side * (110 + d0 * W * 0.34);
      const xB = vx + side * (110 + d1 * W * 0.34);
      const yTopA = vy - 110 - d0 * H * 0.22;
      const yTopB = vy - 110 - d1 * H * 0.22;
      const yBotA = vy + 145 + d0 * H * 0.26;
      const yBotB = vy + 145 + d1 * H * 0.26;
      ctx.moveTo(xA, yTopA + 40);
      ctx.lineTo(xB, yTopB + 40);
      ctx.lineTo(xB, yBotB);
      ctx.lineTo(xA, yBotA);
      ctx.closePath();
      ctx.fillStyle = "#3a291f";
      ctx.fill();
      ctx.stroke();
      // Door handle
      const hx = side === -1 ? xB - 10 : xB + 10;
      const hy = (yTopB + yBotB) * 0.52;
      ctx.beginPath();
      ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#9e8855";
      ctx.fill();
      ctx.stroke();
    }
  }

  // Ceiling fluorescent tube fixture
  ctx.fillStyle = crimson ? "#ff8888" : "#d8efe5";
  ctx.fillRect(vx - 38, vy - 122, 76, 8);
  ctx.strokeRect(vx - 38, vy - 122, 76, 8);

  // Flickering ceiling fluorescent light
  const flick = crimson ? (0.55 + 0.45 * Math.sin(t * 14)) : (Math.sin(t * 19) > -0.82 ? 1.0 : 0.25);
  const lc = crimson ? `rgba(255, 50, 50, ${0.42 * flick})` : `rgba(205, 240, 225, ${0.32 * flick})`;
  const lg = ctx.createRadialGradient(vx, vy - 135, 10, vx, vy, W * 0.52);
  lg.addColorStop(0, lc);
  lg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, W, H);
}

function _drawNightBedroom(ctx, W, H, cam, t) {
  const px = cam.x;
  ctx.fillStyle = "#191c22";
  ctx.fillRect(0, 0, W, H);

  // Night window with iron bars on left/center
  const wx = W * 0.24 - px * 0.4;
  const wy = H * 0.14;
  const ww = W * 0.26;
  const wh = H * 0.36;
  const winSky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  winSky.addColorStop(0, "#0b1420");
  winSky.addColorStop(1, "#223344");
  ctx.fillStyle = winSky;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = "#121318";
  ctx.lineWidth = 6;
  ctx.strokeRect(wx, wy, ww, wh);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(wx + (ww * i) / 4, wy);
    ctx.lineTo(wx + (ww * i) / 4, wy + wh);
    ctx.stroke();
  }

  // Slightly ajar wooden wardrobe on right
  const cx = W * 0.72 - px * 0.45;
  ctx.fillStyle = "#36271d";
  ctx.fillRect(cx, H * 0.16, W * 0.20, H * 0.68);
  ctx.strokeRect(cx, H * 0.16, W * 0.20, H * 0.68);
  // Dark crack inside wardrobe
  ctx.fillStyle = "#08080b";
  ctx.fillRect(cx + W * 0.08, H * 0.17, 16, H * 0.66);
}

function _drawPineTree(ctx, x, baseY, h, swaySeed, t, color) {
  const sway = Math.sin(t * 1.1 + swaySeed) * 6;
  ctx.fillStyle = color;
  // Trunk
  ctx.fillRect(x - 4, baseY - h * 0.25, 8, h * 0.25);
  // 4 layered jagged conifer tiers
  for (let tier = 0; tier < 4; tier++) {
    const tyTop = baseY - h * (0.42 + tier * 0.17);
    const tyBot = baseY - h * (0.14 + tier * 0.18);
    const halfW = h * (0.22 - tier * 0.036);
    const ox = sway * (0.35 + tier * 0.2);
    ctx.beginPath();
    ctx.moveTo(x + ox, tyTop);
    ctx.lineTo(x + halfW + ox * 0.5, tyBot);
    ctx.lineTo(x - halfW + ox * 0.5, tyBot);
    ctx.closePath();
    ctx.fill();
  }
}

function _drawWoodWallAndFloor(ctx, W, H, cam, crimson, wallBotPct = 0.72) {
  const px = cam.x;
  const wallBot = H * wallBotPct;
  // Timber plank wall
  ctx.fillStyle = crimson ? "#260b0f" : "#221a14";
  ctx.fillRect(0, 0, W, wallBot);
  ctx.strokeStyle = "rgba(10, 8, 6, 0.52)";
  ctx.lineWidth = 3;
  for (let y = 38; y < wallBot - 14; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Wooden baseboard molding cleanly separating wall and floor
  ctx.fillStyle = crimson ? "#190609" : "#15100b";
  ctx.fillRect(0, wallBot - 14, W, 16);
  ctx.strokeStyle = "#0b0806";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, wallBot - 14); ctx.lineTo(W, wallBot - 14);
  ctx.moveTo(0, wallBot + 2); ctx.lineTo(W, wallBot + 2);
  ctx.stroke();

  // Perspective dry wooden floorboards filling lower strip
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, crimson ? "#321317" : "#3a2a1d");
  fg.addColorStop(0.55, crimson ? "#240c10" : "#2d2015");
  fg.addColorStop(1, crimson ? "#18080a" : "#1f150e");
  ctx.fillStyle = fg;
  ctx.fillRect(0, wallBot + 2, W, H - wallBot);

  ctx.strokeStyle = "rgba(10, 7, 4, 0.72)";
  ctx.lineWidth = 2.6;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + i * W * 0.085 - px * 0.35, wallBot + 2);
    ctx.lineTo(W * 0.5 + i * W * 0.21 - px * 0.65, H);
    ctx.stroke();
  }
  // Subtle horizontal floor plank cross-seams
  ctx.strokeStyle = "rgba(10, 7, 4, 0.38)";
  ctx.lineWidth = 2;
  for (const r of [0.28, 0.62]) {
    const sy = wallBot + (H - wallBot) * r;
    ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();
  }
}

function _drawRainPuddle(ctx, cx, cy, rx, ry, t, warmReflect = true) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  const pg = ctx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
  pg.addColorStop(0, warmReflect ? "rgba(180, 152, 95, 0.44)" : "rgba(135, 175, 210, 0.36)");
  pg.addColorStop(0.65, "rgba(48, 72, 94, 0.58)");
  pg.addColorStop(1, "rgba(24, 38, 52, 0.48)");
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.strokeStyle = "rgba(160, 200, 230, 0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Concentric rain ripple rings
  for (let k = 0; k < 2; k++) {
    const cyc = (t * 1.15 + k * 0.52 + cx * 0.01) % 1.0;
    const rrX = rx * (0.18 + cyc * 0.55);
    const rrY = ry * (0.18 + cyc * 0.55);
    const a = ((1 - cyc) * 0.48).toFixed(2);
    ctx.strokeStyle = `rgba(210, 235, 255, ${a})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx + (k === 0 ? -rx * 0.18 : rx * 0.22), cy, rrX, rrY, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function _drawExteriorNightRegion(ctx, rx, ry, rw, rh, t, cam, crimson = false, drawPines = true) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();
  const wsky = ctx.createLinearGradient(0, ry, 0, ry + rh);
  wsky.addColorStop(0, crimson ? "#2c0c12" : "#09121e");
  wsky.addColorStop(0.65, crimson ? "#4a121a" : "#182836");
  wsky.addColorStop(1, crimson ? "#320e14" : "#222e36");
  ctx.fillStyle = wsky;
  ctx.fillRect(rx, ry, rw, rh);

  if (drawPines) {
    for (let i = 0; i < 6; i++) {
      _drawPineTree(ctx, rx + rw * (0.08 + i * 0.18) - (cam.x * 0.08), ry + rh * 0.92, rh * 0.72, i * 1.1, t, "#0b1116");
    }
  }
  // Rain streaks outside
  ctx.strokeStyle = "rgba(182, 214, 240, 0.34)";
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 20; i++) {
    const sx = rx + ((i * 61 + t * 55) % (rw + 20)) - 10;
    const sy = ry + ((i * 83 + t * 320) % (rh + 20)) - 10;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 8, sy + 22); ctx.stroke();
  }
  ctx.restore();
}

function _drawHangingLamp(ctx, lx, ceilingY, cordLen, t, crimson, broken = false) {
  const swg = Math.sin(t * 1.9) * 0.04;
  ctx.save();
  ctx.translate(lx, ceilingY);
  ctx.rotate(swg);
  ctx.strokeStyle = "#12100e";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, cordLen); ctx.stroke();

  // Metal conical shade
  ctx.beginPath();
  ctx.moveTo(-22, cordLen + 10); ctx.lineTo(-8, cordLen); ctx.lineTo(8, cordLen); ctx.lineTo(22, cordLen + 10);
  ctx.closePath();
  ctx.fillStyle = "#2b3036";
  ctx.fill();
  ctx.stroke();

  if (broken) {
    // Dark dead/sparking bulb
    ctx.beginPath(); ctx.arc(0, cordLen + 14, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#2a2e33"; ctx.fill();
    if (Math.sin(t * 28) > 0.72) {
      ctx.fillStyle = "rgba(255, 220, 140, 0.85)";
      ctx.beginPath(); ctx.arc(4, cordLen + 16, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  const flick = crimson ? (0.55 + 0.45 * Math.sin(t * 14)) : (0.92 + 0.08 * Math.sin(t * 8));
  const glow = ctx.createRadialGradient(0, cordLen + 14, 6, 0, cordLen + 60, 420);
  glow.addColorStop(0, crimson ? `rgba(255, 55, 55, ${0.48 * flick})` : `rgba(255, 210, 128, ${0.40 * flick})`);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, cordLen + 60, 420, 0, Math.PI * 2); ctx.fill();

  ctx.beginPath(); ctx.arc(0, cordLen + 14, 9, 0, Math.PI * 2);
  ctx.fillStyle = crimson ? "#ff7272" : "#ffe6a6";
  ctx.fill();
  ctx.restore();
}

function _drawIntroTitleCard(ctx, W, H, sceneSpec, cam, t, p) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
  sky.addColorStop(0, "#070c14");
  sky.addColorStop(0.55, "#111c2c");
  sky.addColorStop(1, "#223344");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  _drawStars(ctx, W, H, t, px, 50);
  _drawSoftClouds(ctx, W, H, t, px);

  // Hazy cold moon top right
  const mx = W * 0.78 - px * 0.1;
  const my = H * 0.20;
  const mg = ctx.createRadialGradient(mx, my, 14, mx, my, 170);
  mg.addColorStop(0, "rgba(218, 236, 252, 0.56)");
  mg.addColorStop(0.3, "rgba(155, 190, 224, 0.18)");
  mg.addColorStop(1, "rgba(155, 190, 224, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 170, 0, Math.PI * 2); ctx.fill();

  const horY = H * 0.66;
  if (sceneSpec && sceneSpec.title_theme === "railway") {
    // Coastal cliffs + steel truss viaduct bridge & night passenger train silhouette
    ctx.fillStyle = "#0e1722";
    ctx.beginPath();
    ctx.moveTo(0, horY + 40); ctx.lineTo(W * 0.16, H * 0.46); ctx.lineTo(W * 0.28, H * 0.68);
    ctx.lineTo(W * 0.72, H * 0.68); ctx.lineTo(W * 0.86, H * 0.44); ctx.lineTo(W, H * 0.56);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    // Steel truss railway viaduct across gorge (clear below title typography)
    const by = H * 0.72;
    ctx.fillStyle = "#161f29"; ctx.fillRect(0, by, W, 18);
    ctx.strokeStyle = "#161f29"; ctx.lineWidth = 6;
    for (let x = 80; x < W; x += 240) {
      ctx.beginPath(); ctx.moveTo(x, by + 16); ctx.lineTo(x, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, by + 16); ctx.lineTo(x + 120, by + 95); ctx.lineTo(x + 240, by + 16); ctx.stroke();
    }
    // Locomotive & glowing coaches perched on bridge right
    const lx = W * 0.46;
    ctx.fillStyle = "#1b282b";
    ctx.fillRect(lx, by - 32, 74, 32);
    ctx.fillRect(lx + 84, by - 28, 108, 28);
    ctx.fillRect(lx + 200, by - 28, 108, 28);
    ctx.fillRect(lx + 316, by - 28, 108, 28);
    // Warm coach windows & locomotive headlight beam
    ctx.fillStyle = "#f2be5c";
    for (const cx of [lx + 96, lx + 128, lx + 160, lx + 212, lx + 244, lx + 276, lx + 328, lx + 360]) {
      ctx.fillRect(cx, by - 20, 18, 12);
    }
    const hb = ctx.createLinearGradient(lx, by - 16, lx - 260, by + 20);
    hb.addColorStop(0, "rgba(255, 228, 150, 0.55)"); hb.addColorStop(1, "rgba(255, 228, 150, 0)");
    ctx.fillStyle = hb;
    ctx.beginPath(); ctx.moveTo(lx, by - 16); ctx.lineTo(lx - 260, by - 54); ctx.lineTo(lx - 260, by + 24); ctx.closePath(); ctx.fill();
  } else if (sceneSpec && sceneSpec.title_theme && sceneSpec.title_theme !== "watchtower") {
    drawThemedTitleSkyline(ctx, W, H, sceneSpec.title_theme, cam, t);
  } else {
    // Watchtower mountain ridges & pine skyline
    ctx.fillStyle = "#0e1720";
    ctx.beginPath();
    ctx.moveTo(0, horY); ctx.lineTo(W * 0.22, H * 0.44); ctx.lineTo(W * 0.48, H * 0.56);
    ctx.lineTo(W * 0.74, H * 0.40); ctx.lineTo(W, H * 0.54); ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();

    for (let i = 0; i < 14; i++) {
      _drawPineTree(ctx, W * (-0.02 + i * 0.085) - px * 0.24, horY + 34, H * (0.24 + (i % 3) * 0.05), i, t, "#090f13");
    }
    // Tiny glowing watchtower window silhouette on cliff left
    ctx.fillStyle = "#181410";
    ctx.fillRect(W * 0.12, horY - 26, W * 0.06, 42);
    ctx.fillStyle = "#f2b857";
    ctx.fillRect(W * 0.138, horY - 14, W * 0.022, 16);
  }

  // Rolling mist across bottom
  const mist = ctx.createLinearGradient(0, horY - 30, 0, H);
  mist.addColorStop(0, "rgba(140, 170, 195, 0)");
  mist.addColorStop(0.5, "rgba(140, 170, 195, 0.22)");
  mist.addColorStop(1, "#090e14");
  ctx.fillStyle = mist;
  ctx.fillRect(0, horY - 30, W, H - horY + 30);

  // Crisp animated centered title card typography
  const reveal = _smoothstep(_clamp01(p * 3.0));
  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const fontStack = '"Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';
  const sc = W / 1920;

  const eyebrow = sceneSpec.title_eyebrow || "TRUYỆN KINH DỊ ĐÊM KHUYA  ·  ĐÈO SƯƠNG KM 47";
  const mainTitle = sceneSpec.title_main || "TRẠM GÁC ĐÈO SƯƠNG";
  const subTitle = sceneSpec.title_sub || "CA TRỰC ĐÊM THỨ BẢY";

  ctx.font = `bold ${Math.round(28 * sc)}px ${fontStack}`;
  ctx.fillStyle = "#e8bc72";
  ctx.fillText(eyebrow, W * 0.5, H * 0.31);

  ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
  ctx.shadowBlur = 22 * sc;
  ctx.font = `900 ${Math.round(88 * sc)}px ${fontStack}`;
  ctx.fillStyle = "#f4f1e6";
  ctx.fillText(mainTitle, W * 0.5, H * 0.43);

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#d95d46";
  ctx.lineWidth = 3 * sc;
  const lineHalf = 220 * sc * reveal;
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - lineHalf, H * 0.52);
  ctx.lineTo(W * 0.5 + lineHalf, H * 0.52);
  ctx.stroke();

  ctx.font = `bold ${Math.round(38 * sc)}px ${fontStack}`;
  ctx.fillStyle = "#e68562";
  ctx.fillText(subTitle, W * 0.5, H * 0.59);
  ctx.restore();
}

function _drawMistyPinePass(ctx, W, H, cam, t, sceneSpec) {
  const px = cam.x;
  // Fill full sky safely past horizon so mountain dips never expose white gaps
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
  sky.addColorStop(0, "#09111c");
  sky.addColorStop(0.6, "#172536");
  sky.addColorStop(1, "#2a3c4a");
  ctx.fillStyle = sky;
  ctx.fillRect(-120, -40, W + 240, H * 0.65);

  _drawStars(ctx, W, H, t, px, 40);
  _drawSoftClouds(ctx, W, H, t, px);

  const mx = W * 0.72 - px * 0.12;
  const my = H * 0.20;
  const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 140);
  mg.addColorStop(0, "rgba(220, 238, 252, 0.70)");
  mg.addColorStop(0.3, "rgba(170, 200, 228, 0.24)");
  mg.addColorStop(1, "rgba(170, 200, 228, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 140, 0, Math.PI * 2); ctx.fill();

  const horY = H * 0.56;
  ctx.beginPath();
  ctx.moveTo(0, horY); ctx.lineTo(W * 0.18 - px * 0.18, H * 0.36);
  ctx.lineTo(W * 0.42 - px * 0.18, H * 0.48); ctx.lineTo(W * 0.68 - px * 0.18, H * 0.33);
  ctx.lineTo(W, H * 0.46); ctx.lineTo(W, horY); ctx.closePath();
  ctx.fillStyle = "#16212c"; ctx.fill();

  for (let i = 0; i < 11; i++) {
    _drawPineTree(ctx, W * (-0.04 + i * 0.11) - px * 0.32, horY + 12, H * (0.28 + (i % 3) * 0.06), i * 1.1, t, "#10191d");
  }

  const mist = ctx.createLinearGradient(0, horY - 45, 0, horY + 60);
  mist.addColorStop(0, "rgba(165, 190, 210, 0)");
  mist.addColorStop(0.5, "rgba(165, 190, 210, 0.24)");
  mist.addColorStop(1, "rgba(165, 190, 210, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, horY - 45, W, 105);

  const ground = ctx.createLinearGradient(0, horY, 0, H);
  ground.addColorStop(0, "#151d20");
  ground.addColorStop(1, "#0d1215");
  ctx.fillStyle = ground;
  ctx.fillRect(0, horY, W, H - horY);

  // Asphalt pass road with dashed centerline
  ctx.beginPath();
  ctx.moveTo(W * 0.46 - px * 0.4, horY); ctx.lineTo(W * 0.54 - px * 0.4, horY);
  ctx.quadraticCurveTo(W * 0.62, H * 0.78, W * 0.78 - px * 0.75, H);
  ctx.lineTo(W * 0.22 - px * 0.75, H);
  ctx.quadraticCurveTo(W * 0.38, H * 0.78, W * 0.46 - px * 0.4, horY);
  ctx.closePath();
  ctx.fillStyle = "#222930"; ctx.fill();

  ctx.strokeStyle = "rgba(218, 224, 232, 0.42)";
  ctx.lineWidth = 4;
  ctx.setLineDash([22, 20]);
  ctx.beginPath();
  ctx.moveTo(W * 0.50 - px * 0.4, horY + 12);
  ctx.lineTo(W * 0.50 - px * 0.75, H);
  ctx.stroke();
  ctx.setLineDash([]);

  if (sceneSpec && sceneSpec.weather === "rain") {
    _drawRainPuddle(ctx, W * 0.48 - px * 0.6, H * 0.85, 86, 18, t, false);
  }

  for (let i = 0; i < 6; i++) {
    const p = i / 5;
    const py = horY + 24 + Math.pow(p, 1.5) * (H - horY - 50);
    const rx = W * (0.56 + Math.pow(p, 1.5) * 0.20) - px * (0.45 + p * 0.25);
    const bw = 7 + p * 8;
    const bh = 18 + p * 22;
    ctx.fillStyle = "#d0d4da"; ctx.fillRect(rx - bw * 0.5, py - bh, bw, bh);
    ctx.fillStyle = "#d93636"; ctx.fillRect(rx - bw * 0.5, py - bh * 0.8, bw, bh * 0.26);
  }

  // Timber ranger post on left with porch overhang & glowing lantern
  const gx = W * 0.08 - px * 0.58;
  const gy = H * 0.52;
  const gw = W * 0.22;
  const gh = H * 0.26;
  ctx.fillStyle = "#261d17"; ctx.strokeStyle = "#0e1014"; ctx.lineWidth = 3.2;
  ctx.fillRect(gx, gy, gw, gh); ctx.strokeRect(gx, gy, gw, gh);
  ctx.beginPath();
  ctx.moveTo(gx - gw * 0.10, gy + 6); ctx.lineTo(gx - gw * 0.04, gy - gh * 0.22);
  ctx.lineTo(gx + gw * 1.08, gy - gh * 0.12); ctx.lineTo(gx + gw * 1.05, gy + 6);
  ctx.closePath();
  ctx.fillStyle = "#192028"; ctx.fill(); ctx.stroke();

  const wx = gx + gw * 0.16; const wy = gy + gh * 0.22; const ww = gw * 0.38; const wh = gh * 0.36;
  ctx.fillStyle = "#f2b857"; ctx.fillRect(wx, wy, ww, wh); ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.5); ctx.lineTo(wx + ww, wy + wh * 0.5); ctx.stroke();
  // Cabin front door
  ctx.fillStyle = "#3a281a";
  ctx.fillRect(gx + gw * 0.64, gy + gh * 0.28, gw * 0.24, gh * 0.72);
  ctx.strokeRect(gx + gw * 0.64, gy + gh * 0.28, gw * 0.24, gh * 0.72);

  const wg = ctx.createRadialGradient(wx + ww * 0.6, wy + wh * 0.5, 8, wx + ww * 0.6, wy + wh * 0.5, 165);
  wg.addColorStop(0, "rgba(255, 196, 95, 0.50)"); wg.addColorStop(1, "rgba(255, 196, 95, 0)");
  ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(wx + ww * 0.6, wy + wh * 0.5, 165, 0, Math.PI * 2); ctx.fill();

  const mx2 = W * 0.36 - px * 0.62; const my2 = H * 0.78;
  ctx.fillStyle = "#d9dce0"; ctx.strokeStyle = "#101218"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(mx2 - 18, my2 - 42, 36, 48, [12, 12, 2, 2]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#c93636"; ctx.fillRect(mx2 - 18, my2 - 36, 36, 12);
  ctx.fillStyle = "#161920"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("47", mx2, my2 - 10);
}

function _drawExteriorPorchRain(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  // Night mountain sky & pines on left exterior side
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  sky.addColorStop(0, crimson ? "#26090e" : "#08101a");
  sky.addColorStop(1, crimson ? "#45111a" : "#1a2a38");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.72);
  _drawSoftClouds(ctx, W, H, t, px);
  for (let i = 0; i < 6; i++) {
    _drawPineTree(ctx, W * (-0.02 + i * 0.11) - px * 0.25, H * 0.62, H * 0.32, i, t, "#0c1418");
  }

  // Wet outdoor ground & wooden cabin porch step (0.72H..1.00H)
  ctx.fillStyle = "#161c22";
  ctx.fillRect(-120, H * 0.56, W + 240, H * 0.46);
  // Subtle pine-edge stone curb separating background hillside from wet porch deck
  ctx.fillStyle = "#11171c";
  ctx.fillRect(-120, H * 0.66, W * 0.65 + 120, H * 0.08);
  const deckY = H * 0.72;
  const deckG = ctx.createLinearGradient(0, deckY, 0, H);
  deckG.addColorStop(0, "#2f241c");
  deckG.addColorStop(0.58, "#261d17");
  deckG.addColorStop(1, "#181d24");
  ctx.fillStyle = deckG;
  ctx.fillRect(0, deckY, W, H - deckY);

  // Porch wooden plank lines & porch edge beam
  ctx.strokeStyle = "rgba(8, 8, 10, 0.7)";
  ctx.lineWidth = 2.6;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + i * W * 0.09 - px * 0.35, deckY);
    ctx.lineTo(W * 0.5 + i * W * 0.20 - px * 0.65, H);
    ctx.stroke();
  }
  ctx.fillStyle = "#1a130e";
  ctx.fillRect(0, H * 0.88, W, 12);

  // Right-side Watchtower Timber Exterior Facade + Closed Heavy Door + Sloped Dripping Eaves
  const cx = W * 0.48 - px * 0.42;
  ctx.fillStyle = crimson ? "#2e1114" : "#2b1f16";
  ctx.strokeStyle = "#0e0c0a";
  ctx.lineWidth = 4;
  ctx.fillRect(cx, H * 0.08, W - cx + 80, deckY - H * 0.08);
  ctx.strokeRect(cx, H * 0.08, W - cx + 80, deckY - H * 0.08);

  // Closed timber door on facade right
  const dx = W * 0.62 - px * 0.45;
  const dy = H * 0.16;
  const dw = W * 0.22;
  const dh = deckY - dy;
  ctx.fillStyle = "#3f2b1c";
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeRect(dx, dy, dw, dh);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(dx + (dw * i) / 4, dy); ctx.lineTo(dx + (dw * i) / 4, dy + dh);
    ctx.lineWidth = 2.5; ctx.stroke();
  }
  // Peep window glowing dimly amber on door/wall left
  const wx = cx + W * 0.04;
  const wy = H * 0.22;
  const ww = W * 0.09;
  const wh = H * 0.16;
  ctx.fillStyle = crimson ? "#b03232" : "#d99d4a";
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeRect(wx, wy, ww, wh);
  // Brass doorknob on door left edge
  ctx.fillStyle = "#c9a455";
  ctx.beginPath(); ctx.arc(dx + 24, dy + dh * 0.54, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Overhanging corrugated porch roof eaves + dripping rain droplets
  ctx.beginPath();
  ctx.moveTo(cx - W * 0.12, H * 0.12);
  ctx.lineTo(cx - W * 0.02, H * 0.02);
  ctx.lineTo(W + 60, H * 0.02);
  ctx.lineTo(W + 60, H * 0.12);
  ctx.closePath();
  ctx.fillStyle = "#192028"; ctx.fill(); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const eX = cx - W * 0.09 + i * W * 0.08;
    const cyc = (t * 1.4 + i * 0.29) % 1.0;
    const eY = H * 0.12 + cyc * H * 0.66;
    ctx.fillStyle = "rgba(180, 220, 250, 0.55)";
    ctx.fillRect(eX, eY, 2.2, 16);
  }

  // Hanging warm porch lantern above door
  const lx = cx + W * 0.10;
  const ly = H * 0.12;
  const lg = ctx.createRadialGradient(lx, ly + 40, 12, lx, H * 0.52, W * 0.44);
  lg.addColorStop(0, crimson ? "rgba(255, 70, 70, 0.50)" : "rgba(255, 200, 108, 0.48)");
  lg.addColorStop(1, "rgba(255, 190, 90, 0)");
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = crimson ? "#ff6868" : "#ffe090";
  ctx.beginPath(); ctx.roundRect(lx - 11, ly + 20, 22, 30, 5); ctx.fill(); ctx.stroke();

  // Prominent shimmering rain puddles & splash ripples under porch visitor area!
  _drawRainPuddle(ctx, W * 0.45 - px * 0.5, H * 0.855, 125, 24, t, true);
  _drawRainPuddle(ctx, W * 0.25 - px * 0.5, H * 0.825, 84, 16, t + 0.4, false);
  _drawRainPuddle(ctx, W * 0.58 - px * 0.5, H * 0.905, 92, 17, t + 0.8, true);
}

export function drawSceneExteriorBehindWindow(ctx, W, H, sceneSpec, cam, t) {
  const layout = getSceneLayoutSpec(sceneSpec, W, H, cam);
  if (!layout.windowRect) return;
  const { x, y, w, h } = layout.windowRect;
  const crimson = Boolean(sceneSpec.crimson_twist);
  if (THEMED_ENVIRONMENTS.has(layout.env)) {
    drawThemedExteriorBehindWindow(ctx, W, H, layout.env, layout.windowRect, cam, t, crimson);
    return;
  }
  if (layout.env === "train_carriage_interior") {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, crimson ? "#2c0c12" : "#070f1a");
    sky.addColorStop(1, crimson ? "#4a121a" : "#152534");
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
    // Rushing coastal cliff horizon & speeding railway utility poles outside train window
    ctx.fillStyle = "#0e1722";
    ctx.fillRect(x, y + h * 0.62, w, h * 0.38);
    ctx.fillStyle = "#121820";
    ctx.fillRect(x, y + h * 0.80, w, h * 0.20);
    const poleScroll = (t * 420) % 190;
    ctx.strokeStyle = "#1b242e"; ctx.lineWidth = 7;
    for (let pxp = x - poleScroll; pxp < x + w + 80; pxp += 190) {
      ctx.beginPath(); ctx.moveTo(pxp, y); ctx.lineTo(pxp, y + h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pxp - 18, y + 26); ctx.lineTo(pxp + 18, y + 26); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(182, 214, 240, 0.34)";
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 18; i++) {
      const sx = x + ((i * 61 + t * 240) % (w + 20)) - 10;
      const sy = y + ((i * 83 + t * 360) % (h + 20)) - 10;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 14, sy + 18); ctx.stroke();
    }
    ctx.restore();
    return;
  }
  _drawExteriorNightRegion(ctx, x, y, w, h, t, cam, crimson, true);
  // Porch railing & warm puddle visible near bottom of glass pane
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = "#191c22";
  ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
  _drawRainPuddle(ctx, x + w * 0.5, y + h * 0.90, w * 0.34, h * 0.06, t, true);
  const pg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.85, 8, x + w * 0.5, y + h * 0.85, w * 0.6);
  pg.addColorStop(0, "rgba(255, 198, 98, 0.34)"); pg.addColorStop(1, "rgba(255, 198, 98, 0)");
  ctx.fillStyle = pg; ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function _drawWindowPeekInside(ctx, W, H, cam, t, crimson, sceneSpec) {
  const px = cam.x;
  const layout = getSceneLayoutSpec(sceneSpec, W, H, cam);
  const wr = layout.windowRect;
  const wallBot = H * 0.72;

  // Wet glass sheen & rain streaks OVER exterior & any behind_window actor inside wr
  ctx.save();
  ctx.beginPath(); ctx.rect(wr.x, wr.y, wr.w, wr.h); ctx.clip();
  ctx.fillStyle = "rgba(18, 28, 40, 0.20)";
  ctx.fillRect(wr.x, wr.y, wr.w, wr.h);
  ctx.strokeStyle = "rgba(195, 224, 248, 0.36)";
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 14; i++) {
    const rx = wr.x + ((i * 59 + t * 25) % wr.w);
    const ry = wr.y + ((i * 77 + t * 260) % (wr.h - 20));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 20); ctx.stroke();
  }
  ctx.restore();

  // Draw interior timber wall cleanly AROUND window cutout (using evenodd clip!)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, wallBot);
  ctx.rect(wr.x, wr.y, wr.w, wr.h);
  ctx.clip("evenodd");
  ctx.fillStyle = crimson ? "#240a0e" : "#211912";
  ctx.fillRect(0, 0, W, wallBot);
  ctx.strokeStyle = "rgba(10, 8, 6, 0.55)";
  ctx.lineWidth = 3;
  for (let y = 38; y < wallBot - 14; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();

  // Window wooden frame & cross mullions
  ctx.strokeStyle = "#14100d";
  ctx.lineWidth = 9;
  ctx.strokeRect(wr.x, wr.y, wr.w, wr.h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wr.x + wr.w * 0.5, wr.y); ctx.lineTo(wr.x + wr.w * 0.5, wr.y + wr.h);
  ctx.moveTo(wr.x, wr.y + wr.h * 0.5); ctx.lineTo(wr.x + wr.w, wr.y + wr.h * 0.5);
  ctx.stroke();

  // Baseboard + perspective floor planks (characters walk on THIS floor, never on door!)
  ctx.fillStyle = crimson ? "#190609" : "#15100b";
  ctx.fillRect(0, wallBot - 14, W, 16);
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, crimson ? "#321317" : "#3a2a1d");
  fg.addColorStop(1, crimson ? "#18080a" : "#1f150e");
  ctx.fillStyle = fg;
  ctx.fillRect(0, wallBot + 2, W, H - wallBot);
  ctx.strokeStyle = "rgba(10, 7, 4, 0.72)";
  ctx.lineWidth = 2.6;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + i * W * 0.085 - px * 0.35, wallBot + 2);
    ctx.lineTo(W * 0.5 + i * W * 0.21 - px * 0.65, H);
    ctx.stroke();
  }

  // Heavy bolted front wooden door ending cleanly at floor baseboard (right wall)
  const dx = W * 0.68 - px * 0.42;
  const dy = H * 0.14;
  const dw = W * 0.24;
  const dh = wallBot - dy;
  ctx.fillStyle = "#3c2a1c";
  ctx.strokeStyle = "#110d0a";
  ctx.lineWidth = 4;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeRect(dx, dy, dw, dh);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(dx + (dw * i) / 4, dy); ctx.lineTo(dx + (dw * i) / 4, dy + dh);
    ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.fillStyle = "#525861";
  ctx.fillRect(dx - 14, H * 0.44, 72, 16);
  ctx.strokeRect(dx - 14, H * 0.44, 72, 16);
}

function _drawDoorOpeningEntry(ctx, W, H, cam, t, p, crimson, sceneSpec) {
  const px = cam.x;
  const wallBot = H * 0.72;
  _drawWoodWallAndFloor(ctx, W, H, cam, crimson, 0.72);

  // Coat rack & hanging yellow raincoat on left wall
  const rx = W * 0.12 - px * 0.35;
  ctx.fillStyle = "#2b1d12"; ctx.strokeStyle = "#0e0b08"; ctx.lineWidth = 3;
  ctx.fillRect(rx - 44, H * 0.24, 88, 16); ctx.strokeRect(rx - 44, H * 0.24, 88, 16);
  ctx.beginPath();
  ctx.moveTo(rx - 22, H * 0.26); ctx.lineTo(rx - 36, H * 0.50); ctx.lineTo(rx + 6, H * 0.50); ctx.lineTo(rx - 4, H * 0.26);
  ctx.closePath();
  ctx.fillStyle = "#8a6d28"; ctx.fill(); ctx.stroke();

  // Animated opening doorway (x = 0.58W .. 0.82W, y = 0.14H .. wallBot)
  const dx = W * 0.58 - px * 0.42;
  const dy = H * 0.14;
  const dw = W * 0.24;
  const dh = wallBot - dy;
  const openMode = sceneSpec.door_open || "opening";
  const openAmt = openMode === "open" ? 1.0 : (openMode === "opening" ? _smoothstep(_clamp01(p * 2.2)) : 0.0);

  // Draw exterior storm inside doorframe behind opening door
  _drawExteriorNightRegion(ctx, dx, dy, dw, dh, t, cam, crimson, true);

  // Silver-blue cold mist & rain light spilling onto floorboards as door swings open
  if (openAmt > 0.05) {
    const spillG = ctx.createLinearGradient(dx, wallBot, dx, H);
    spillG.addColorStop(0, `rgba(148, 198, 238, ${(0.34 * openAmt).toFixed(2)})`);
    spillG.addColorStop(1, "rgba(120, 175, 225, 0)");
    ctx.fillStyle = spillG;
    ctx.beginPath();
    ctx.moveTo(dx, wallBot);
    ctx.lineTo(dx + dw * Math.max(0.25, openAmt), wallBot);
    ctx.lineTo(dx + dw + W * 0.08, H);
    ctx.lineTo(dx - W * 0.18 * openAmt, H);
    ctx.closePath();
    ctx.fill();
  }

  // Foreshortened wooden door leaf pivoting around right jamb
  const leafW = Math.max(24, dw * (1.0 - openAmt * 0.82));
  ctx.fillStyle = "#3f2b1c";
  ctx.strokeStyle = "#100c08";
  ctx.lineWidth = 4;
  ctx.fillRect(dx + dw - leafW, dy, leafW, dh);
  ctx.strokeRect(dx + dw - leafW, dy, leafW, dh);
  ctx.strokeStyle = "#0e0a08";
  ctx.lineWidth = 8;
  ctx.strokeRect(dx, dy, dw, dh);
}

function _drawGuardPostInterior(ctx, W, H, cam, t, crimson, sceneSpec) {
  const px = cam.x;
  _drawWoodWallAndFloor(ctx, W, H, cam, crimson, 0.72);

  // Wide panoramic rain-streaked pine window
  const wx = W * 0.18 - px * 0.35;
  const wy = H * 0.12;
  const ww = W * 0.58;
  const wh = H * 0.40;
  _drawExteriorNightRegion(ctx, wx, wy, ww, wh, t, cam, crimson, true);
  ctx.strokeStyle = "#14100d"; ctx.lineWidth = 10; ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh); ctx.stroke();

  // Left coat rack & storage chest resting on floor
  const bx = W * 0.04 - px * 0.40;
  ctx.fillStyle = "#322216"; ctx.strokeStyle = "#100c08"; ctx.lineWidth = 3;
  ctx.fillRect(bx, H * 0.58, W * 0.11, H * 0.16);
  ctx.strokeRect(bx, H * 0.58, W * 0.11, H * 0.16);

  // Right analog wall clock + shift clipboard
  const cx = W * 0.88 - px * 0.40;
  const cy = H * 0.24;
  ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.fillStyle = "#d9d4c6"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#161210"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 22); ctx.moveTo(cx, cy); ctx.lineTo(cx + 18, cy + 10);
  ctx.lineWidth = 3; ctx.stroke();

  _drawHangingLamp(ctx, W * 0.50 - px * 0.30, 0, H * 0.09, t, crimson, Boolean(sceneSpec && sceneSpec.bulb_broken));
}

function _drawGuardPostDesk(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  _drawWoodWallAndFloor(ctx, W, H, cam, crimson, 0.72);

  // Left small rainy night window
  const wx = W * 0.08 - px * 0.34;
  const wy = H * 0.14;
  const ww = W * 0.18;
  const wh = H * 0.28;
  _drawExteriorNightRegion(ctx, wx, wy, ww, wh, t, cam, crimson, true);
  ctx.strokeStyle = "#14100d"; ctx.lineWidth = 7; ctx.strokeRect(wx, wy, ww, wh);

  // Framed duty board on wall
  const bx = W * 0.68 - px * 0.38;
  ctx.fillStyle = "#7b5e3f"; ctx.strokeStyle = "#14100d"; ctx.lineWidth = 5;
  ctx.fillRect(bx, H * 0.14, W * 0.22, H * 0.24);
  ctx.strokeRect(bx, H * 0.14, W * 0.22, H * 0.24);
  ctx.fillStyle = "#d5ccb8";
  ctx.fillRect(bx + 18, H * 0.165, W * 0.08, H * 0.14);
  ctx.fillStyle = "#c93636";
  ctx.fillRect(bx + W * 0.11, H * 0.18, W * 0.07, H * 0.10);

  // Warm overhead wall glow behind desk area
  const lx = W * 0.66 - px * 0.35;
  const cg = ctx.createRadialGradient(lx, H * 0.26, 16, lx, H * 0.68, W * 0.42);
  cg.addColorStop(0, crimson ? "rgba(255, 65, 65, 0.42)" : "rgba(255, 206, 120, 0.40)");
  cg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, W, H);
}

function _drawGuardPostDeskForeground(ctx, W, H, cam, t, crimson, sceneSpec) {
  const px = cam.x;
  const deskY = H * 0.72;
  const dg = ctx.createLinearGradient(0, deskY, 0, H);
  dg.addColorStop(0, "#4a3725");
  dg.addColorStop(0.28, "#332418");
  dg.addColorStop(1, "#1a110b");
  ctx.fillStyle = dg;
  ctx.fillRect(0, deskY, W, H - deskY);
  ctx.strokeStyle = "#0e0a06";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, deskY); ctx.lineTo(W, deskY); ctx.stroke();

  // Open torn logbook on right
  const bx = W * 0.80 - px * 0.5;
  const by = deskY + 20;
  ctx.fillStyle = "#cfc6b2"; ctx.strokeStyle = "#161412"; ctx.lineWidth = 3;
  ctx.fillRect(bx - 110, by, 104, 72); ctx.strokeRect(bx - 110, by, 104, 72);
  ctx.beginPath();
  ctx.moveTo(bx, by); ctx.lineTo(bx + 104, by); ctx.lineTo(bx + 104, by + 46);
  ctx.lineTo(bx + 56, by + 70); ctx.lineTo(bx, by + 72); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#a32222"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(bx + 14, by + 20); ctx.lineTo(bx + 82, by + 24);
  ctx.moveTo(bx + 14, by + 36); ctx.lineTo(bx + 68, by + 38); ctx.stroke();

  // Rugged VHF 14.2 MHz radio in center-right
  const rx = W * 0.52 - px * 0.48;
  const ry = deskY - 56;
  const batteryOut = Boolean(sceneSpec && sceneSpec.radio_battery_out);
  const staticFx = Boolean(sceneSpec && sceneSpec.radio_static_fx);

  ctx.fillStyle = "#1d222b"; ctx.strokeStyle = "#0b0d12"; ctx.lineWidth = 3.5;
  ctx.fillRect(rx, ry, 124, 78); ctx.strokeRect(rx, ry, 124, 78);
  ctx.beginPath(); ctx.moveTo(rx + 20, ry); ctx.lineTo(rx + 20, ry - 82); ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = batteryOut ? "#1c2822" : "#48cf78";
  ctx.fillRect(rx + 18, ry + 16, 62, 20);
  ctx.fillStyle = batteryOut ? "#2a1212" : ((Math.sin(t * 7) > 0) ? "#ff3e3e" : "#4a1212");
  ctx.beginPath(); ctx.arc(rx + 100, ry + 26, 6, 0, Math.PI * 2); ctx.fill();

  if (batteryOut) {
    // Detached battery pack lying next to silent radio
    ctx.fillStyle = "#14181e"; ctx.strokeStyle = "#080a0d"; ctx.lineWidth = 3;
    ctx.fillRect(rx - 74, deskY + 14, 54, 28); ctx.strokeRect(rx - 74, deskY + 14, 54, 28);
    ctx.fillStyle = "#b89648";
    ctx.fillRect(rx - 68, deskY + 20, 8, 6);
    ctx.fillRect(rx - 54, deskY + 20, 8, 6);
  }

  if (staticFx) {
    // Animated radio static sound-wave arcs pulsing from VHF speaker
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const cyc = (t * 1.9 + k * 0.33) % 1.0;
      const rad = 24 + cyc * 95;
      const a = ((1 - cyc) * 0.85).toFixed(2);
      ctx.strokeStyle = crimson ? `rgba(255, 95, 95, ${a})` : `rgba(120, 235, 195, ${a})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(rx + 62, ry + 30, rad, -Math.PI * 0.82, -Math.PI * 0.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Steaming porcelain tea mug next to radio
  const mx = W * 0.64 - px * 0.5;
  const my = deskY - 12;
  ctx.fillStyle = "#b8afa2"; ctx.fillRect(mx, my, 36, 40);
  ctx.strokeStyle = "#141210"; ctx.lineWidth = 3; ctx.strokeRect(mx, my, 36, 40);
  ctx.strokeStyle = "rgba(230, 236, 240, 0.35)"; ctx.lineWidth = 2.6;
  for (const dx of [10, 24]) {
    ctx.beginPath();
    ctx.moveTo(mx + dx, my - 6);
    ctx.quadraticCurveTo(mx + dx + Math.sin(t * 2 + dx) * 10, my - 28, mx + dx - 4, my - 52);
    ctx.stroke();
  }
}

function _drawGuardPostBedroomDoor(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const wallBot = H * 0.72;
  _drawWoodWallAndFloor(ctx, W, H, cam, crimson, 0.72);

  // Open inner bedroom doorway on left
  const dx = W * 0.12 - px * 0.38;
  const dy = H * 0.14;
  const dw = W * 0.22;
  const dh = wallBot - dy;
  ctx.fillStyle = "#0e0c0a";
  ctx.fillRect(dx, dy, dw, dh);
  // Warm bunk silhouette + lantern glow inside dark room
  const ig = ctx.createRadialGradient(dx + dw * 0.6, dy + dh * 0.45, 10, dx + dw * 0.5, dy + dh * 0.5, dw * 0.9);
  ig.addColorStop(0, "rgba(255, 185, 92, 0.36)"); ig.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = ig; ctx.fillRect(dx, dy, dw, dh);
  // Wooden bunk edge inside
  ctx.fillStyle = "#2b1e15";
  ctx.fillRect(dx + 14, dy + dh * 0.62, dw * 0.52, dh * 0.38);
  // Half-open inner door leaf
  ctx.fillStyle = "#3a2719"; ctx.strokeStyle = "#100c08"; ctx.lineWidth = 4;
  ctx.fillRect(dx + dw - 54, dy, 54, dh); ctx.strokeRect(dx + dw - 54, dy, 54, dh);
  ctx.lineWidth = 7; ctx.strokeRect(dx, dy, dw, dh);

  // Wall calendar & wooden medicine/oil shelf on right wall
  const sx = W * 0.72 - px * 0.35;
  ctx.fillStyle = "#d8d0be"; ctx.strokeStyle = "#12100e"; ctx.lineWidth = 3;
  ctx.fillRect(sx, H * 0.20, 82, 108); ctx.strokeRect(sx, H * 0.20, 82, 108);
  ctx.fillStyle = "#b83028"; ctx.fillRect(sx, H * 0.20, 82, 26);
  ctx.fillStyle = "#2a1e15"; ctx.fillRect(sx - 20, H * 0.44, 140, 14);
  ctx.strokeRect(sx - 20, H * 0.44, 140, 14);
  ctx.fillStyle = "#384836"; ctx.fillRect(sx + 10, H * 0.44 - 32, 22, 32);
  ctx.strokeRect(sx + 10, H * 0.44 - 32, 22, 32);
}

function _drawGuardPostClockWall(ctx, W, H, cam, t, crimson, sceneSpec) {
  const px = cam.x;
  const wallBot = H * 0.72;
  _drawWoodWallAndFloor(ctx, W, H, cam, crimson, 0.72);

  // Framed topographic mountain terrain map on left wall
  const mx = W * 0.10 - px * 0.35;
  const my = H * 0.16;
  const mw = W * 0.24;
  const mh = H * 0.30;
  ctx.fillStyle = "#c8beaa"; ctx.strokeStyle = "#161210"; ctx.lineWidth = 6;
  ctx.fillRect(mx, my, mw, mh); ctx.strokeRect(mx, my, mw, mh);
  ctx.strokeStyle = "rgba(60, 52, 42, 0.35)"; ctx.lineWidth = 1.8;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.45, my + mh * 0.48, mw * 0.12 * i, mh * 0.10 * i, 0.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = "#8a2b22"; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(mx + 25, my + mh * 0.78); ctx.quadraticCurveTo(mx + mw * 0.48, my + mh * 0.22, mx + mw * 0.86, my + mh * 0.62); ctx.stroke();
  ctx.fillStyle = "#c92a2a"; ctx.beginPath(); ctx.arc(mx + mw * 0.48, my + mh * 0.42, 6, 0, Math.PI * 2); ctx.fill();

  // Supply cabinet grounded cleanly on floor below map
  ctx.fillStyle = "#2c1e14"; ctx.strokeStyle = "#100c08"; ctx.lineWidth = 3.5;
  ctx.fillRect(mx + 12, H * 0.52, mw - 24, wallBot - H * 0.52 + 8);
  ctx.strokeRect(mx + 12, H * 0.52, mw - 24, wallBot - H * 0.52 + 8);

  // Large vintage pendulum wall clock on East wall
  const cx = W * 0.74 - px * 0.40;
  const cy = H * 0.28;
  const revealed = Boolean(sceneSpec && sceneSpec.clock_revealed);
  ctx.fillStyle = "#3a2718"; ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 5;
  ctx.fillRect(cx - 46, cy + 40, 92, 190); ctx.strokeRect(cx - 46, cy + 40, 92, 190);
  ctx.fillStyle = "#17110c"; ctx.fillRect(cx - 28, cy + 68, 56, 138);

  const swing = Math.sin(t * 3.1) * 0.22;
  ctx.save();
  ctx.translate(cx, cy + 68);
  ctx.rotate(swing);
  ctx.strokeStyle = "#c8a45a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 108); ctx.stroke();
  ctx.fillStyle = "#d9b462"; ctx.beginPath(); ctx.arc(0, 114, 16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (revealed) {
    // Swung-open pendulum door revealing carved inscription plaque
    ctx.save();
    ctx.fillStyle = "#2a1911"; ctx.strokeStyle = "#e06c48"; ctx.lineWidth = 2.6;
    ctx.fillRect(cx - 72, cy + 78, 144, 72);
    ctx.strokeRect(cx - 72, cy + 78, 144, 72);
    ctx.fillStyle = "#f2c278";
    ctx.font = 'bold 14px "Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("17/12 · 29B-054.28", cx, cy + 106);
    ctx.fillStyle = "#ff7868";
    ctx.fillText("KÍP TRỰC: NĂM", cx, cy + 132);
    ctx.restore();
  }

  ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fillStyle = "#e3ddd0"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = "#4d3522"; ctx.stroke();
  ctx.strokeStyle = "#161412"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 48); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - (revealed ? 4 : 12), cy - 52); ctx.stroke();

  const wg = ctx.createRadialGradient(cx, cy, 20, cx, cy, W * 0.45);
  wg.addColorStop(0, crimson ? "rgba(255, 50, 50, 0.34)" : "rgba(255, 206, 120, 0.28)");
  wg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, W, H);
}

function _drawGuardPostFloorDry(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  _drawWoodWallAndFloor(ctx, W, H, cam, crimson, 0.62);

  // Back wooden doorway ending cleanly on horizon floor
  const dx = W * 0.44 - px * 0.35;
  ctx.fillStyle = "#2e2016"; ctx.strokeStyle = "#100c08"; ctx.lineWidth = 4;
  ctx.fillRect(dx, H * 0.14, W * 0.16, H * 0.48);
  ctx.strokeRect(dx, H * 0.14, W * 0.16, H * 0.48);

  // Small high window on right
  const wx = W * 0.72 - px * 0.35;
  _drawExteriorNightRegion(ctx, wx, H * 0.16, W * 0.14, H * 0.22, t, cam, crimson, true);
  ctx.strokeStyle = "#100c08"; ctx.lineWidth = 5; ctx.strokeRect(wx, H * 0.16, W * 0.14, H * 0.22);

  // Warm kerosene heating stove grounded firmly on floor left (0.46H..0.72H)
  const sx = W * 0.10 - px * 0.45;
  const sy = H * 0.48;
  ctx.fillStyle = "#22262c"; ctx.strokeStyle = "#0e1014"; ctx.lineWidth = 3.5;
  ctx.fillRect(sx, sy, 88, H * 0.24);
  ctx.strokeRect(sx, sy, 88, H * 0.24);
  // Stovepipe up into ceiling
  ctx.fillRect(sx + 32, 0, 24, sy);
  // Steaming metal kettle on stove top
  ctx.fillStyle = "#626a74"; ctx.fillRect(sx + 20, sy - 26, 46, 26); ctx.strokeRect(sx + 20, sy - 26, 46, 26);

  const flick = 0.75 + 0.25 * Math.sin(t * 8);
  const hg = ctx.createRadialGradient(sx + 44, sy + 72, 8, sx + 44, sy + 72, 230);
  hg.addColorStop(0, `rgba(255, 148, 52, ${0.65 * flick})`);
  hg.addColorStop(1, "rgba(255, 148, 52, 0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ff9933";
  ctx.fillRect(sx + 22, sy + 52, 44, 34);

  // Dry highlight sheen proving floorboards are bone-dry (NO wet footprints!)
  const drySheen = ctx.createRadialGradient(W * 0.50, H * 0.80, 30, W * 0.50, H * 0.82, W * 0.28);
  drySheen.addColorStop(0, "rgba(255, 188, 112, 0.14)");
  drySheen.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = drySheen;
  ctx.fillRect(0, H * 0.62, W, H * 0.38);
}

function _drawGuardPostStormBreach(ctx, W, H, cam, t) {
  const px = cam.x;
  _drawWoodWallAndFloor(ctx, W, H, cam, true, 0.72);

  // Wide central window blown wide open in raging storm with jagged shattered shards
  const wx = W * 0.20 - px * 0.35;
  const wy = H * 0.12;
  const ww = W * 0.60;
  const wh = H * 0.42;
  _drawExteriorNightRegion(ctx, wx, wy, ww, wh, t, cam, true, true);
  ctx.strokeStyle = "#160a0c"; ctx.lineWidth = 10; ctx.strokeRect(wx, wy, ww, wh);

  // Jagged remaining glass shards along window corners
  ctx.fillStyle = "rgba(205, 228, 248, 0.42)";
  for (const pts of [
    [[wx, wy], [wx + 48, wy], [wx + 18, wy + 52]],
    [[wx + ww, wy], [wx + ww - 56, wy], [wx + ww - 14, wy + 64]],
    [[wx, wy + wh], [wx + 62, wy + wh], [wx + 16, wy + wh - 46]],
  ]) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath(); ctx.fill();
  }

  // Animated torn logbook sheets flying wildly across cabin in gale wind
  for (let i = 0; i < 8; i++) {
    const prog = (t * 0.65 + i * 0.14) % 1.0;
    const sx = wx + prog * (W * 0.85) - W * 0.1;
    const sy = wy + wh * 0.3 + Math.sin(t * 4.5 + i * 1.6) * H * 0.16 + prog * H * 0.12;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 3.2 + i);
    ctx.fillStyle = "rgba(220, 212, 194, 0.82)";
    ctx.strokeStyle = "#161210"; ctx.lineWidth = 2;
    ctx.fillRect(-16, -11, 32, 22); ctx.strokeRect(-16, -11, 32, 22);
    ctx.restore();
  }

  _drawHangingLamp(ctx, W * 0.50 - px * 0.30, 0, H * 0.09, t, true, true);
}

function _drawMountainRavineStorm(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
  sky.addColorStop(0, crimson ? "#26090e" : "#08101a");
  sky.addColorStop(1, crimson ? "#45111a" : "#1c2c3c");
  ctx.fillStyle = sky;
  ctx.fillRect(-120, -40, W + 240, H * 0.68);

  _drawSoftClouds(ctx, W, H, t, px);

  const horY = H * 0.52;
  ctx.fillStyle = "#101922";
  ctx.beginPath();
  ctx.moveTo(-160, horY + 40); ctx.lineTo(W * 0.28 - px * 0.2, H * 0.34);
  ctx.lineTo(W * 0.56 - px * 0.2, H * 0.58); ctx.lineTo(W * 0.85 - px * 0.2, H * 0.30);
  ctx.lineTo(W + 160, H * 0.44); ctx.lineTo(W + 160, H + 60); ctx.lineTo(-160, H + 60); ctx.closePath(); ctx.fill();

  const mg = ctx.createLinearGradient(0, H * 0.48, 0, H);
  mg.addColorStop(0, "rgba(120, 145, 170, 0)");
  mg.addColorStop(0.55, "rgba(130, 155, 175, 0.24)");
  mg.addColorStop(1, "#0d131a");
  ctx.fillStyle = mg;
  ctx.fillRect(-160, H * 0.48, W + 320, H * 0.60);

  // Faint flickering wreck headlights glowing deep in misty ravine
  const flick = Math.sin(t * 14) > -0.4 ? 0.85 : 0.22;
  for (const hx of [W * 0.68 - px * 0.35, W * 0.71 - px * 0.35]) {
    const hg = ctx.createRadialGradient(hx, H * 0.72, 2, hx, H * 0.72, 56);
    hg.addColorStop(0, `rgba(255, 226, 150, ${0.68 * flick})`);
    hg.addColorStop(1, "rgba(255, 226, 150, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, H * 0.72, 56, 0, Math.PI * 2); ctx.fill();
  }

  // Wet asphalt road shoulder & broken steel guardrail on foreground left
  ctx.fillStyle = "#1b2128";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.64);
  ctx.quadraticCurveTo(W * 0.44, H * 0.68, W * 0.62 - px * 0.5, H);
  ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

  // Yellow-black chevron curve warning sign at bend edge
  const sx = W * 0.44 - px * 0.48;
  const sy = H * 0.56;
  ctx.strokeStyle = "#363c44"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(sx, sy + 72); ctx.lineTo(sx, sy); ctx.stroke();
  ctx.fillStyle = "#e0b034"; ctx.strokeStyle = "#121418"; ctx.lineWidth = 3;
  ctx.fillRect(sx - 24, sy - 22, 48, 34); ctx.strokeRect(sx - 24, sy - 22, 48, 34);
  ctx.strokeStyle = "#121418"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(sx - 8, sy - 12); ctx.lineTo(sx + 4, sy - 5); ctx.lineTo(sx - 8, sy + 2); ctx.stroke();

  // Bent snapped highway guardrail
  ctx.strokeStyle = "#b9c0c9"; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  ctx.quadraticCurveTo(W * 0.32, H * 0.66, W * 0.44 - px * 0.5, H * 0.80);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W * 0.45 - px * 0.5, H * 0.82);
  ctx.lineTo(W * 0.52 - px * 0.5, H * 0.90);
  ctx.stroke();
}

function _drawDawnMemorialPass(ctx, W, H, cam, t) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  sky.addColorStop(0, "#182b42");
  sky.addColorStop(0.6, "#46637a");
  sky.addColorStop(1, "#c88d5e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.58);

  const horY = H * 0.56;
  for (let i = 0; i < 10; i++) {
    _drawPineTree(ctx, W * (-0.02 + i * 0.12) - px * 0.30, horY + 10, H * (0.28 + (i % 3) * 0.05), i, t, "#142022");
  }

  ctx.fillStyle = "#1b251f";
  ctx.fillRect(0, horY, W, H - horY);

  ctx.beginPath();
  ctx.moveTo(W * 0.46 - px * 0.4, horY); ctx.lineTo(W * 0.54 - px * 0.4, horY);
  ctx.lineTo(W * 0.78 - px * 0.75, H); ctx.lineTo(W * 0.22 - px * 0.75, H);
  ctx.closePath();
  ctx.fillStyle = "#2b3238"; ctx.fill();

  ctx.strokeStyle = "rgba(230, 236, 240, 0.45)";
  ctx.lineWidth = 4; ctx.setLineDash([22, 20]);
  ctx.beginPath(); ctx.moveTo(W * 0.50 - px * 0.4, horY + 12); ctx.lineTo(W * 0.50 - px * 0.75, H); ctx.stroke();
  ctx.setLineDash([]);

  // Roadside stone memorial with grounded stone plinth, glowing incense & curling smoke
  const sx = W * 0.20 - px * 0.55;
  ctx.fillStyle = "#3d4248"; ctx.strokeStyle = "#14181e"; ctx.lineWidth = 3;
  ctx.fillRect(sx - 40, H * 0.74, 80, 18); ctx.strokeRect(sx - 40, H * 0.74, 80, 18);
  ctx.fillStyle = "#626a73";
  ctx.beginPath(); ctx.roundRect(sx - 28, H * 0.67, 56, 76, [10, 10, 2, 2]); ctx.fill(); ctx.stroke();
  for (const dx of [-7, 0, 7]) {
    ctx.strokeStyle = "#6e5138"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + dx, H * 0.74); ctx.lineTo(sx + dx, H * 0.70); ctx.stroke();
    ctx.fillStyle = "#ff5b28"; ctx.beginPath(); ctx.arc(sx + dx, H * 0.70, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(220, 228, 236, 0.34)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, H * 0.71);
  ctx.quadraticCurveTo(sx + Math.sin(t * 1.8) * 14, H * 0.66, sx - 6, H * 0.61);
  ctx.stroke();

  const px2 = W * 0.78 - px * 0.55;
  ctx.strokeStyle = "#2c333d"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(px2, H * 0.78); ctx.lineTo(px2, H * 0.44); ctx.stroke();
  const blink = 0.5 + 0.5 * Math.sin(t * 4.5);
  const bg = ctx.createRadialGradient(px2, H * 0.44, 4, px2, H * 0.44, 65);
  bg.addColorStop(0, `rgba(255, 165, 45, ${0.8 * blink})`); bg.addColorStop(1, "rgba(255, 165, 45, 0)");
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(px2, H * 0.44, 65, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb84d"; ctx.beginPath(); ctx.arc(px2, H * 0.44, 7, 0, Math.PI * 2); ctx.fill();
}

function _drawStationTicketHall(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const wallBot = H * 0.72;

  // Slate-teal painted concrete waiting hall walls
  ctx.fillStyle = crimson ? "#261014" : "#252f35";
  ctx.fillRect(-140, -40, W + 280, wallBot + 40);
  // Lower wainscot dado band
  ctx.fillStyle = crimson ? "#1a0b0e" : "#1a2227";
  ctx.fillRect(-140, H * 0.46, W + 280, wallBot - H * 0.46);
  ctx.strokeStyle = "#101418"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-140, H * 0.46); ctx.lineTo(W + 140, H * 0.46); ctx.stroke();

  // Perspective ceramic tiled station floor (0.72H..1.00H)
  ctx.fillStyle = "#12161a"; ctx.fillRect(-140, wallBot - 10, W + 280, 12);
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, "#242a30"); fg.addColorStop(1, "#15191d");
  ctx.fillStyle = fg; ctx.fillRect(-140, wallBot + 2, W + 280, H - wallBot + 40);
  ctx.strokeStyle = "rgba(12, 16, 20, 0.55)"; ctx.lineWidth = 2.4;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + i * W * 0.085 - px * 0.35, wallBot + 2);
    ctx.lineTo(W * 0.5 + i * W * 0.21 - px * 0.65, H + 40);
    ctx.stroke();
  }
  for (const r of [0.22, 0.48, 0.78]) {
    const sy = wallBot + (H - wallBot) * r;
    ctx.beginPath(); ctx.moveTo(-140, sy); ctx.lineTo(W + 140, sy); ctx.stroke();
  }

  // Left: Warm Amber Ticket Window Booth ("PHÒNG VÉ")
  const tx = W * 0.08 - px * 0.36;
  ctx.fillStyle = "#1a2024"; ctx.strokeStyle = "#0e1214"; ctx.lineWidth = 5;
  ctx.fillRect(tx, H * 0.20, W * 0.24, H * 0.36); ctx.strokeRect(tx, H * 0.20, W * 0.24, H * 0.36);
  ctx.fillStyle = "#d9a94e"; ctx.fillRect(tx + 18, H * 0.28, W * 0.24 - 36, H * 0.22);
  // Steel security bars across ticket window
  ctx.strokeStyle = "#1a1d20"; ctx.lineWidth = 4;
  for (let i = 1; i <= 5; i++) {
    const bx = tx + 18 + ((W * 0.24 - 36) * i) / 6;
    ctx.beginPath(); ctx.moveTo(bx, H * 0.28); ctx.lineTo(bx, H * 0.50); ctx.stroke();
  }
  ctx.fillStyle = "#f2c66d";
  ctx.font = 'bold 18px "Segoe UI", "Noto Sans", sans-serif'; ctx.textAlign = "center";
  ctx.fillText("PHÒNG VÉ", tx + W * 0.12, H * 0.25);

  // Center-right: Train Schedule Board ("TÀU SỐ 7 · 23:50") + Analog Clock + Waiting Bench
  const sbX = W * 0.46 - px * 0.35;
  ctx.fillStyle = "#141a1e"; ctx.strokeStyle = "#0c1012"; ctx.lineWidth = 5;
  ctx.fillRect(sbX, H * 0.18, W * 0.22, H * 0.20); ctx.strokeRect(sbX, H * 0.18, W * 0.22, H * 0.20);
  ctx.fillStyle = "#f0be58";
  ctx.font = 'bold 16px "Segoe UI", "Noto Sans", sans-serif';
  ctx.fillText("TÀU SỐ 7 · 23:50", sbX + W * 0.11, H * 0.24);
  ctx.fillStyle = "#88c8b0";
  ctx.fillText("TOA 1–7 · CỬA 1", sbX + W * 0.11, H * 0.31);

  // Station Waiting Bench grounded firmly on floor (0.58H..0.72H)
  const bnX = W * 0.54 - px * 0.40;
  ctx.fillStyle = "#3b2c20"; ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 4;
  ctx.fillRect(bnX, H * 0.58, W * 0.24, 16); ctx.strokeRect(bnX, H * 0.58, W * 0.24, 16);
  ctx.fillRect(bnX + 16, H * 0.59, 14, wallBot - H * 0.59);
  ctx.fillRect(bnX + W * 0.24 - 30, H * 0.59, 14, wallBot - H * 0.59);

  // Glass rain-streaked exit door on far right leading out to rainy platform
  const ex = W * 0.84 - px * 0.42;
  ctx.fillStyle = "#0b141e"; ctx.strokeStyle = "#14181e"; ctx.lineWidth = 6;
  ctx.fillRect(ex, H * 0.16, W * 0.13, wallBot - H * 0.16);
  ctx.strokeRect(ex, H * 0.16, W * 0.13, wallBot - H * 0.16);

  _drawHangingLamp(ctx, W * 0.42 - px * 0.25, 0, H * 0.08, t, crimson, false);
}

function _drawRainyStationPlatform(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const platY = H * 0.72;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
  sky.addColorStop(0, crimson ? "#240a0e" : "#08111c");
  sky.addColorStop(1, crimson ? "#44121a" : "#1b2c3b");
  ctx.fillStyle = sky;
  ctx.fillRect(-140, -40, W + 280, H * 0.72);
  _drawSoftClouds(ctx, W, H, t, px);

  // Brick/concrete railway station building facade on left (ZERO pine trees!)
  const bx = -80 - px * 0.30;
  ctx.fillStyle = "#222931"; ctx.strokeStyle = "#0e1216"; ctx.lineWidth = 4;
  ctx.fillRect(bx, H * 0.14, W * 0.56, platY - H * 0.14);
  ctx.strokeRect(bx, H * 0.14, W * 0.56, platY - H * 0.14);
  // Warm amber glowing station ticket-hall windows & arched doorway
  for (const wx of [W * 0.06, W * 0.19, W * 0.32]) {
    const xPos = wx - px * 0.32;
    ctx.fillStyle = "#e0a94f"; ctx.fillRect(xPos, H * 0.28, W * 0.09, H * 0.18);
    ctx.strokeRect(xPos, H * 0.28, W * 0.09, H * 0.18);
    ctx.beginPath(); ctx.moveTo(xPos + W * 0.045, H * 0.28); ctx.lineTo(xPos + W * 0.045, H * 0.46); ctx.stroke();
  }
  // Wooden platform waiting bench against station wall
  ctx.fillStyle = "#3a2b1e";
  ctx.fillRect(W * 0.12 - px * 0.36, H * 0.60, W * 0.22, 16);
  ctx.fillRect(W * 0.14 - px * 0.36, H * 0.61, 14, platY - H * 0.61);
  ctx.fillRect(W * 0.30 - px * 0.36, H * 0.61, 14, platY - H * 0.61);

  // Steel canopy support pillars grounding cleanly on platform
  for (const pCol of [W * 0.04, W * 0.46]) {
    ctx.fillStyle = "#2b333d"; ctx.strokeStyle = "#101418"; ctx.lineWidth = 3;
    ctx.fillRect(pCol - px * 0.36, H * 0.14, 18, platY - H * 0.14);
    ctx.strokeRect(pCol - px * 0.36, H * 0.14, 18, platY - H * 0.14);
  }

  // Parked vintage teal-green night train carriage on right track (x=0.54W..1.05W)
  const tx = W * 0.54 - px * 0.40;
  const ty = H * 0.20;
  const tw = W * 0.54;
  const th = platY - ty;
  ctx.fillStyle = "#192b28"; ctx.strokeStyle = "#0a0e10"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, [24, 0, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#d4963a"; ctx.fillRect(tx, ty + th * 0.50, tw, 12);
  // Coach boarding vestibule door + vertical grab rails
  ctx.fillStyle = "#11191a"; ctx.fillRect(tx + 28, ty + th * 0.14, W * 0.07, th * 0.84);
  ctx.strokeRect(tx + 28, ty + th * 0.14, W * 0.07, th * 0.84);
  // Warm rounded carriage windows
  for (let i = 0; i < 3; i++) {
    const wx = tx + W * 0.13 + i * W * 0.12;
    const wy = ty + th * 0.16;
    ctx.fillStyle = i === 2 ? "#131c1e" : "#ecc169";
    ctx.beginPath(); ctx.roundRect(wx, wy, W * 0.09, th * 0.28, 8); ctx.fill(); ctx.stroke();
  }

  // Steel canopy overhang roof + glowing station sign "GA ĐÈO CẢ · SÂN GA 1" + station clock
  ctx.fillStyle = "#1b2129";
  ctx.fillRect(-140, 0, W + 280, H * 0.14);
  ctx.strokeStyle = "#0d1015"; ctx.lineWidth = 5;
  ctx.strokeRect(-140, 0, W + 280, H * 0.14);

  const sx = W * 0.24 - px * 0.35;
  ctx.fillStyle = "#d9a94e"; ctx.strokeStyle = "#121418"; ctx.lineWidth = 4;
  ctx.fillRect(sx - 150, H * 0.16, 300, 44); ctx.strokeRect(sx - 150, H * 0.16, 300, 44);
  ctx.fillStyle = "#161412";
  ctx.font = 'bold 18px "Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("GA ĐÈO CẢ · SÂN GA 1", sx, H * 0.16 + 28);

  const cx = W * 0.45 - px * 0.35;
  const cy = H * 0.22;
  ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fillStyle = "#e3ddd0"; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 20); ctx.moveTo(cx, cy); ctx.lineTo(cx + 14, cy + 8); ctx.stroke();

  // Wet concrete platform floor (0.72H..1.00H) + yellow safety tactile line + puddles
  const fg = ctx.createLinearGradient(0, platY, 0, H);
  fg.addColorStop(0, "#242b33");
  fg.addColorStop(1, "#14181e");
  ctx.fillStyle = fg;
  ctx.fillRect(-140, platY, W + 280, H - platY + 40);
  ctx.fillStyle = "rgba(218, 178, 56, 0.72)";
  ctx.fillRect(-140, platY + 26, W + 280, 12);

  _drawRainPuddle(ctx, W * 0.36 - px * 0.5, H * 0.86, 120, 22, t, true);
  _drawRainPuddle(ctx, W * 0.68 - px * 0.5, H * 0.89, 95, 18, t + 0.5, true);
}

function _drawTrainCarriageInterior(ctx, W, H, cam, t, crimson, sceneSpec) {
  const px = cam.x;
  const swayY = Math.sin(t * 5.2) * 1.4;
  const layout = getSceneLayoutSpec(sceneSpec, W, H, cam);
  const wr = layout.windowRect;
  const wallBot = H * 0.72;

  ctx.save();
  ctx.translate(0, swayY);

  // Rain streaks & subtle glass glint OVER windowRect (keeping behind_window actors visible!)
  ctx.save();
  ctx.beginPath(); ctx.roundRect(wr.x, wr.y, wr.w, wr.h, 14); ctx.clip();
  ctx.fillStyle = "rgba(16, 28, 40, 0.18)";
  ctx.fillRect(wr.x, wr.y, wr.w, wr.h);
  ctx.strokeStyle = "rgba(195, 224, 248, 0.34)"; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const rx = wr.x + ((i * 59 + t * 140) % wr.w);
    const ry = wr.y + ((i * 77 + t * 280) % (wr.h - 15));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 10, ry + 18); ctx.stroke();
  }
  ctx.restore();

  // Brushed aluminum-steel passenger coach wall around window cutout (ZERO wood cabin planks!)
  ctx.save();
  ctx.beginPath();
  ctx.rect(-140, -40, W + 280, wallBot + 40);
  ctx.roundRect(wr.x, wr.y, wr.w, wr.h, 14);
  ctx.clip("evenodd");
  ctx.fillStyle = crimson ? "#2a1217" : "#2f3942";
  ctx.fillRect(-140, -40, W + 280, wallBot + 40);
  // Lower steel wainscot dado panel
  ctx.fillStyle = crimson ? "#1e0c10" : "#212931";
  ctx.fillRect(-140, H * 0.50, W + 280, wallBot - H * 0.50);
  ctx.strokeStyle = "#14181e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-140, H * 0.50); ctx.lineTo(W + 140, H * 0.50); ctx.stroke();
  // Vertical aluminum coach frame pillars
  for (let x = 0; x < W; x += 260) {
    ctx.fillStyle = "rgba(16, 22, 28, 0.45)";
    ctx.fillRect(x - px * 0.3, 0, 12, wallBot);
  }
  ctx.restore();

  // Aluminum train window frame + tied navy curtains on left/right edges
  ctx.strokeStyle = "#12171d"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.roundRect(wr.x, wr.y, wr.w, wr.h, 14); ctx.stroke();
  ctx.fillStyle = "#1e324a";
  ctx.fillRect(wr.x - 10, wr.y - 4, 24, wr.h + 8);
  ctx.fillRect(wr.x + wr.w - 14, wr.y - 4, 24, wr.h + 8);

  // Overhead chrome luggage rack + suitcase silhouettes
  ctx.fillStyle = "#1c2329"; ctx.fillRect(-140, -40, W + 280, H * 0.08 + 40);
  ctx.strokeStyle = "#626d7a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W * 0.06, H * 0.12); ctx.lineTo(W * 0.94, H * 0.12); ctx.stroke();
  ctx.fillStyle = "#3b2c22"; ctx.strokeStyle = "#121418"; ctx.lineWidth = 2.5;
  ctx.fillRect(W * 0.18, H * 0.065, 68, 42); ctx.strokeRect(W * 0.18, H * 0.065, 68, 42);
  ctx.fillStyle = "#2b3b42";
  ctx.fillRect(W * 0.68, H * 0.072, 54, 36); ctx.strokeRect(W * 0.68, H * 0.072, 54, 36);

  // Red train plate TOA 07 · GHẾ 12
  const px2 = W * 0.76 - px * 0.35;
  ctx.fillStyle = "#b83630"; ctx.strokeStyle = "#12100e"; ctx.lineWidth = 3;
  ctx.fillRect(px2, H * 0.18, 134, 34); ctx.strokeRect(px2, H * 0.18, 134, 34);
  ctx.fillStyle = "#f2ede2";
  ctx.font = 'bold 15px "Segoe UI", "Noto Sans", sans-serif'; ctx.textAlign = "center";
  ctx.fillText("TOA 07 · GHẾ 12", px2 + 67, H * 0.18 + 23);

  // Contoured teal-green vinyl railway bench seats on right against wall
  const bx = W * 0.54 - px * 0.38;
  ctx.fillStyle = "#1d4039"; ctx.strokeStyle = "#0e1514"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(bx, H * 0.42, W * 0.38, wallBot - H * 0.42, [14, 14, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#234d44";
  ctx.fillRect(bx + 12, H * 0.43, W * 0.17, H * 0.14);
  ctx.fillRect(bx + W * 0.19, H * 0.43, W * 0.17, H * 0.14);
  ctx.fillStyle = "#17342e"; ctx.fillRect(bx - 8, H * 0.58, W * 0.40, wallBot - H * 0.58);
  ctx.strokeRect(bx - 8, H * 0.58, W * 0.40, wallBot - H * 0.58);

  // Ribbed industrial slate-grey train floor + burgundy aisle carpet runner
  ctx.fillStyle = "#13181d";
  ctx.fillRect(-140, wallBot - 12, W + 280, 14);
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, crimson ? "#2c1418" : "#242b32");
  fg.addColorStop(1, "#15191e");
  ctx.fillStyle = fg;
  ctx.fillRect(-140, wallBot + 2, W + 280, H - wallBot + 40);

  ctx.fillStyle = crimson ? "#541920" : "#4a1f24";
  ctx.strokeStyle = "#626d78"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.34, wallBot + 2); ctx.lineTo(W * 0.66, wallBot + 2);
  ctx.lineTo(W * 0.84, H + 40); ctx.lineTo(W * 0.16, H + 40);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  _drawHangingLamp(ctx, W * 0.50 - px * 0.25, 0, H * 0.08, t, crimson, Boolean(sceneSpec && sceneSpec.bulb_broken));
  ctx.restore();
}

function _drawTrainVestibuleDoor(ctx, W, H, cam, t, p, crimson, sceneSpec) {
  const px = cam.x;
  const wallBot = H * 0.72;

  // Corrugated dark steel vestibule walls + vertical accordion rubber gangway folds
  ctx.fillStyle = crimson ? "#230c10" : "#1c2228";
  ctx.fillRect(-140, -40, W + 280, wallBot + 40);
  ctx.strokeStyle = "rgba(8, 10, 14, 0.55)"; ctx.lineWidth = 4;
  for (let x = -40; x < W + 80; x += 48) {
    ctx.beginPath(); ctx.moveTo(x - px * 0.3, 0); ctx.lineTo(x - px * 0.3, wallBot); ctx.stroke();
  }
  ctx.fillStyle = "#12161b";
  ctx.fillRect(-140, wallBot - 12, W + 280, 14);
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, "#262c34"); fg.addColorStop(1, "#15191e");
  ctx.fillStyle = fg; ctx.fillRect(-140, wallBot + 2, W + 280, H - wallBot + 40);
  ctx.strokeStyle = "rgba(10, 12, 16, 0.6)"; ctx.lineWidth = 2.6;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + i * W * 0.09, wallBot + 2);
    ctx.lineTo(W * 0.5 + i * W * 0.22, H);
    ctx.stroke();
  }

  // Red stencil plate "TOA 8 · CẤM QUA" on left wall
  const sx = W * 0.14 - px * 0.35;
  ctx.fillStyle = "#8a2222"; ctx.strokeStyle = "#0e1014"; ctx.lineWidth = 4;
  ctx.fillRect(sx, H * 0.28, W * 0.18, 52); ctx.strokeRect(sx, H * 0.28, W * 0.18, 52);
  ctx.fillStyle = "#f2eae0";
  ctx.font = 'bold 17px "Segoe UI", "Noto Sans", sans-serif'; ctx.textAlign = "center";
  ctx.fillText("TOA 8 · CẤM QUA", sx + W * 0.09, H * 0.28 + 32);

  // Heavy sliding steel bulkhead door leading into DARK STEEL CORRIDOR OF CARRIAGE 8 (ZERO pine trees!)
  const dx = W * 0.56 - px * 0.40;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = wallBot - dy;
  const openMode = sceneSpec.door_open || "opening";
  const openAmt = openMode === "open" ? 1.0 : (openMode === "opening" ? _smoothstep(_clamp01(p * 2.2)) : 0.0);

  ctx.save();
  ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
  // Dark receding steel corridor inside abandoned Coach 8
  ctx.fillStyle = crimson ? "#1e080c" : "#0e1619";
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = "#223036"; ctx.lineWidth = 3;
  // Perspective corridor walls & dark seats inside Toa 8
  ctx.beginPath();
  ctx.moveTo(dx, dy); ctx.lineTo(dx + dw * 0.28, dy + dh * 0.24);
  ctx.lineTo(dx + dw * 0.28, dy + dh * 0.80); ctx.lineTo(dx, dy + dh);
  ctx.moveTo(dx + dw, dy); ctx.lineTo(dx + dw * 0.72, dy + dh * 0.24);
  ctx.lineTo(dx + dw * 0.72, dy + dh * 0.80); ctx.lineTo(dx + dw, dy + dh);
  ctx.stroke();
  ctx.fillStyle = "#162024";
  ctx.fillRect(dx + dw * 0.28, dy + dh * 0.24, dw * 0.44, dh * 0.56);
  // Flickering eerie green tube inside Toa 8 ceiling
  if (Math.sin(t * 17) > -0.6) {
    ctx.fillStyle = crimson ? "rgba(255, 85, 85, 0.7)" : "rgba(155, 228, 200, 0.7)";
    ctx.fillRect(dx + dw * 0.38, dy + 20, dw * 0.24, 6);
  }
  ctx.restore();

  // Cold ghostly mist spill across steel vestibule floor
  if (openAmt > 0.05) {
    const spill = ctx.createLinearGradient(dx, wallBot, dx, H);
    spill.addColorStop(0, `rgba(140, 220, 210, ${(0.32 * openAmt).toFixed(2)})`);
    spill.addColorStop(1, "rgba(120, 195, 190, 0)");
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(dx, wallBot); ctx.lineTo(dx + dw * Math.max(0.25, openAmt), wallBot);
    ctx.lineTo(dx + dw + W * 0.08, H); ctx.lineTo(dx - W * 0.18 * openAmt, H);
    ctx.closePath(); ctx.fill();
  }

  // Sliding steel door leaf shifting smoothly right
  const slideX = dx + dw * 0.84 * openAmt;
  const leafW = Math.max(26, dw * (1.0 - openAmt * 0.84));
  ctx.fillStyle = "#313a44"; ctx.strokeStyle = "#0e1216"; ctx.lineWidth = 4;
  ctx.fillRect(slideX, dy, leafW, dh); ctx.strokeRect(slideX, dy, leafW, dh);
  if (leafW > 80) {
    ctx.fillStyle = "#16242c";
    ctx.fillRect(slideX + leafW * 0.28, dy + 36, leafW * 0.44, dh * 0.26);
    ctx.strokeRect(slideX + leafW * 0.28, dy + 36, leafW * 0.44, dh * 0.26);
  }
  ctx.strokeStyle = "#0b0e12"; ctx.lineWidth = 8; ctx.strokeRect(dx, dy, dw, dh);
}

function _drawTrainGhostCarriage(ctx, W, H, cam, t, crimson, sceneSpec) {
  const px = cam.x;
  const wallBot = H * 0.72;
  // Cold eerie desaturated steel coach walls
  ctx.fillStyle = crimson ? "#260b10" : "#182124";
  ctx.fillRect(-140, -40, W + 280, wallBot + 40);
  ctx.fillStyle = "#11181b";
  ctx.fillRect(-140, H * 0.50, W + 280, wallBot - H * 0.50);
  ctx.strokeStyle = "rgba(8, 12, 14, 0.55)"; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 220) {
    ctx.beginPath(); ctx.moveTo(x - px * 0.3, 0); ctx.lineTo(x - px * 0.3, wallBot); ctx.stroke();
  }

  // Cracked rounded storm windows with dark stormy coast night (NO pine trees!)
  const wx = W * 0.14 - px * 0.35;
  const wy = H * 0.16;
  const ww = W * 0.46;
  const wh = H * 0.34;
  _drawExteriorNightRegion(ctx, wx, wy, ww, wh, t, cam, crimson, false);
  ctx.strokeStyle = "#0e1214"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 12); ctx.stroke();
  ctx.strokeStyle = "rgba(210, 232, 245, 0.42)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(wx + ww * 0.28, wy); ctx.lineTo(wx + ww * 0.34, wy + wh * 0.55); ctx.lineTo(wx + ww * 0.24, wy + wh); ctx.stroke();

  // Broken dark coach seat silhouette & scratched GHẾ 00 plate
  ctx.fillStyle = "#141c1f"; ctx.strokeStyle = "#0a0e10"; ctx.lineWidth = 3;
  ctx.fillRect(W * 0.16 - px * 0.36, H * 0.52, W * 0.28, wallBot - H * 0.52);
  ctx.strokeRect(W * 0.16 - px * 0.36, H * 0.52, W * 0.28, wallBot - H * 0.52);

  // Ribbed dark steel floor
  ctx.fillStyle = "#0e1315"; ctx.fillRect(-140, wallBot - 12, W + 280, 14);
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, crimson ? "#2a0e12" : "#1e2729"); fg.addColorStop(1, "#0e1314");
  ctx.fillStyle = fg; ctx.fillRect(-140, wallBot + 2, W + 280, H - wallBot + 40);

  // Open inspection locker on right wall revealing HỒ SƠ PHANH 12/08
  const lx = W * 0.72 - px * 0.40;
  ctx.fillStyle = "#262f33"; ctx.strokeStyle = "#0c1012"; ctx.lineWidth = 5;
  ctx.fillRect(lx, H * 0.18, 148, 220); ctx.strokeRect(lx, H * 0.18, 148, 220);

  if (sceneSpec && sceneSpec.clue_revealed) {
    ctx.save();
    ctx.fillStyle = "#1d1414"; ctx.strokeStyle = "#e06c48"; ctx.lineWidth = 2.8;
    ctx.fillRect(lx - 18, H * 0.24, 184, 86); ctx.strokeRect(lx - 18, H * 0.24, 184, 86);
    ctx.fillStyle = "#f2c278";
    ctx.font = 'bold 14px "Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("HỒ SƠ PHANH 12/08", lx + 74, H * 0.24 + 34);
    ctx.fillStyle = "#ff7868";
    ctx.fillText("TRƯỞNG TOA: TƯ", lx + 74, H * 0.24 + 62);
    ctx.restore();
  }

  // Flickering cold green overhead tube light
  const flick = crimson ? (0.55 + 0.45 * Math.sin(t * 16)) : (Math.sin(t * 21) > -0.78 ? 0.9 : 0.22);
  ctx.fillStyle = crimson ? "#ff8888" : "#bfe8da";
  ctx.fillRect(W * 0.44 - px * 0.25, H * 0.04, 130, 10);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.06, 12, W * 0.5, H * 0.28, W * 0.46);
  glow.addColorStop(0, crimson ? `rgba(255, 55, 55, ${0.42 * flick})` : `rgba(160, 235, 208, ${0.28 * flick})`);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
}

function _drawRailwayCliffStorm(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
  sky.addColorStop(0, crimson ? "#26090e" : "#08101a");
  sky.addColorStop(1, crimson ? "#45111a" : "#1c2c3c");
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -40, W + 320, H * 0.68);
  _drawSoftClouds(ctx, W, H, t, px);

  const horY = H * 0.52;
  ctx.fillStyle = "#101922";
  ctx.beginPath();
  ctx.moveTo(-160, horY + 40); ctx.lineTo(W * 0.28 - px * 0.2, H * 0.34);
  ctx.lineTo(W * 0.56 - px * 0.2, H * 0.58); ctx.lineTo(W * 0.85 - px * 0.2, H * 0.30);
  ctx.lineTo(W + 160, H * 0.44); ctx.lineTo(W + 160, H + 60); ctx.lineTo(-160, H + 60); ctx.closePath(); ctx.fill();

  const mg = ctx.createLinearGradient(0, H * 0.48, 0, H);
  mg.addColorStop(0, "rgba(120, 145, 170, 0)");
  mg.addColorStop(0.55, "rgba(130, 155, 175, 0.24)");
  mg.addColorStop(1, "#0d131a");
  ctx.fillStyle = mg;
  ctx.fillRect(-160, H * 0.48, W + 320, H * 0.60);

  // Dark stone mountain railway tunnel portal ("HẦM KHE ĐÁ") carved into left cliff
  const tnX = W * 0.04 - px * 0.35;
  ctx.fillStyle = "#1c2128"; ctx.strokeStyle = "#0a0d10"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(tnX, H * 0.68); ctx.lineTo(tnX, H * 0.42);
  ctx.arc(tnX + 80, H * 0.42, 80, Math.PI, 0);
  ctx.lineTo(tnX + 160, H * 0.68); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#06080b";
  ctx.beginPath();
  ctx.moveTo(tnX + 26, H * 0.68); ctx.lineTo(tnX + 26, H * 0.45);
  ctx.arc(tnX + 80, H * 0.45, 54, Math.PI, 0);
  ctx.lineTo(tnX + 134, H * 0.68); ctx.closePath(); ctx.fill();

  // Faint flickering train carriage lights deep in foggy ravine below
  const flick = Math.sin(t * 14) > -0.4 ? 0.85 : 0.22;
  for (const hx of [W * 0.68 - px * 0.35, W * 0.72 - px * 0.35]) {
    const hg = ctx.createRadialGradient(hx, H * 0.72, 2, hx, H * 0.72, 54);
    hg.addColorStop(0, `rgba(255, 226, 150, ${0.68 * flick})`);
    hg.addColorStop(1, "rgba(255, 226, 150, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, H * 0.72, 54, 0, Math.PI * 2); ctx.fill();
  }

  // Rocky cliff railway ballast shelf & curved twin steel tracks + sleepers on foreground left
  ctx.fillStyle = "#191f25";
  ctx.beginPath();
  ctx.moveTo(-140, H * 0.64);
  ctx.quadraticCurveTo(W * 0.44, H * 0.68, W * 0.62 - px * 0.5, H);
  ctx.lineTo(-140, H); ctx.closePath(); ctx.fill();

  // Wooden railway sleepers & curved steel rails
  ctx.strokeStyle = "#3a2b1e"; ctx.lineWidth = 7;
  for (let i = 0; i < 8; i++) {
    const fp = i / 7;
    const sx = W * (0.04 + fp * 0.38) - px * 0.42;
    const sy = H * (0.68 + fp * 0.24);
    ctx.beginPath(); ctx.moveTo(sx - 28, sy + 14); ctx.lineTo(sx + 38, sy - 6); ctx.stroke();
  }
  ctx.strokeStyle = "#9ca8b4"; ctx.lineWidth = 5;
  for (const offY of [-10, 14]) {
    ctx.beginPath();
    ctx.moveTo(0, H * 0.67 + offY);
    ctx.quadraticCurveTo(W * 0.26, H * 0.73 + offY, W * 0.46 - px * 0.48, H * 0.94 + offY);
    ctx.stroke();
  }
  // Broken snapped iron bridge railing at cliff edge
  ctx.strokeStyle = "#6e7884"; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(W * 0.44 - px * 0.48, H * 0.74);
  ctx.lineTo(W * 0.53 - px * 0.48, H * 0.84);
  ctx.stroke();
}

function _drawDawnCoastalStation(ctx, W, H, cam, t) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  sky.addColorStop(0, "#172a42"); sky.addColorStop(0.55, "#4c6c84"); sky.addColorStop(1, "#e0a26e");
  ctx.fillStyle = sky; ctx.fillRect(-160, -40, W + 320, H * 0.65);

  // Calm golden-blue coastal ocean horizon & distant mountain headlands (ZERO dense pine woods!)
  const horY = H * 0.56;
  ctx.fillStyle = "#192d3d"; ctx.fillRect(-160, horY - 34, W + 320, 38);
  ctx.fillStyle = "#2b4d62"; ctx.fillRect(-160, horY - 12, W + 320, 16);
  ctx.fillStyle = "#15232e";
  ctx.beginPath();
  ctx.moveTo(-160, horY - 20); ctx.lineTo(W * 0.14, H * 0.42); ctx.lineTo(W * 0.34, horY - 20);
  ctx.closePath(); ctx.fill();

  // Calm coastal sky & headland (no floating top-left canopy box)
  ctx.fillStyle = "#15232e";
  ctx.fillStyle = "#23292f"; ctx.fillRect(-160, horY, W + 320, H - horY + 40);
  ctx.strokeStyle = "#3a2c20"; ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const fp = i / 7;
    const ry = horY + 18 + Math.pow(fp, 1.4) * (H - horY - 36);
    const rx = W * 0.58 - px * (0.35 + fp * 0.28);
    const hw = 18 + fp * 62;
    ctx.beginPath(); ctx.moveTo(rx - hw, ry); ctx.lineTo(rx + hw, ry); ctx.stroke();
  }
  ctx.strokeStyle = "#8a949e"; ctx.lineWidth = 4;
  for (const off of [-0.04, 0.04]) {
    ctx.beginPath();
    ctx.moveTo(W * (0.58 + off * 0.4) - px * 0.35, horY);
    ctx.lineTo(W * (0.62 + off * 2.2) - px * 0.65, H);
    ctx.stroke();
  }

  // Grounded stone memorial with plinth & incense on left platform
  const sx = W * 0.20 - px * 0.55;
  ctx.fillStyle = "#3d4248"; ctx.strokeStyle = "#14181e"; ctx.lineWidth = 3;
  ctx.fillRect(sx - 40, H * 0.74, 80, 18); ctx.strokeRect(sx - 40, H * 0.74, 80, 18);
  ctx.fillStyle = "#626a73";
  ctx.beginPath(); ctx.roundRect(sx - 28, H * 0.67, 56, 76, [10, 10, 2, 2]); ctx.fill(); ctx.stroke();
  for (const dx of [-7, 0, 7]) {
    ctx.strokeStyle = "#6e5138"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + dx, H * 0.74); ctx.lineTo(sx + dx, H * 0.70); ctx.stroke();
    ctx.fillStyle = "#ff5b28"; ctx.beginPath(); ctx.arc(sx + dx, H * 0.70, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // Warm amber railway departure semaphore lamp on right
  const lx = W * 0.84 - px * 0.5;
  ctx.strokeStyle = "#2b323c"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(lx, H * 0.78); ctx.lineTo(lx, H * 0.40); ctx.stroke();
  const glow = ctx.createRadialGradient(lx, H * 0.40, 4, lx, H * 0.40, 65);
  glow.addColorStop(0, "rgba(255, 190, 72, 0.8)"); glow.addColorStop(1, "rgba(255, 190, 72, 0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, H * 0.40, 65, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffca62"; ctx.beginPath(); ctx.arc(lx, H * 0.40, 8, 0, Math.PI * 2); ctx.fill();
}

export function drawSceneBackground(ctx, W, H, sceneSpec, cam, t, p = 0.5) {
  const env = _normalizeEnv(sceneSpec.environment);
  const crimson = Boolean(sceneSpec.crimson_twist);
  if (THEMED_ENVIRONMENTS.has(env)) {
    drawThemedBackground(ctx, W, H, env, sceneSpec, cam, t, p);
    return;
  }
  if (env === "intro_title_card") _drawIntroTitleCard(ctx, W, H, sceneSpec, cam, t, p);
  else if (env === "misty_pine_pass") _drawMistyPinePass(ctx, W, H, cam, t, sceneSpec);
  else if (env === "exterior_porch_rain") _drawExteriorPorchRain(ctx, W, H, cam, t, crimson);
  else if (env === "window_peek_inside") _drawWindowPeekInside(ctx, W, H, cam, t, crimson, sceneSpec);
  else if (env === "door_opening_entry") _drawDoorOpeningEntry(ctx, W, H, cam, t, p, crimson, sceneSpec);
  else if (env === "guard_post_interior") _drawGuardPostInterior(ctx, W, H, cam, t, crimson, sceneSpec);
  else if (env === "guard_post_desk") _drawGuardPostDesk(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_bedroom_door") _drawGuardPostBedroomDoor(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_clock_wall") _drawGuardPostClockWall(ctx, W, H, cam, t, crimson, sceneSpec);
  else if (env === "guard_post_floor_dry") _drawGuardPostFloorDry(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_storm_breach") _drawGuardPostStormBreach(ctx, W, H, cam, t);
  else if (env === "mountain_ravine_storm") _drawMountainRavineStorm(ctx, W, H, cam, t, crimson);
  else if (env === "dawn_memorial_pass") _drawDawnMemorialPass(ctx, W, H, cam, t);
  else if (env === "station_ticket_hall") _drawStationTicketHall(ctx, W, H, cam, t, crimson);
  else if (env === "rainy_station_platform") _drawRainyStationPlatform(ctx, W, H, cam, t, crimson);
  else if (env === "train_carriage_interior") _drawTrainCarriageInterior(ctx, W, H, cam, t, crimson, sceneSpec);
  else if (env === "train_vestibule_door") _drawTrainVestibuleDoor(ctx, W, H, cam, t, p, crimson, sceneSpec);
  else if (env === "train_ghost_carriage") _drawTrainGhostCarriage(ctx, W, H, cam, t, crimson, sceneSpec);
  else if (env === "railway_cliff_storm") _drawRailwayCliffStorm(ctx, W, H, cam, t, crimson);
  else if (env === "dawn_coastal_station") _drawDawnCoastalStation(ctx, W, H, cam, t);
  else if (env === "graveyard_shack") _drawGraveyardShack(ctx, W, H, cam, t);
  else if (env === "interior_beam") _drawInteriorBeam(ctx, W, H, cam, t);
  else if (env === "village_bamboo_road") _drawVillageBambooRoad(ctx, W, H, cam, t);
  else if (env === "foggy_alley") _drawFoggyAlley(ctx, W, H, cam, t);
  else if (env === "boarding_hallway") _drawBoardingHallway(ctx, W, H, cam, t, crimson);
  else _drawNightBedroom(ctx, W, H, cam, t);
}

export function drawSceneDoorOverlay(ctx, W, H, sceneSpec, cam, t, p = 0.5) {
  const env = _normalizeEnv(sceneSpec && sceneSpec.environment);
  if (THEMED_ENVIRONMENTS.has(env)) {
    drawThemedDoorLeafOverlay(ctx, W, H, env, sceneSpec, cam, t, p);
  }
}

export function drawSceneMidForeground(ctx, W, H, sceneSpec, cam, t, p = 0.5) {
  const env = _normalizeEnv(sceneSpec.environment);
  const crimson = Boolean(sceneSpec.crimson_twist);
  if (env === "guard_post_desk") {
    _drawGuardPostDeskForeground(ctx, W, H, cam, t, crimson, sceneSpec);
  }
}

function _drawLightningVfx(ctx, W, H, t, isIndoor, crimson) {
  const cycle = t % 3.2;
  let strength = 0;
  if (cycle >= 0.14 && cycle <= 0.42) {
    strength = Math.sin(((cycle - 0.14) / 0.28) * Math.PI);
  } else if (cycle >= 1.62 && cycle <= 1.78) {
    strength = 0.62 * Math.sin(((cycle - 1.62) / 0.16) * Math.PI);
  }
  if (strength <= 0.02) return;

  // Brief room/sky illumination flash
  ctx.save();
  ctx.fillStyle = crimson
    ? `rgba(255, 165, 180, ${(strength * 0.24).toFixed(2)})`
    : `rgba(195, 228, 255, ${(strength * (isIndoor ? 0.22 : 0.30)).toFixed(2)})`;
  ctx.fillRect(0, 0, W, H);

  if (!isIndoor) {
    // Jagged forked lightning bolt cutting across sky horizon
    const bx = W * (0.28 + 0.36 * ((Math.floor(t / 3.2) * 37) % 10) / 10);
    ctx.strokeStyle = `rgba(225, 245, 255, ${Math.min(1, strength * 1.15).toFixed(2)})`;
    ctx.shadowColor = "#88ccff";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx - 26, H * 0.14);
    ctx.lineTo(bx + 18, H * 0.25);
    ctx.lineTo(bx - 20, H * 0.40);
    ctx.lineTo(bx + 6, H * 0.52);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bx + 18, H * 0.25);
    ctx.lineTo(bx + 62, H * 0.38);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSceneForeground(ctx, W, H, sceneSpec, cam, t, p = 0.5) {
  const env = _normalizeEnv(sceneSpec.environment);
  const weather = sceneSpec.weather || "mist";
  const isIndoor = _isInteriorEnv(env);

  if (sceneSpec.light_beam && env !== "interior_beam") {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W * 0.62 - cam.x * 0.3, 0);
    ctx.lineTo(W * 0.76 - cam.x * 0.3, 0);
    ctx.lineTo(W * 0.92 - cam.x * 0.3, H);
    ctx.lineTo(W * 0.70 - cam.x * 0.3, H);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 226, 178, 0.08)";
    ctx.fill();
    ctx.restore();
  }

  if (
    env === "misty_pine_pass" ||
    env === "mountain_ravine_storm" ||
    env === "dawn_memorial_pass" ||
    env === "graveyard_shack" ||
    env === "village_bamboo_road" ||
    env === "foggy_alley"
  ) {
    ctx.fillStyle = "rgba(10, 14, 12, 0.92)";
    const fx = W * 0.96 - cam.x * 1.15;
    for (const ang of [-1.2, -0.8, -0.45, -0.15]) {
      ctx.save();
      ctx.translate(fx, H * 0.96);
      ctx.rotate(ang + Math.sin(t * 1.8) * 0.04);
      ctx.beginPath(); ctx.ellipse(-65, -24, 95, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  if (weather === "fireflies" && !isIndoor) {
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 251 + t * 18) % (W + 40)) - 20;
      const fy = H * 0.38 + Math.sin(t * 1.3 + i * 2.1) * H * 0.22;
      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.1 + i));
      ctx.fillStyle = `rgba(215, 255, 160, ${glow.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (weather === "rain" && !isIndoor) {
    // Two-depth pouring rain streaks + ground splash ripples
    ctx.strokeStyle = "rgba(175, 208, 236, 0.22)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 65; i++) {
      const rx = ((i * 173 + t * 210) % (W + 80)) - 40;
      const ry = ((i * 211 + t * 940) % (H + 80)) - 40;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 34); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(195, 224, 248, 0.32)";
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 35; i++) {
      const rx = ((i * 239 + t * 290) % (W + 100)) - 50;
      const ry = ((i * 293 + t * 1240) % (H + 100)) - 50;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 18, ry + 48); ctx.stroke();
    }
    // Ground raindrop splash ripples
    for (let i = 0; i < 10; i++) {
      const cyc = (t * 2.1 + i * 0.37) % 1.0;
      const sx = ((i * 197 + 120) % (W * 0.85)) + W * 0.06;
      const sy = H * (0.76 + ((i * 29) % 19) * 0.01);
      ctx.strokeStyle = `rgba(195, 226, 250, ${((1 - cyc) * 0.42).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(sx, sy, 6 + cyc * 16, 2 + cyc * 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 18; i++) {
      const dx = ((i * 199 + t * 14) % W);
      const dy = ((i * 143 + Math.sin(t + i) * 16) % H);
      ctx.fillStyle = "rgba(220, 228, 235, 0.14)";
      ctx.beginPath(); ctx.arc(dx, dy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (sceneSpec.lightning) {
    _drawLightningVfx(ctx, W, H, t, isIndoor && env !== "guard_post_storm_breach", Boolean(sceneSpec.crimson_twist));
  }

  if (sceneSpec.crimson_twist) {
    const pulse = 0.10 + 0.10 * (0.5 + 0.5 * Math.sin(t * 6.0));
    ctx.fillStyle = `rgba(180, 12, 18, ${pulse.toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);
  }

  const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, "rgba(4, 6, 10, 0.50)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  const subGrad = ctx.createLinearGradient(0, H * 0.78, 0, H);
  subGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
  subGrad.addColorStop(1, "rgba(0, 0, 0, 0.54)");
  ctx.fillStyle = subGrad;
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
}
