/**
 * 10 Bespoke Theme-Isolated 2D Horror Studio Environments (70 bespoke + 10 intro skylines).
 * Strictly isolated palettes, floor grounding (0.72H wall / 0.855H footY), animated doors,
 * clipped window exteriors (behind_window support), clue_revealed plaques, and dawn skies.
 */

export const THEMED_GROUPS = {
  weigh_station: [
    "weigh_highway_night",
    "weigh_scale_pad",
    "weigh_booth_window",
    "weigh_booth_entry",
    "weigh_control_console",
    "weigh_truck_cargo",
    "weigh_dawn_highway",
  ],
  laundromat_24h: [
    "laundry_rainy_street",
    "laundry_glass_front",
    "laundry_door_entry",
    "laundry_washer_row",
    "laundry_folding_counter",
    "laundry_back_boiler",
    "laundry_dawn_street",
  ],
  basement_b4: [
    "b4_ramp_entrance",
    "b4_guard_booth_window",
    "b4_barrier_gate",
    "b4_pillar_corridor",
    "b4_elevator_lobby",
    "b4_phantom_level_b5",
    "b4_dawn_courtyard",
  ],
  cold_flower_vault: [
    "flower_market_rain",
    "coldroom_viewport",
    "coldroom_heavy_door",
    "coldroom_aisle_shelves",
    "coldroom_packing_desk",
    "coldroom_deep_freezer",
    "flower_market_dawn",
  ],
  night_swimming_pool: [
    "pool_rainy_entrance",
    "pool_office_window",
    "pool_locker_door",
    "pool_lane_six",
    "pool_pump_console",
    "pool_deep_drain",
    "pool_dawn_deck",
  ],
  midnight_cinema: [
    "cinema_rainy_marquee",
    "cinema_projection_glass",
    "cinema_auditorium_door",
    "cinema_red_seats",
    "cinema_projector_room",
    "cinema_cursed_screen",
    "cinema_dawn_lobby",
  ],
  mannequin_workshop: [
    "workshop_alley_rain",
    "workshop_glass_partition",
    "workshop_roller_door",
    "workshop_mannequin_floor",
    "workshop_sculpt_table",
    "workshop_storage_attic",
    "workshop_dawn_yard",
  ],
  black_rock_lighthouse: [
    "lighthouse_cliff_sea",
    "lighthouse_porthole_view",
    "lighthouse_iron_hatch",
    "lighthouse_lantern_room",
    "lighthouse_spiral_desk",
    "lighthouse_sea_cave",
    "lighthouse_dawn_ocean",
  ],
  midnight_barbershop: [
    "barber_foggy_alley",
    "barber_shop_window",
    "barber_glass_door",
    "barber_mirror_chairs",
    "barber_counter_drawer",
    "barber_dark_backroom",
    "barber_dawn_alley",
  ],
  foggy_river_ferry: [
    "ferry_muddy_pier",
    "ferry_wheelhouse_window",
    "ferry_cabin_door",
    "ferry_open_deck",
    "ferry_engine_desk",
    "ferry_lower_hull",
    "ferry_dawn_riverbank",
  ],
};

export const THEMED_ENVIRONMENTS = new Set(Object.values(THEMED_GROUPS).flat());

export const THEMED_INTERIOR_ENVS = new Set([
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

export const THEMED_WINDOW_ENVS = new Set([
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

export const THEMED_DOOR_ENVS = new Set([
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

export function getThemedLayoutSpec(env, W, H, cam = { x: 0, y: 0 }) {
  const px = cam ? cam.x : 0;
  const windowRect = THEMED_WINDOW_ENVS.has(env)
    ? { x: W * 0.08 - px * 0.34, y: H * 0.16, w: W * 0.34, h: H * 0.38 }
    : null;
  const doorRect = THEMED_DOOR_ENVS.has(env)
    ? {
        x: W * 0.60 - px * 0.4,
        y: H * 0.14,
        w: W * 0.26,
        h: H * 0.58,
        slideMode: env === "workshop_roller_door" || env === "b4_barrier_gate",
      }
    : null;
  return { env, footY: H * 0.855, behindDesk: false, windowRect, doorRect, isTitleCard: false };
}

export function getThemedRimColor(env, crimson) {
  if (crimson) return "rgba(255, 78, 78, 0.58)";
  if (env.startsWith("coldroom_")) return "rgba(155, 224, 245, 0.48)";
  if (env.startsWith("laundry_")) return "rgba(135, 232, 220, 0.46)";
  if (env.startsWith("cinema_")) return "rgba(255, 165, 130, 0.48)";
  if (env.startsWith("lighthouse_") || env.startsWith("ferry_")) return "rgba(165, 215, 245, 0.45)";
  if (env.endsWith("_dawn") || env.includes("_dawn_")) return "rgba(255, 218, 175, 0.46)";
  if (THEMED_INTERIOR_ENVS.has(env)) return "rgba(255, 214, 145, 0.46)";
  return "rgba(160, 206, 244, 0.44)";
}

function _drawSign(ctx, x, y, w, h, text, bg = "#8a2222", fg = "#f4ede0", fs = 16, border = "#0c1015") {
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 3.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = fg;
  ctx.font = `bold ${fs}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w * 0.5, y + h * 0.5 + 1);
  ctx.textBaseline = "alphabetic";
}

function _drawClueCard(ctx, cx, cy, l1, l2, borderCol = "#e06c48") {
  ctx.fillStyle = "#181414";
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2.8;
  ctx.fillRect(cx - 105, cy - 42, 210, 84);
  ctx.strokeRect(cx - 105, cy - 42, 210, 84);
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2c278";
  ctx.fillText(l1, cx, cy - 10);
  ctx.fillStyle = "#ff7868";
  ctx.fillText(l2, cx, cy + 20);
}

function _drawInteriorShell(ctx, W, H, wallCol, dadoCol, floorTop, floorBot, gridCol, px, tileGrid = true, windowRect = null, t = 0) {
  const wb = H * 0.72;
  if (windowRect) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(windowRect.x, windowRect.y, windowRect.w, windowRect.h);
    ctx.clip();
    ctx.fillStyle = "rgba(16, 30, 44, 0.22)";
    ctx.fillRect(windowRect.x, windowRect.y, windowRect.w, windowRect.h);
    ctx.fillStyle = "rgba(210, 238, 255, 0.09)";
    ctx.beginPath();
    ctx.moveTo(windowRect.x + windowRect.w * 0.12, windowRect.y);
    ctx.lineTo(windowRect.x + windowRect.w * 0.28, windowRect.y);
    ctx.lineTo(windowRect.x + windowRect.w * 0.06, windowRect.y + windowRect.h);
    ctx.lineTo(windowRect.x - windowRect.w * 0.08, windowRect.y + windowRect.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(195, 224, 248, 0.34)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 12; i++) {
      const rx = windowRect.x + ((i * 59 + t * 25) % windowRect.w);
      const ry = windowRect.y + ((i * 77 + t * 260) % Math.max(20, windowRect.h - 20));
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(-160, -40, W + 320, wb + 40);
    ctx.rect(windowRect.x, windowRect.y, windowRect.w, windowRect.h);
    ctx.clip("evenodd");
  }
  ctx.fillStyle = wallCol;
  ctx.fillRect(-160, -40, W + 320, wb + 40);
  ctx.fillStyle = dadoCol;
  ctx.fillRect(-160, H * 0.55, W + 320, H * 0.175);
  ctx.fillStyle = "rgba(8, 10, 14, 0.72)";
  ctx.fillRect(-160, H * 0.55, W + 320, 8);
  ctx.fillRect(-160, wb - 8, W + 320, 10);
  if (windowRect) {
    ctx.restore();
    ctx.strokeStyle = "#0d1217";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(windowRect.x + windowRect.w * 0.5, windowRect.y);
    ctx.lineTo(windowRect.x + windowRect.w * 0.5, windowRect.y + windowRect.h);
    ctx.moveTo(windowRect.x, windowRect.y + windowRect.h * 0.5);
    ctx.lineTo(windowRect.x + windowRect.w, windowRect.y + windowRect.h * 0.5);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.strokeRect(windowRect.x, windowRect.y, windowRect.w, windowRect.h);
    ctx.fillStyle = "#182028";
    ctx.strokeStyle = "#090d11";
    ctx.lineWidth = 3;
    ctx.fillRect(windowRect.x - 10, windowRect.y + windowRect.h - 4, windowRect.w + 20, 14);
    ctx.strokeRect(windowRect.x - 10, windowRect.y + windowRect.h - 4, windowRect.w + 20, 14);
  }

  const fg = ctx.createLinearGradient(0, wb, 0, H);
  fg.addColorStop(0, floorTop);
  fg.addColorStop(1, floorBot);
  ctx.fillStyle = fg;
  ctx.fillRect(-160, wb, W + 320, H - wb + 60);

  if (tileGrid) {
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 2.2;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * W * 0.09 - px * 0.35, wb);
      ctx.lineTo(W * 0.5 + i * W * 0.21 - px * 0.65, H + 40);
      ctx.stroke();
    }
    for (const fy of [0.80, 0.90]) {
      ctx.beginPath();
      ctx.moveTo(-160, H * fy);
      ctx.lineTo(W + 160, H * fy);
      ctx.stroke();
    }
  }
}

function _drawSkyHorizon(ctx, W, H, skyTop, skyBot, horizonCol, groundTop, groundBot, horPct = 0.58) {
  const horY = H * horPct;
  const sky = ctx.createLinearGradient(0, 0, 0, horY + 40);
  sky.addColorStop(0, skyTop);
  sky.addColorStop(1, skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(-160, -40, W + 320, horY + 80);

  ctx.fillStyle = horizonCol;
  ctx.fillRect(-160, horY - 14, W + 320, 20);

  const grd = ctx.createLinearGradient(0, horY, 0, H);
  grd.addColorStop(0, groundTop);
  grd.addColorStop(1, groundBot);
  ctx.fillStyle = grd;
  ctx.fillRect(-160, horY, W + 320, H - horY + 60);
  return horY;
}

function _drawHangingTubeOrBulb(ctx, x, y, w, col, glowRgba) {
  if (w > 24) {
    ctx.fillStyle = col;
    ctx.fillRect(x - w * 0.5, y, w, 10);
  } else {
    ctx.strokeStyle = "#11151b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y + 6, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(x, y + 8, 8, x, y + 50, 320);
  g.addColorStop(0, glowRgba);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y + 50, 320, 0, Math.PI * 2);
  ctx.fill();
}

function _smoothstep(x) {
  const t = _clamp01(x);
  return t * t * (3 - 2 * t);
}

function _drawAnimatedDoorwayBack(ctx, dx, dy, dw, dh, p, doorOpen, innerBg, spillCol) {
  const openAmt = doorOpen === "open" ? 1 : doorOpen === "opening" ? _smoothstep(_clamp01(p / 0.42)) : 0;
  ctx.fillStyle = innerBg;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.moveTo(dx, dy); ctx.lineTo(dx + dw * 0.22, dy + dh * 0.16);
  ctx.lineTo(dx + dw * 0.22, dy + dh * 0.84); ctx.lineTo(dx, dy + dh); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(dx + dw, dy); ctx.lineTo(dx + dw * 0.78, dy + dh * 0.16);
  ctx.lineTo(dx + dw * 0.78, dy + dh * 0.84); ctx.lineTo(dx + dw, dy + dh); ctx.closePath(); ctx.fill();

  if (openAmt > 0.05) {
    ctx.fillStyle = spillCol;
    ctx.beginPath();
    ctx.moveTo(dx, dy + dh);
    ctx.lineTo(dx + dw * Math.max(0.25, openAmt), dy + dh);
    ctx.lineTo(dx + dw + 140, dy + dh + 320);
    ctx.lineTo(dx - 240 * openAmt, dy + dh + 320);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawThemedDoorLeafOverlay(ctx, W, H, env, sceneSpec, cam, t, p = 0.5) {
  if (!THEMED_DOOR_ENVS.has(env)) return;
  const px = cam ? cam.x : 0;
  const dx = W * 0.60 - px * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;
  const slideMode = env === "workshop_roller_door" || env === "b4_barrier_gate";
  const doorOpen = (sceneSpec && sceneSpec.door_open) || "closed";
  const openAmt = doorOpen === "open" ? 1 : doorOpen === "opening" ? _smoothstep(_clamp01(p / 0.42)) : 0;
  const sfx = (sceneSpec && sceneSpec.sfx) || "";
  const knockShake = Boolean(sfx && (sfx.startsWith("knock") || sfx === "stinger" || sfx === "creak"));
  const rattle = doorOpen === "closed" && knockShake && ((t * 1.4) % 1.0) < 0.28 ? Math.sin(t * 48) * 3.5 : 0;
  const knockPulse = doorOpen === "closed" && knockShake ? Math.pow(Math.max(0, Math.sin(t * 6.5)), 2) : 0;

  let frameCol = "#2c353f";
  if (env === "b4_barrier_gate") frameCol = "#323a42";
  else if (env === "coldroom_heavy_door") frameCol = "#6e7d8a";
  else if (env === "pool_locker_door") frameCol = "#2a3c48";
  else if (env === "cinema_auditorium_door") frameCol = "#421a20";
  else if (env === "workshop_roller_door") frameCol = "#353a42";
  else if (env === "lighthouse_iron_hatch") frameCol = "#4c5864";
  else if (env === "ferry_cabin_door") frameCol = "#364450";

  ctx.fillStyle = frameCol;
  ctx.strokeStyle = "#0b0e12";
  ctx.lineWidth = 4;
  if (slideMode) {
    const sh = Math.max(24, dh * (1 - openAmt * 0.74));
    ctx.fillRect(dx + rattle, dy, dw, sh);
    ctx.strokeRect(dx + rattle, dy, dw, sh);
    ctx.lineWidth = 2.5;
    for (const r of [0.25, 0.5, 0.75]) {
      ctx.beginPath(); ctx.moveTo(dx + rattle + 6, dy + sh * r); ctx.lineTo(dx + dw + rattle - 6, dy + sh * r); ctx.stroke();
    }
  } else {
    const slideX = dx + rattle + dw * 0.84 * openAmt;
    const lw = Math.max(24, dw * (1 - openAmt * 0.84));
    ctx.fillRect(slideX, dy, lw, dh);
    ctx.strokeRect(slideX, dy, lw, dh);
    if (lw > 46) {
      ctx.fillStyle = "rgba(16, 26, 36, 0.82)";
      ctx.fillRect(slideX + 12, dy + 34, lw - 24, dh * 0.32);
      ctx.fillStyle = "#c89e48";
      ctx.beginPath(); ctx.arc(slideX + 16, dy + dh * 0.54, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (knockPulse > 0.05) {
    ctx.save();
    const kx = dx + dw * 0.48 + rattle;
    const ky = dy + dh * 0.46;
    ctx.globalAlpha = knockPulse;
    ctx.strokeStyle = "#ffbe68";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(kx, ky, 16 + (1 - knockPulse) * 26, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ff7a52";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(kx, ky, 30 + (1 - knockPulse) * 34, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = "#090c10";
  ctx.lineWidth = 8;
  ctx.strokeRect(dx, dy, dw, dh);
}

function _clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

export function drawThemedTitleSkyline(ctx, W, H, titleTheme, cam, t) {
  const horY = H * 0.70;
  ctx.fillStyle = "#0c131c";
  ctx.fillRect(-40, horY, W + 80, H - horY + 40);

  if (titleTheme === "weigh_station") {
    // Highway weighbridge awning + silhouetted semi-truck on scale pad
    ctx.fillStyle = "#161f29";
    ctx.fillRect(W * 0.16, horY - 120, W * 0.68, 22);
    ctx.fillRect(W * 0.20, horY - 98, 20, 98);
    ctx.fillRect(W * 0.78, horY - 98, 20, 98);
    ctx.fillStyle = "#121a22";
    ctx.fillRect(W * 0.28, horY - 78, W * 0.32, 74);
    ctx.fillRect(W * 0.60, horY - 62, W * 0.10, 58);
    ctx.fillStyle = "#e84a3c";
    ctx.fillRect(W * 0.42, horY - 115, 110, 12);
    ctx.fillStyle = "#f2be5c";
    ctx.fillRect(W * 0.68, horY - 46, 18, 12);
  } else if (titleTheme === "laundromat_24h") {
    // 24h laundromat storefront with glowing row of porthole washers
    ctx.fillStyle = "#131c24";
    ctx.fillRect(W * 0.18, horY - 150, W * 0.64, 150);
    ctx.fillStyle = "#1e2e38";
    ctx.fillRect(W * 0.22, horY - 118, W * 0.56, 98);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i === 4 ? "#e05a5a" : "#7ad8d0";
      ctx.beginPath();
      ctx.arc(W * (0.28 + i * 0.088), horY - 62, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (titleTheme === "basement_b4") {
    // Underground concrete parking entrance & glowing elevator shaft levels
    ctx.fillStyle = "#12171e";
    ctx.fillRect(W * 0.12, horY - 165, W * 0.76, 165);
    ctx.fillStyle = "#080b0f";
    ctx.beginPath();
    ctx.moveTo(W * 0.28, horY); ctx.lineTo(W * 0.36, horY - 90);
    ctx.lineTo(W * 0.64, horY - 90); ctx.lineTo(W * 0.72, horY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e05248";
    ctx.fillRect(W * 0.46, horY - 135, 92, 22);
  } else if (titleTheme === "cold_flower_vault") {
    // Market tin awnings & glowing frosty cold-storage vault block
    ctx.fillStyle = "#121d24";
    ctx.fillRect(W * 0.16, horY - 140, W * 0.68, 140);
    ctx.fillStyle = "#88d4ec";
    ctx.fillRect(W * 0.42, horY - 102, W * 0.16, 48);
    ctx.fillStyle = "#e4d8c0";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(W * (0.24 + i * 0.12), horY - 22, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (titleTheme === "night_swimming_pool") {
    // Arched indoor swimming pool hall + glowing turquoise lane water + red Lane 6 marker
    ctx.fillStyle = "#0e1d26";
    ctx.fillRect(W * 0.14, horY - 150, W * 0.72, 150);
    ctx.fillStyle = "#145b70";
    ctx.fillRect(W * 0.22, horY - 36, W * 0.56, 36);
    ctx.fillStyle = "#62d6ea";
    ctx.fillRect(W * 0.22, horY - 38, W * 0.56, 6);
    ctx.fillStyle = "#d93a32";
    ctx.fillRect(W * 0.48, horY - 126, 38, 18);
  } else if (titleTheme === "midnight_cinema") {
    // Art-deco old cinema facade & glowing marquee bulbs
    ctx.fillStyle = "#1a141c";
    ctx.fillRect(W * 0.24, horY - 175, W * 0.52, 175);
    ctx.fillStyle = "#e2b254";
    ctx.fillRect(W * 0.28, horY - 125, W * 0.44, 34);
    ctx.fillStyle = "#8c2424";
    ctx.fillRect(W * 0.42, horY - 72, W * 0.16, 72);
  } else if (titleTheme === "mannequin_workshop") {
    // Sawtooth factory roof & window frames showing slender mannequin silhouettes
    ctx.fillStyle = "#161a20";
    ctx.beginPath();
    ctx.moveTo(W * 0.14, horY); ctx.lineTo(W * 0.14, horY - 130);
    ctx.lineTo(W * 0.38, horY - 95); ctx.lineTo(W * 0.38, horY - 130);
    ctx.lineTo(W * 0.62, horY - 95); ctx.lineTo(W * 0.62, horY - 130);
    ctx.lineTo(W * 0.86, horY - 95); ctx.lineTo(W * 0.86, horY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#dca84e";
    ctx.fillRect(W * 0.30, horY - 82, 86, 52);
    ctx.fillRect(W * 0.58, horY - 82, 86, 52);
  } else if (titleTheme === "black_rock_lighthouse") {
    // Jagged sea stack island + tall striped lighthouse + rotating searchlight cone
    ctx.fillStyle = "#0e1722";
    ctx.beginPath();
    ctx.moveTo(0, horY + 12); ctx.lineTo(W * 0.28, horY - 38); ctx.lineTo(W * 0.66, horY - 46);
    ctx.lineTo(W * 0.88, horY + 12); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1a242e";
    ctx.beginPath();
    ctx.moveTo(W * 0.46, horY - 40); ctx.lineTo(W * 0.48, horY - 175);
    ctx.lineTo(W * 0.52, horY - 175); ctx.lineTo(W * 0.54, horY - 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255, 224, 148, 0.22)";
    ctx.beginPath();
    ctx.moveTo(W * 0.50, horY - 170); ctx.lineTo(W, horY - 220); ctx.lineTo(W, horY - 85); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe49e";
    ctx.beginPath(); ctx.arc(W * 0.50, horY - 170, 9, 0, Math.PI * 2); ctx.fill();
  } else if (titleTheme === "midnight_barbershop") {
    // Narrow old shophouse alley + glowing warm shop window + red-white-blue barber pole
    ctx.fillStyle = "#161b22";
    ctx.fillRect(W * 0.26, horY - 165, W * 0.48, 165);
    ctx.fillStyle = "#dca64c";
    ctx.fillRect(W * 0.34, horY - 98, W * 0.24, 72);
    ctx.fillStyle = "#e04848";
    ctx.fillRect(W * 0.30, horY - 102, 14, 52);
    ctx.fillStyle = "#f0ede4";
    ctx.fillRect(W * 0.30, horY - 85, 14, 16);
  } else {
    // foggy_river_ferry: Flat steel ferry hull on dark misty river + wooden pier pilings
    ctx.fillStyle = "#08121c";
    ctx.fillRect(-40, horY - 12, W + 80, H - horY + 40);
    ctx.fillStyle = "#16212a";
    ctx.fillRect(W * 0.18, horY - 48, W * 0.56, 40);
    ctx.fillRect(W * 0.38, horY - 105, W * 0.18, 57);
    ctx.fillStyle = "#ecc064";
    ctx.fillRect(W * 0.41, horY - 92, 48, 22);
  }
}

export function drawThemedExteriorBehindWindow(ctx, W, H, env, rect, cam, t, crimson) {
  const { x, y, w, h } = rect;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, crimson ? "#2e0c12" : "#08111c");
  sky.addColorStop(1, crimson ? "#4a121a" : "#152534");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  if (env === "weigh_booth_window") {
    ctx.fillStyle = "#141a22";
    ctx.fillRect(x, y + h * 0.68, w, h * 0.32);
    ctx.fillStyle = "#e04a3e";
    ctx.fillRect(x + w * 0.14, y + h * 0.18, 42, 16);
    ctx.fillStyle = "rgba(255, 220, 140, 0.24)";
    ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.52, 48, 0, Math.PI * 2); ctx.fill();
  } else if (env === "pool_office_window") {
    ctx.fillStyle = "#0e3948";
    ctx.fillRect(x, y + h * 0.62, w, h * 0.38);
    ctx.fillStyle = "#5ad4ec";
    ctx.fillRect(x, y + h * 0.60, w, 5);
    ctx.fillStyle = "#e04a3e";
    ctx.fillRect(x + w * 0.72, y + h * 0.22, 36, 18);
  } else if (env === "laundry_glass_front" || env === "barber_shop_window") {
    ctx.fillStyle = "#181e26";
    ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    ctx.fillStyle = env === "barber_shop_window" ? "#d94646" : "#6ed4d4";
    ctx.fillRect(x + w * 0.12, y + h * 0.24, 18, h * 0.44);
  } else if (env === "b4_guard_booth_window" || env === "workshop_glass_partition" || env === "cinema_projection_glass") {
    ctx.fillStyle = "#0e1319";
    ctx.fillRect(x, y + h * 0.66, w, h * 0.34);
    ctx.fillStyle = "#1b242d";
    ctx.fillRect(x + w * 0.22, y + h * 0.15, 36, h * 0.52);
    ctx.fillRect(x + w * 0.68, y + h * 0.15, 36, h * 0.52);
  } else if (env === "coldroom_viewport") {
    ctx.fillStyle = "#182834";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(195, 232, 248, 0.16)";
    ctx.fillRect(x, y + h * 0.55, w, h * 0.45);
  } else {
    // lighthouse_porthole_view / ferry_wheelhouse_window: dark stormy water horizon
    ctx.fillStyle = "#0b1a28";
    ctx.fillRect(x, y + h * 0.56, w, h * 0.44);
    ctx.strokeStyle = "rgba(160, 210, 240, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.58); ctx.lineTo(x + w, y + h * 0.58); ctx.stroke();
  }

  ctx.strokeStyle = "rgba(182, 214, 240, 0.30)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 14; i++) {
    const sx = x + ((i * 61 + t * 55) % (w + 20)) - 10;
    const sy = y + ((i * 83 + t * 300) % (h + 20)) - 10;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 8, sy + 20); ctx.stroke();
  }
  ctx.restore();
}

export function drawThemedBackground(ctx, W, H, env, sceneSpec, cam, t, p = 0.5) {
  const px = cam ? cam.x : 0;
  const crimson = Boolean(sceneSpec && sceneSpec.crimson_twist);
  const clue = Boolean(sceneSpec && sceneSpec.clue_revealed);
  const doorOpen = (sceneSpec && sceneSpec.door_open) || "closed";
  const winRect = THEMED_WINDOW_ENVS.has(env) ? getThemedLayoutSpec(env, W, H, cam).windowRect : null;
  const doorX = W * 0.60 - px * 0.4;

  // 1. WEIGH STATION
  if (env === "weigh_highway_night" || env === "weigh_scale_pad" || env === "weigh_dawn_highway") {
    const isDawn = env === "weigh_dawn_highway";
    const horY = _drawSkyHorizon(
      ctx, W, H,
      isDawn ? "#1c3048" : "#08101a",
      isDawn ? "#d89764" : "#1c2b3a",
      "#111922",
      "#1b2128",
      "#10141a",
      0.58
    );
    // Highway asphalt corridor
    ctx.fillStyle = "#222932";
    ctx.beginPath();
    ctx.moveTo(W * 0.44 - px * 0.4, horY); ctx.lineTo(W * 0.56 - px * 0.4, horY);
    ctx.lineTo(W * 0.86 - px * 0.75, H); ctx.lineTo(W * 0.14 - px * 0.75, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(232, 198, 78, 0.5)"; ctx.lineWidth = 4; ctx.setLineDash([24, 22]);
    ctx.beginPath(); ctx.moveTo(W * 0.5 - px * 0.4, horY + 12); ctx.lineTo(W * 0.5 - px * 0.75, H); ctx.stroke();
    ctx.setLineDash([]);
    // Concrete weigh booth on left + overhead steel gantry on pad
    ctx.fillStyle = "#1c242d"; ctx.strokeStyle = "#0a0e13"; ctx.lineWidth = 4;
    ctx.fillRect(W * 0.06 - px * 0.45, H * 0.34, W * 0.24, H * 0.38);
    ctx.strokeRect(W * 0.06 - px * 0.45, H * 0.34, W * 0.24, H * 0.38);
    ctx.fillStyle = isDawn ? "#2d3b46" : "#dca84e";
    ctx.fillRect(W * 0.09 - px * 0.45, H * 0.40, W * 0.14, H * 0.14);
    _drawSign(ctx, W * 0.08 - px * 0.45, H * 0.26, 220, 38, "TRẠM CÂN KM 18", "#9c2824");
    if (env === "weigh_scale_pad") {
      // Steel weighbridge floor plate & glowing digital weight board
      ctx.fillStyle = "#2b343e"; ctx.fillRect(W * 0.32 - px * 0.55, H * 0.68, W * 0.46, H * 0.14);
      ctx.strokeStyle = "#d9a93b"; ctx.lineWidth = 5; ctx.strokeRect(W * 0.32 - px * 0.55, H * 0.68, W * 0.46, H * 0.14);
      _drawSign(ctx, W * 0.62 - px * 0.4, H * 0.22, 240, 56, clue ? "18.400 KG · RỖNG" : "00.000 KG", "#11161b", "#ff4a3d", 20, "#38424d");
    }
    return;
  }
  if (env.startsWith("weigh_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260c10" : "#1d252e", "#141a22", "#1c222a", "#12161c", "rgba(10,14,18,0.45)", px, true, winRect, t);
    if (env === "weigh_booth_window") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.24, 210, 44, "LỊCH TRỰC CÂN ĐÊM", "#212b36", "#f2c278", 16);
    } else if (env === "weigh_booth_entry") {
      _drawSign(ctx, W * 0.12 - px * 0.35, H * 0.22, 220, 44, "CỬA RA SÀN CÂN", "#8a2822");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#091119", "rgba(165, 210, 245, 0.24)");
    } else if (env === "weigh_control_console") {
      ctx.fillStyle = "#262f38"; ctx.fillRect(W * 0.16 - px * 0.38, H * 0.44, W * 0.44, H * 0.28);
      _drawSign(ctx, W * 0.20 - px * 0.38, H * 0.22, 230, 52, "18.400 KG", "#10161a", "#ff5242", 22);
      if (clue) _drawClueCard(ctx, W * 0.72 - px * 0.4, H * 0.32, "XE 51C-804.19 · RỖNG", "CẢM BIẾN: 18.400 KG");
    } else {
      // weigh_truck_cargo: steel ribbed container walls
      for (let x = 0; x < W; x += 95) {
        ctx.fillStyle = "#161d24"; ctx.fillRect(x - (px * 0.35) % 95, 0, 18, H * 0.72);
      }
      _drawHangingTubeOrBulb(ctx, W * 0.5 - px * 0.2, H * 0.05, 140, crimson ? "#ff6b6b" : "#9bd4e8", "rgba(155, 215, 240, 0.24)");
    }
    return;
  }

  // 2. LAUNDROMAT 24H
  if (env === "laundry_rainy_street" || env === "laundry_dawn_street") {
    const isDawn = env === "laundry_dawn_street";
    _drawSkyHorizon(ctx, W, H, isDawn ? "#1e324a" : "#08101c", isDawn ? "#df9e6b" : "#182838", "#101922", "#1e242c", "#12161c", 0.62);
    ctx.fillStyle = "#1a242c"; ctx.fillRect(W * 0.14 - px * 0.4, H * 0.16, W * 0.68, H * 0.56);
    ctx.fillStyle = isDawn ? "#30424e" : "#56b5b0"; ctx.fillRect(W * 0.20 - px * 0.4, H * 0.28, W * 0.56, H * 0.32);
    _drawSign(ctx, W * 0.34 - px * 0.4, H * 0.17, 290, 44, "GIẶT SẤY 24H · TỰ ĐỘNG", "#142a32", "#88f2e8", 18, "#0b151a");
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 3 ? "#88222a" : "#18262e";
      ctx.beginPath(); ctx.arc(W * (0.29 + i * 0.12) - px * 0.4, H * 0.48, 34, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (env.startsWith("laundry_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b10" : "#222e36", "#162028", "#232d35", "#141c22", "rgba(12, 20, 26, 0.48)", px, true, winRect, t);
    _drawHangingTubeOrBulb(ctx, W * 0.5 - px * 0.2, H * 0.05, 190, crimson ? "#ff7272" : "#b8f4ee", "rgba(165, 240, 232, 0.28)");
    if (env === "laundry_glass_front") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 42, "MỞ CỬA XUYÊN ĐÊM", "#143038", "#8bf2e6", 16);
    } else if (env === "laundry_door_entry") {
      _drawSign(ctx, W * 0.12 - px * 0.35, H * 0.24, 210, 44, "LỐI VÀO · ĐẨY", "#18464c", "#e8fbf8", 16);
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#0e1a22", "rgba(120, 235, 225, 0.24)");
    } else if (env === "laundry_washer_row") {
      for (let i = 0; i < 4; i++) {
        const wx = W * (0.14 + i * 0.21) - px * 0.38;
        ctx.fillStyle = "#2b3740"; ctx.strokeStyle = "#0d1318"; ctx.lineWidth = 4;
        ctx.fillRect(wx, H * 0.28, W * 0.15, H * 0.44); ctx.strokeRect(wx, H * 0.28, W * 0.15, H * 0.44);
        ctx.fillStyle = i === 3 ? "#8a1e24" : "#152a33";
        ctx.beginPath(); ctx.arc(wx + W * 0.075, H * 0.50, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (i === 3) _drawSign(ctx, wx + 22, H * 0.20, 110, 32, "MÁY SỐ 09", "#942228");
      }
    } else if (env === "laundry_folding_counter") {
      ctx.fillStyle = "#2b353e"; ctx.fillRect(W * 0.18 - px * 0.38, H * 0.50, W * 0.56, H * 0.22);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.28, "HÓA ĐƠN #09 · 00:14", "CHỦ ĐỒ: KHÔNG TÊN");
    } else {
      // laundry_back_boiler
      ctx.fillStyle = "#262c32"; ctx.fillRect(W * 0.26 - px * 0.38, H * 0.16, W * 0.22, H * 0.56);
      ctx.fillStyle = "#343b42"; ctx.fillRect(W * 0.54 - px * 0.38, H * 0.24, W * 0.16, H * 0.48);
    }
    return;
  }

  // 3. BASEMENT B4
  if (env === "b4_dawn_courtyard") {
    _drawSkyHorizon(ctx, W, H, "#1a2f46", "#d89a66", "#1d2730", "#262c33", "#15191e", 0.56);
    ctx.fillStyle = "#242b34"; ctx.fillRect(W * 0.58 - px * 0.4, H * 0.24, W * 0.36, H * 0.42);
    _drawSign(ctx, W * 0.65 - px * 0.4, H * 0.32, 190, 38, "LỐI RA HẦM B4", "#2e3c48", "#e8eef2", 16);
    return;
  }
  if (env.startsWith("b4_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260a0e" : "#1c2228", "#161a1e", "#1c2127", "#11151a", "rgba(10,12,16,0.5)", px, true, winRect, t);
    if (env === "b4_ramp_entrance") {
      // Sloping concrete ramp with yellow-black hazard curbs
      ctx.fillStyle = "#141920";
      ctx.beginPath(); ctx.moveTo(W * 0.28, H * 0.72); ctx.lineTo(W * 0.44, H * 0.24);
      ctx.lineTo(W * 0.68, H * 0.24); ctx.lineTo(W * 0.84, H * 0.72); ctx.closePath(); ctx.fill();
      _drawSign(ctx, W * 0.44 - px * 0.35, H * 0.14, 180, 42, "TẦNG HẦM B4", "#c99628", "#141210", 18);
    } else if (env === "b4_guard_booth_window") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 44, "CHỐT BẢO VỆ B4", "#2a323b", "#f0c862", 16);
    } else if (env === "b4_barrier_gate") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "CỔNG HẦM CỤT", "#8a2424");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#070a0e", "rgba(190, 215, 240, 0.22)");
    } else if (env === "b4_pillar_corridor") {
      for (const xr of [0.20, 0.50, 0.80]) {
        const cxp = W * xr - px * 0.38;
        ctx.fillStyle = "#2b323b"; ctx.fillRect(cxp, H * 0.05, 86, H * 0.67);
        ctx.fillStyle = "#c99628"; ctx.fillRect(cxp, H * 0.48, 86, 26);
        _drawSign(ctx, cxp + 8, H * 0.32, 70, 28, "B4-07", "#14181e", "#f0e8d0", 14);
      }
    } else if (env === "b4_elevator_lobby") {
      ctx.fillStyle = "#283038"; ctx.strokeStyle = "#0d1015"; ctx.lineWidth = 6;
      ctx.fillRect(W * 0.56 - px * 0.38, H * 0.18, W * 0.24, H * 0.54);
      ctx.strokeRect(W * 0.56 - px * 0.38, H * 0.18, W * 0.24, H * 0.54);
      _drawSign(ctx, W * 0.63 - px * 0.38, H * 0.09, 100, 40, "TẦNG B5", "#11161b", "#ff4a3d", 18);
    } else {
      // b4_phantom_level_b5
      ctx.fillStyle = "rgba(38, 66, 82, 0.45)"; ctx.fillRect(-160, H * 0.72, W + 320, H * 0.32);
      ctx.fillStyle = "#182026"; ctx.fillRect(W * 0.14 - px * 0.4, H * 0.46, W * 0.32, H * 0.24);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.28, "BIỂN 29A-004.09", "NƯỚC NGẬP KÍN KÍNH");
    }
    return;
  }

  // 4. COLD FLOWER VAULT
  if (env === "flower_market_rain" || env === "flower_market_dawn") {
    const isDawn = env === "flower_market_dawn";
    _drawSkyHorizon(ctx, W, H, isDawn ? "#1a3048" : "#070f18", isDawn ? "#df9c6c" : "#182a38", "#101922", "#1c2329", "#111519", 0.60);
    ctx.fillStyle = "#1a252e"; ctx.fillRect(W * 0.08 - px * 0.4, H * 0.20, W * 0.48, H * 0.52);
    _drawSign(ctx, W * 0.16 - px * 0.4, H * 0.24, 250, 42, "KHO LẠNH HOA TƯƠI -4°C", "#163344", "#bfefff", 16);
    ctx.fillStyle = "#d8d6cc";
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(W * (0.62 + i * 0.08) - px * 0.4, H * 0.54, 48, 90);
    }
    return;
  }
  if (env.startsWith("coldroom_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b12" : "#1b2c38", "#13212c", "#1e2e3a", "#121d24", "rgba(16, 30, 42, 0.45)", px, true, winRect, t);
    _drawHangingTubeOrBulb(ctx, W * 0.5 - px * 0.2, H * 0.04, 180, crimson ? "#ff7272" : "#c4f0ff", "rgba(170, 232, 255, 0.26)");
    if (env === "coldroom_viewport") {
      _drawSign(ctx, W * 0.66 - px * 0.38, H * 0.22, 180, 44, "NHIỆT ĐỘ: -4°C", "#122430", "#82e4ff", 18);
    } else if (env === "coldroom_heavy_door") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "CỬA KHO ĐÔNG", "#24445a", "#e8f8ff", 16);
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#0c1822", "rgba(180, 235, 255, 0.28)");
    } else if (env === "coldroom_aisle_shelves") {
      for (const xr of [0.10, 0.62]) {
        const sx = W * xr - px * 0.38;
        ctx.fillStyle = "#2b3b47"; ctx.fillRect(sx, H * 0.16, W * 0.26, H * 0.56);
        for (const yr of [0.24, 0.44, 0.60]) {
          ctx.fillStyle = "#dce6ea"; ctx.fillRect(sx + 18, H * yr, W * 0.22, 28);
        }
      }
    } else if (env === "coldroom_packing_desk") {
      ctx.fillStyle = "#31424e"; ctx.fillRect(W * 0.20 - px * 0.38, H * 0.48, W * 0.52, H * 0.24);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.26, "PHIẾU XUẤT 04/07", "TRONG THÙNG: 38°C");
    } else {
      ctx.fillStyle = "#14222c"; ctx.fillRect(W * 0.30 - px * 0.38, H * 0.26, W * 0.40, H * 0.46);
    }
    return;
  }

  // 5. NIGHT SWIMMING POOL
  if (env === "pool_rainy_entrance" || env === "pool_dawn_deck") {
    const isDawn = env === "pool_dawn_deck";
    _drawSkyHorizon(ctx, W, H, isDawn ? "#1c344a" : "#070f18", isDawn ? "#de9d69" : "#152b38", "#101b24", "#1b242c", "#10151b", 0.60);
    ctx.fillStyle = "#162630"; ctx.strokeStyle = "#0b1218"; ctx.lineWidth = 4;
    ctx.fillRect(W * 0.14 - px * 0.4, H * 0.16, W * 0.72, H * 0.56);
    ctx.strokeRect(W * 0.14 - px * 0.4, H * 0.16, W * 0.72, H * 0.56);
    ctx.fillStyle = isDawn ? "#305264" : "#22687e";
    ctx.fillRect(W * 0.34 - px * 0.4, H * 0.34, W * 0.32, H * 0.38);
    _drawSign(ctx, W * 0.28 - px * 0.4, H * 0.18, 420, 44, "HỒ BƠI TRONG NHÀ · ĐÓNG CỬA 23H", "#143442", "#88f0fc", 17);
    return;
  }
  if (env.startsWith("pool_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b10" : "#152a36", "#0e1d26", "#1d323e", "#101d26", "rgba(95, 195, 225, 0.25)", px, true, winRect, t);
    _drawHangingTubeOrBulb(ctx, W * 0.5 - px * 0.2, H * 0.04, 210, crimson ? "#ff7070" : "#8eeaff", "rgba(110, 225, 250, 0.26)");
    if (env === "pool_office_window") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 44, "CA TRỰC HỒ BƠI", "#133544", "#8ceeff", 17);
    } else if (env === "pool_locker_door") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 230, 44, "CỬA RA KHU BỂ BƠI", "#163d4c");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#092430", "rgba(90, 225, 245, 0.26)");
    } else if (env === "pool_lane_six") {
      ctx.fillStyle = crimson ? "#4a1218" : "#135266";
      ctx.fillRect(-160, H * 0.62, W + 320, H * 0.18);
      ctx.strokeStyle = "#8ce8fa"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-160, H * 0.62); ctx.lineTo(W + 160, H * 0.62); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#d9443c" : "#eef4f8";
        ctx.fillRect(W * (0.14 + i * 0.13) - px * 0.38, H * 0.68, 54, 10);
      }
      _drawSign(ctx, W * 0.68 - px * 0.38, H * 0.44, 140, 42, "LÀN SỐ 06", "#8c2224", "#fff4ec", 18);
    } else if (env === "pool_pump_console") {
      ctx.fillStyle = "#223440"; ctx.fillRect(W * 0.18 - px * 0.38, H * 0.46, W * 0.46, H * 0.26);
      ctx.fillStyle = "#3c5868"; ctx.fillRect(W * 0.24 - px * 0.38, H * 0.18, 22, H * 0.28);
      ctx.fillRect(W * 0.34 - px * 0.38, H * 0.18, 22, H * 0.28);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.28, "MÁY BƠM ĐÁY · 23:45", "NẮP CỐNG ĐÃ MỞ");
    } else {
      // pool_deep_drain: eerie upward glow from deep pool grate
      ctx.fillStyle = crimson ? "#380d12" : "#0b2e3c";
      ctx.fillRect(W * 0.18 - px * 0.36, H * 0.34, W * 0.64, H * 0.38);
      ctx.fillStyle = "#162028"; ctx.fillRect(W * 0.42 - px * 0.36, H * 0.64, 150, 26);
    }
    return;
  }

  // 6. MIDNIGHT CINEMA
  if (env === "cinema_rainy_marquee" || env === "cinema_dawn_lobby") {
    const isDawn = env === "cinema_dawn_lobby";
    _drawSkyHorizon(ctx, W, H, isDawn ? "#222e46" : "#0b0912", isDawn ? "#dc9a68" : "#221622", "#17111a", "#221a1e", "#120d10", 0.62);
    ctx.fillStyle = "#22161c"; ctx.fillRect(W * 0.18 - px * 0.4, H * 0.14, W * 0.64, H * 0.58);
    _drawSign(ctx, W * 0.30 - px * 0.4, H * 0.18, 420, 56, "RẠP ĐẠI NAM · SUẤT 0H", "#d49c3d", "#181010", 22);
    ctx.fillStyle = "#7a1c22"; ctx.fillRect(W * 0.38 - px * 0.4, H * 0.36, W * 0.24, H * 0.36);
    return;
  }
  if (env.startsWith("cinema_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#2e080e" : "#261217", "#1a0c10", "#3a1419", "#1e090c", "rgba(18, 6, 8, 0.5)", px, true, winRect, t);
    if (env === "cinema_projection_glass") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 44, "PHÒNG MÁY CHIẾU", "#781d22");
    } else if (env === "cinema_auditorium_door") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "CỬA KHÁN ĐÀI G", "#841f24");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#14080c", "rgba(255, 195, 130, 0.22)");
    } else if (env === "cinema_red_seats") {
      for (let r = 0; r < 3; r++) {
        const ySeat = H * (0.42 + r * 0.11);
        for (let c = 0; c < 7; c++) {
          ctx.fillStyle = "#6e1a22"; ctx.strokeStyle = "#14080a"; ctx.lineWidth = 3;
          ctx.fillRect(W * (0.14 + c * 0.11) - px * 0.4, ySeat, 76, 62);
        }
      }
      _drawSign(ctx, W * 0.72 - px * 0.38, H * 0.18, 170, 38, "HÀNG GHẾ G", "#8e2228");
    } else if (env === "cinema_projector_room") {
      ctx.fillStyle = "#242830"; ctx.fillRect(W * 0.22 - px * 0.38, H * 0.36, 150, 190);
      ctx.beginPath(); ctx.arc(W * 0.25 - px * 0.38, H * 0.26, 48, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W * 0.34 - px * 0.38, H * 0.26, 48, 0, Math.PI * 2); ctx.fill();
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.26, "CUỘN PHIM 1996", "KHÔNG CÓ NGUỒN ĐIỆN");
    } else {
      ctx.fillStyle = "#d8d6c8"; ctx.fillRect(W * 0.18 - px * 0.35, H * 0.12, W * 0.64, H * 0.46);
      ctx.fillStyle = "rgba(18, 22, 28, 0.85)"; ctx.fillRect(W * 0.45 - px * 0.35, H * 0.22, W * 0.10, H * 0.36);
    }
    return;
  }

  // 7. MANNEQUIN WORKSHOP
  if (env === "workshop_alley_rain" || env === "workshop_dawn_yard") {
    const isDawn = env === "workshop_dawn_yard";
    _drawSkyHorizon(ctx, W, H, isDawn ? "#1c3046" : "#0a0e14", isDawn ? "#da9966" : "#1c222c", "#12171e", "#1e2228", "#111519", 0.60);
    ctx.fillStyle = "#1d2229"; ctx.fillRect(W * 0.14 - px * 0.4, H * 0.22, W * 0.56, H * 0.50);
    _drawSign(ctx, W * 0.24 - px * 0.4, H * 0.25, 250, 42, "XƯỞNG MA-NƠ-CANH", "#2e353f", "#f0dec0", 16);
    return;
  }
  if (env.startsWith("workshop_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b10" : "#24272d", "#1a1d22", "#26282e", "#16181c", "rgba(10,12,16,0.45)", px, true, winRect, t);
    if (env === "workshop_glass_partition") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 44, "KHU ĐÚC THẠCH CAO", "#2d323a", "#e8dec8", 16);
    } else if (env === "workshop_roller_door") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "CỬA CUỐN KHO 13", "#7c2626");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#0c0f14", "rgba(210, 220, 235, 0.22)");
    } else if (env === "workshop_mannequin_floor") {
      for (let i = 0; i < 4; i++) {
        const mx = W * (0.16 + i * 0.20) - px * 0.38;
        ctx.fillStyle = "#c8c2b4"; ctx.fillRect(mx - 18, H * 0.40, 36, H * 0.22);
        ctx.fillStyle = "#2b3036"; ctx.fillRect(mx - 4, H * 0.62, 8, H * 0.10);
      }
    } else if (env === "workshop_sculpt_table") {
      ctx.fillStyle = "#383430"; ctx.fillRect(W * 0.18 - px * 0.38, H * 0.48, W * 0.52, H * 0.24);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.26, "KIỂM KHO: 12 -> 13", "MỘT BỨC TƯỢNG ĐANG THỞ");
    } else {
      ctx.fillStyle = "#1a1d22"; ctx.fillRect(W * 0.20 - px * 0.38, H * 0.24, W * 0.56, H * 0.48);
    }
    return;
  }

  // 8. BLACK ROCK LIGHTHOUSE
  if (env === "lighthouse_cliff_sea" || env === "lighthouse_dawn_ocean") {
    const isDawn = env === "lighthouse_dawn_ocean";
    const horY = _drawSkyHorizon(ctx, W, H, isDawn ? "#1c324a" : "#070f18", isDawn ? "#de9d69" : "#182838", "#1d384c", "#142634", "#0b141c", 0.56);
    ctx.fillStyle = "#1c2228"; ctx.fillRect(W * 0.66 - px * 0.4, H * 0.12, W * 0.16, H * 0.52);
    ctx.fillStyle = "#f2c65e"; ctx.fillRect(W * 0.69 - px * 0.4, H * 0.16, W * 0.10, 42);
    ctx.fillStyle = "#141c24"; ctx.fillRect(-160, horY + 12, W + 320, H - horY);
    return;
  }
  if (env.startsWith("lighthouse_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b10" : "#1e262e", "#151b22", "#20272e", "#12171c", "rgba(10,14,18,0.45)", px, true, winRect, t);
    if (env === "lighthouse_porthole_view") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 44, "TRẠM ĐÈN ĐÁ ĐEN", "#1c3242", "#e8f2f8", 16);
    } else if (env === "lighthouse_iron_hatch") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "CỬA SẮT RA BỜ ĐÁ", "#223442");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#09141d", "rgba(170, 218, 248, 0.24)");
    } else if (env === "lighthouse_lantern_room") {
      ctx.fillStyle = "#f2c65e"; ctx.fillRect(W * 0.42 - px * 0.35, H * 0.18, W * 0.16, H * 0.24);
      ctx.fillStyle = "rgba(255, 222, 130, 0.20)";
      ctx.beginPath(); ctx.moveTo(W * 0.50, H * 0.30); ctx.lineTo(W, H * 0.08); ctx.lineTo(W, H * 0.52); ctx.closePath(); ctx.fill();
    } else if (env === "lighthouse_spiral_desk") {
      ctx.fillStyle = "#312922"; ctx.fillRect(W * 0.20 - px * 0.38, H * 0.48, W * 0.48, H * 0.24);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.26, "NHẬT KÝ TÀU 1984", "CHÌM TẠI ĐÁ ĐEN");
    } else {
      ctx.fillStyle = "#0e151c"; ctx.fillRect(W * 0.16 - px * 0.35, H * 0.20, W * 0.68, H * 0.52);
    }
    return;
  }

  // 9. MIDNIGHT BARBERSHOP
  if (env === "barber_foggy_alley" || env === "barber_dawn_alley") {
    const isDawn = env === "barber_dawn_alley";
    _drawSkyHorizon(ctx, W, H, isDawn ? "#1e324a" : "#080d14", isDawn ? "#df9e6c" : "#18222e", "#10161e", "#1c2026", "#101318", 0.60);
    ctx.fillStyle = "#1b2026"; ctx.fillRect(W * 0.22 - px * 0.4, H * 0.18, W * 0.52, H * 0.54);
    ctx.fillStyle = "#dca84e"; ctx.fillRect(W * 0.28 - px * 0.4, H * 0.32, W * 0.26, H * 0.26);
    // Rotating red-white-blue barber pole
    ctx.fillStyle = "#e8e6dc"; ctx.fillRect(W * 0.23 - px * 0.4, H * 0.28, 22, 110);
    ctx.fillStyle = "#c93434"; ctx.fillRect(W * 0.23 - px * 0.4, H * 0.31, 22, 24);
    ctx.fillStyle = "#2d5ca8"; ctx.fillRect(W * 0.23 - px * 0.4, H * 0.41, 22, 24);
    _drawSign(ctx, W * 0.30 - px * 0.4, H * 0.20, 260, 40, "TIỆM TÓC SAU 0 GIỜ", "#6e2226");
    return;
  }
  if (env.startsWith("barber_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b10" : "#1f252b", "#14191e", "#262b30", "#14171c", "rgba(10,14,18,0.48)", px, true, winRect, t);
    if (env === "barber_shop_window") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 210, 42, "ĐÈN XOAY TỰ BẬT 0H15", "#7c2428");
    } else if (env === "barber_glass_door") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "CỬA KÍNH RA HẺM", "#24303a");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#0c121a", "rgba(255, 200, 128, 0.22)");
    } else if (env === "barber_mirror_chairs") {
      for (const xr of [0.22, 0.62]) {
        ctx.fillStyle = "#121c26"; ctx.strokeStyle = "#6e5a38"; ctx.lineWidth = 6;
        ctx.fillRect(W * xr - px * 0.38, H * 0.16, 170, 220); ctx.strokeRect(W * xr - px * 0.38, H * 0.16, 170, 220);
        ctx.fillStyle = "#3a1e22"; ctx.fillRect(W * xr + 30 - px * 0.38, H * 0.48, 110, H * 0.24);
      }
      _drawSign(ctx, W * 0.24 - px * 0.38, H * 0.10, 130, 32, "GHẾ SỐ 01", "#8c2426");
    } else if (env === "barber_counter_drawer") {
      ctx.fillStyle = "#2f241c"; ctx.fillRect(W * 0.18 - px * 0.38, H * 0.48, W * 0.50, H * 0.24);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.26, "SỔ CẮT TÓC 00:00", "KHÁCH KHÔNG CÓ GÁY");
    } else {
      ctx.fillStyle = "#14181e"; ctx.fillRect(W * 0.28 - px * 0.38, H * 0.24, W * 0.42, H * 0.48);
    }
    return;
  }

  // 10. FOGGY RIVER FERRY
  if (env === "ferry_muddy_pier" || env === "ferry_open_deck" || env === "ferry_dawn_riverbank") {
    const isDawn = env === "ferry_dawn_riverbank";
    const horY = _drawSkyHorizon(ctx, W, H, isDawn ? "#1e344b" : "#070f18", isDawn ? "#df9e6b" : "#182836", "#162d3c", "#1b232b", "#10151b", 0.58);
    // Steel ferry deck railings + yellow mooring bollards
    ctx.strokeStyle = "#485460"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-160, H * 0.54); ctx.lineTo(W + 160, H * 0.54); ctx.stroke();
    for (let xr = 0.08; xr <= 0.96; xr += 0.14) {
      ctx.fillStyle = "#2d3640"; ctx.fillRect(W * xr - px * 0.45, H * 0.54, 12, H * 0.18);
    }
    _drawSign(ctx, W * 0.22 - px * 0.4, H * 0.28, 250, 42, env === "ferry_open_deck" ? "BOONG PHÀ · 7 KHÁCH" : "BẾN PHÀ SÔNG ĐỤC", "#1e3242", "#f2dc98", 16);
    if (env === "ferry_muddy_pier") {
      ctx.fillStyle = "#141f28"; ctx.fillRect(-160, horY + 8, W + 320, 48);
    }
    return;
  }
  if (env.startsWith("ferry_")) {
    _drawInteriorShell(ctx, W, H, crimson ? "#260b10" : "#1b262e", "#131c24", "#1d242c", "#10151a", "rgba(10,14,18,0.48)", px, true, winRect, t);
    if (env === "ferry_wheelhouse_window") {
      _drawSign(ctx, W * 0.64 - px * 0.38, H * 0.22, 220, 44, "BUỒNG LÁI PHÀ ĐÊM", "#1c3442", "#f2d896", 16);
    } else if (env === "ferry_cabin_door") {
      _drawSign(ctx, W * 0.14 - px * 0.35, H * 0.24, 210, 44, "HẦM MÁY · KHÓA", "#8a2424");
      _drawAnimatedDoorwayBack(ctx, doorX, H * 0.14, W * 0.26, H * 0.58, p, doorOpen, "#091218", "rgba(155, 225, 215, 0.24)");
    } else if (env === "ferry_engine_desk") {
      ctx.fillStyle = "#26323c"; ctx.fillRect(W * 0.18 - px * 0.38, H * 0.48, W * 0.48, H * 0.24);
      if (clue) _drawClueCard(ctx, W * 0.70 - px * 0.4, H * 0.26, "SỔ BẾN NĂM 1998", "7 LÊN · CHỈ 6 BÓNG");
    } else {
      ctx.fillStyle = "#121a20"; ctx.fillRect(W * 0.24 - px * 0.38, H * 0.22, W * 0.46, H * 0.50);
    }
  }
}
