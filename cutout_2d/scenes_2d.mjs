/**
 * Multi-layer 2.5D Parallax Vietnamese Horror Environments (@truyenkydi Style)
 * 6 distinct environments: graveyard_shack, interior_beam, village_bamboo_road,
 * foggy_alley, boarding_hallway, night_bedroom.
 */

export const VALID_ENVIRONMENTS = new Set([
  "misty_pine_pass",
  "guard_post_interior",
  "guard_post_desk",
  "guard_post_door_porch",
  "guard_post_clock_wall",
  "guard_post_floor_dry",
  "mountain_ravine_storm",
  "dawn_memorial_pass",
  "graveyard_shack",
  "interior_beam",
  "village_bamboo_road",
  "foggy_alley",
  "boarding_hallway",
  "night_bedroom",
]);

export function getSceneRimColor(sceneSpec) {
  if (sceneSpec && sceneSpec.crimson_twist) {
    return "rgba(255, 78, 78, 0.58)";
  }
  const env = (sceneSpec && sceneSpec.environment) || "misty_pine_pass";
  if (
    env === "guard_post_interior" ||
    env === "guard_post_desk" ||
    env === "guard_post_door_porch" ||
    env === "guard_post_clock_wall" ||
    env === "guard_post_floor_dry" ||
    env === "interior_beam"
  ) {
    return "rgba(255, 212, 138, 0.48)";
  }
  if (env === "dawn_memorial_pass") {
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

function _drawMistyPinePass(ctx, W, H, cam, t) {
  const px = cam.x;
  // 1. Stormy misty mountain night sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  sky.addColorStop(0, "#09111c");
  sky.addColorStop(0.6, "#172536");
  sky.addColorStop(1, "#2a3c4a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.58);

  _drawStars(ctx, W, H, t, px, 40);
  _drawSoftClouds(ctx, W, H, t, px);

  // Hazy moon behind pass ridge
  const mx = W * 0.72 - px * 0.12;
  const my = H * 0.20;
  const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 140);
  mg.addColorStop(0, "rgba(220, 238, 252, 0.70)");
  mg.addColorStop(0.3, "rgba(170, 200, 228, 0.24)");
  mg.addColorStop(1, "rgba(170, 200, 228, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 140, 0, Math.PI * 2);
  ctx.fill();

  // 2. Layered mountain ridges
  const horY = H * 0.56;
  ctx.beginPath();
  ctx.moveTo(0, horY);
  ctx.lineTo(W * 0.18 - px * 0.18, H * 0.36);
  ctx.lineTo(W * 0.42 - px * 0.18, H * 0.48);
  ctx.lineTo(W * 0.68 - px * 0.18, H * 0.33);
  ctx.lineTo(W, H * 0.46);
  ctx.lineTo(W, horY);
  ctx.closePath();
  ctx.fillStyle = "#16212c";
  ctx.fill();

  // 3. Tall swaying mountain pine forest silhouette along ridge
  for (let i = 0; i < 11; i++) {
    const tx = W * (-0.04 + i * 0.11) - px * 0.32;
    const th = H * (0.28 + (i % 3) * 0.06);
    _drawPineTree(ctx, tx, horY + 12, th, i * 1.1, t, "#10191d");
  }

  // Drifting valley mist bank
  const mist = ctx.createLinearGradient(0, horY - 45, 0, horY + 60);
  mist.addColorStop(0, "rgba(165, 190, 210, 0)");
  mist.addColorStop(0.5, "rgba(165, 190, 210, 0.24)");
  mist.addColorStop(1, "rgba(165, 190, 210, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, horY - 45, W, 105);

  // 4. Mountain pass rocky ground & wet asphalt hairpin lane
  const ground = ctx.createLinearGradient(0, horY, 0, H);
  ground.addColorStop(0, "#151d20");
  ground.addColorStop(1, "#0d1215");
  ctx.fillStyle = ground;
  ctx.fillRect(0, horY, W, H - horY);

  ctx.beginPath();
  ctx.moveTo(W * 0.46 - px * 0.4, horY);
  ctx.lineTo(W * 0.54 - px * 0.4, horY);
  ctx.quadraticCurveTo(W * 0.62, H * 0.78, W * 0.78 - px * 0.75, H);
  ctx.lineTo(W * 0.22 - px * 0.75, H);
  ctx.quadraticCurveTo(W * 0.38, H * 0.78, W * 0.46 - px * 0.4, horY);
  ctx.closePath();
  ctx.fillStyle = "#222930";
  ctx.fill();

  // Roadside warning bollards with red reflectors
  for (let i = 0; i < 6; i++) {
    const p = i / 5;
    const py = horY + 24 + Math.pow(p, 1.5) * (H - horY - 50);
    const rx = W * (0.56 + Math.pow(p, 1.5) * 0.20) - px * (0.45 + p * 0.25);
    const bw = 7 + p * 8;
    const bh = 18 + p * 22;
    ctx.fillStyle = "#d0d4da";
    ctx.fillRect(rx - bw * 0.5, py - bh, bw, bh);
    ctx.fillStyle = "#d93636";
    ctx.fillRect(rx - bw * 0.5, py - bh * 0.8, bw, bh * 0.26);
  }

  // Timber ranger post silhouette on left edge with sloped overhang roof & window mullions
  const gx = W * 0.14 - px * 0.58;
  const gy = H * 0.55;
  const gw = W * 0.18;
  const gh = H * 0.24;
  ctx.fillStyle = "#241d18";
  ctx.strokeStyle = "#0e1014";
  ctx.lineWidth = 3;
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeRect(gx, gy, gw, gh);
  // Sloped corrugated roof overhang
  ctx.beginPath();
  ctx.moveTo(gx - gw * 0.09, gy + 6);
  ctx.lineTo(gx - gw * 0.03, gy - gh * 0.22);
  ctx.lineTo(gx + gw * 1.06, gy - gh * 0.14);
  ctx.lineTo(gx + gw * 1.04, gy + 6);
  ctx.closePath();
  ctx.fillStyle = "#192028";
  ctx.fill();
  ctx.stroke();
  // Glowing amber cabin window with cross mullions
  const wx = gx + gw * 0.22;
  const wy = gy + gh * 0.22;
  const ww = gw * 0.44;
  const wh = gh * 0.36;
  ctx.fillStyle = "#f2b857";
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.5); ctx.lineTo(wx + ww, wy + wh * 0.5);
  ctx.stroke();
  const wg = ctx.createRadialGradient(wx + ww * 0.5, wy + wh * 0.5, 6, wx + ww * 0.5, wy + wh * 0.5, 130);
  wg.addColorStop(0, "rgba(255, 196, 95, 0.52)");
  wg.addColorStop(1, "rgba(255, 196, 95, 0)");
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.arc(wx + ww * 0.5, wy + wh * 0.5, 130, 0, Math.PI * 2);
  ctx.fill();

  // Roadside KM 47 milestone marker beside road on left edge
  const mx2 = W * 0.36 - px * 0.62;
  const my2 = H * 0.78;
  ctx.fillStyle = "#d9dce0";
  ctx.strokeStyle = "#101218";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(mx2 - 18, my2 - 42, 36, 48, [12, 12, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#c93636";
  ctx.fillRect(mx2 - 18, my2 - 36, 36, 12);
  ctx.fillStyle = "#161920";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("47", mx2, my2 - 10);
}

function _drawGuardPostInterior(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  // Dark timber cabin walls + horizontal wood planks
  ctx.fillStyle = crimson ? "#260b0f" : "#221b15";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(10, 8, 6, 0.55)";
  ctx.lineWidth = 3;
  for (let y = 40; y < H; y += 68) {
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Wide panoramic night watchtower window looking out into misty pine forest
  const wx = W * 0.16 - px * 0.35;
  const wy = H * 0.12;
  const ww = W * 0.68;
  const wh = H * 0.44;
  const wsky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  wsky.addColorStop(0, crimson ? "#2c0c12" : "#0b1420");
  wsky.addColorStop(1, crimson ? "#4a121a" : "#1c2c38");
  ctx.fillStyle = wsky;
  ctx.fillRect(wx, wy, ww, wh);
  // Pine silhouettes seen through glass
  ctx.save();
  ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  for (let i = 0; i < 8; i++) {
    _drawPineTree(ctx, wx + ww * (0.06 + i * 0.13), wy + wh + 10, wh * 0.85, i, t, "#0b1116");
  }
  ctx.restore();
  ctx.strokeStyle = "#14100d";
  ctx.lineWidth = 10;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh);
  ctx.stroke();

  // Vintage analog wall clock on right wall (00:18 AM)
  const cx = W * 0.90 - px * 0.4;
  const cy = H * 0.24;
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.fillStyle = "#d9d4c6";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#161210";
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 22);
  ctx.moveTo(cx, cy); ctx.lineTo(cx + 18, cy + 10);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Hanging warm bulb (or crimson alarm light) swaying gently
  const lx = W * 0.5 - px * 0.3;
  const ly = H * 0.08;
  const flick = crimson ? (0.55 + 0.45 * Math.sin(t * 14)) : (0.9 + 0.1 * Math.sin(t * 8));
  const glow = ctx.createRadialGradient(lx, ly + 40, 10, lx, ly + 90, W * 0.48);
  glow.addColorStop(0, crimson ? `rgba(255, 55, 55, ${0.52 * flick})` : `rgba(255, 205, 118, ${0.42 * flick})`);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#12100e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lx, 0); ctx.lineTo(lx, ly + 28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx, ly + 36, 10, 0, Math.PI * 2);
  ctx.fillStyle = crimson ? "#ff6b6b" : "#ffe09a";
  ctx.fill();
}

function _drawGuardPostDesk(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  ctx.fillStyle = crimson ? "#240a0e" : "#1f1812";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(10, 8, 6, 0.55)";
  ctx.lineWidth = 3;
  for (let y = 36; y < H * 0.68; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Warm timber desk filling lower strip; group props cleanly on right side clear of left-third character
  const deskY = H * 0.74;
  const dg = ctx.createLinearGradient(0, deskY, 0, H);
  dg.addColorStop(0, "#463423");
  dg.addColorStop(0.28, "#332418");
  dg.addColorStop(1, "#1c130c");
  ctx.fillStyle = dg;
  ctx.fillRect(0, deskY, W, H - deskY);
  ctx.strokeStyle = "#100c08";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, deskY); ctx.lineTo(W, deskY); ctx.stroke();

  // Warm overhead desk lamp cone over right table props
  const lx = W * 0.74 - px * 0.35;
  const cg = ctx.createRadialGradient(lx, H * 0.32, 16, lx, deskY + 30, W * 0.38);
  cg.addColorStop(0, crimson ? "rgba(255, 65, 65, 0.42)" : "rgba(255, 206, 120, 0.44)");
  cg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, W, H);

  // Open torn logbook on right side of desk
  const bx = W * 0.79 - px * 0.5;
  const by = deskY + 18;
  ctx.fillStyle = "#cfc6b2";
  ctx.strokeStyle = "#161412";
  ctx.lineWidth = 3;
  ctx.fillRect(bx - 114, by, 108, 72);
  ctx.strokeRect(bx - 114, by, 108, 72);
  ctx.beginPath();
  ctx.moveTo(bx, by); ctx.lineTo(bx + 108, by); ctx.lineTo(bx + 108, by + 46);
  ctx.lineTo(bx + 58, by + 70); ctx.lineTo(bx, by + 72); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#a32222";
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(bx + 14, by + 20); ctx.lineTo(bx + 82, by + 24);
  ctx.moveTo(bx + 14, by + 36); ctx.lineTo(bx + 68, by + 38); ctx.stroke();

  // Rugged VHF table radio on desk center-right with green glow dial + blinking red LED
  const rx = W * 0.54 - px * 0.48;
  const ry = deskY - 56;
  ctx.fillStyle = "#1d222b";
  ctx.strokeStyle = "#0b0d12";
  ctx.lineWidth = 3.5;
  ctx.fillRect(rx, ry, 124, 78);
  ctx.strokeRect(rx, ry, 124, 78);
  ctx.beginPath(); ctx.moveTo(rx + 20, ry); ctx.lineTo(rx + 20, ry - 86);
  ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#48cf78";
  ctx.fillRect(rx + 18, ry + 16, 62, 20);
  ctx.fillStyle = (Math.sin(t * 7) > 0) ? "#ff3e3e" : "#4a1212";
  ctx.beginPath(); ctx.arc(rx + 100, ry + 26, 6, 0, Math.PI * 2); ctx.fill();

  // Steaming porcelain tea mug next to radio (completely clear of left character!)
  const mx = W * 0.66 - px * 0.5;
  const my = deskY - 12;
  ctx.fillStyle = "#b8afa2";
  ctx.fillRect(mx, my, 36, 40);
  ctx.strokeStyle = "#141210";
  ctx.lineWidth = 3;
  ctx.strokeRect(mx, my, 36, 40);
  ctx.strokeStyle = "rgba(230, 236, 240, 0.35)";
  ctx.lineWidth = 2.6;
  for (const dx of [10, 24]) {
    ctx.beginPath();
    ctx.moveTo(mx + dx, my - 6);
    ctx.quadraticCurveTo(mx + dx + Math.sin(t * 2 + dx) * 10, my - 28, mx + dx - 4, my - 52);
    ctx.stroke();
  }
}

function _drawGuardPostDoorPorch(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  ctx.fillStyle = crimson ? "#240a0e" : "#211912";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#110d0a";
  ctx.lineWidth = 3;

  // Rain-streaked left corner glass window pane showing wet misty porch outside
  const wx = W * 0.14 - px * 0.35;
  const wy = H * 0.18;
  const ww = W * 0.24;
  const wh = H * 0.46;
  const ext = ctx.createLinearGradient(0, wy, 0, wy + wh);
  ext.addColorStop(0, "#0b1420");
  ext.addColorStop(0.6, "#1a2733");
  ext.addColorStop(1, "#2c2822");
  ctx.fillStyle = ext;
  ctx.fillRect(wx, wy, ww, wh);
  // Outside rain streaks through left glass
  ctx.strokeStyle = "rgba(180, 210, 235, 0.28)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) {
    const rx = wx + ((i * 53 + t * 40) % ww);
    const ry = wy + ((i * 71 + t * 240) % (wh - 20));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
  }
  ctx.strokeStyle = "#14100d";
  ctx.lineWidth = 8;
  ctx.strokeRect(wx, wy, ww, wh);

  // Heavy wooden cabin front door + iron slide bolt
  const dx = W * 0.48 - px * 0.42;
  const dy = H * 0.10;
  const dw = W * 0.32;
  const dh = H * 0.80;
  ctx.fillStyle = "#3c2a1c";
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeRect(dx, dy, dw, dh);
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(dx + (dw * i) / 5, dy); ctx.lineTo(dx + (dw * i) / 5, dy + dh);
    ctx.lineWidth = 2.5; ctx.stroke();
  }
  // Heavy iron bolt bar
  ctx.fillStyle = "#525861";
  ctx.fillRect(dx - 16, H * 0.48, 86, 18);
  ctx.strokeRect(dx - 16, H * 0.48, 86, 18);

  // Warm porch lantern amber glow
  const pg = ctx.createRadialGradient(wx + ww * 0.5, wy + wh * 0.85, 8, wx + ww * 0.5, wy + wh * 0.8, 170);
  pg.addColorStop(0, "rgba(255, 198, 98, 0.45)");
  pg.addColorStop(1, "rgba(255, 198, 98, 0)");
  ctx.fillStyle = pg;
  ctx.fillRect(wx, wy, ww, wh);
}

function _drawGuardPostClockWall(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  ctx.fillStyle = crimson ? "#260b0f" : "#241c15";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(10, 8, 6, 0.55)";
  ctx.lineWidth = 3;
  for (let y = 36; y < H; y += 68) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Framed topographic mountain terrain map on left wall
  const mx = W * 0.12 - px * 0.35;
  const my = H * 0.20;
  const mw = W * 0.24;
  const mh = H * 0.34;
  ctx.fillStyle = "#c8beaa";
  ctx.strokeStyle = "#161210";
  ctx.lineWidth = 6;
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeRect(mx, my, mw, mh);
  // Contour rings & mountain symbols
  ctx.strokeStyle = "rgba(60, 52, 42, 0.35)";
  ctx.lineWidth = 1.8;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(mx + mw * 0.45, my + mh * 0.48, mw * 0.12 * i, mh * 0.10 * i, 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#8a2b22";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(mx + 25, my + mh * 0.78);
  ctx.quadraticCurveTo(mx + mw * 0.48, my + mh * 0.22, mx + mw * 0.86, my + mh * 0.62);
  ctx.stroke();
  // Red pin marking KM 47 guard post
  ctx.fillStyle = "#c92a2a";
  ctx.beginPath();
  ctx.arc(mx + mw * 0.48, my + mh * 0.42, 6, 0, Math.PI * 2);
  ctx.fill();

  // Large vintage pendulum wall clock on East wall (animated swinging pendulum + hands near 12:00)
  const cx = W * 0.72 - px * 0.40;
  const cy = H * 0.30;
  // Wooden pendulum case
  ctx.fillStyle = "#3a2718";
  ctx.strokeStyle = "#120e0b";
  ctx.lineWidth = 5;
  ctx.fillRect(cx - 46, cy + 40, 92, 190);
  ctx.strokeRect(cx - 46, cy + 40, 92, 190);
  ctx.fillStyle = "#17110c";
  ctx.fillRect(cx - 28, cy + 68, 56, 138);
  const swing = Math.sin(t * 3.1) * 0.22;
  ctx.save();
  ctx.translate(cx, cy + 68);
  ctx.rotate(swing);
  ctx.strokeStyle = "#c8a45a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 108); ctx.stroke();
  ctx.fillStyle = "#d9b462";
  ctx.beginPath(); ctx.arc(0, 114, 16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Clock dial
  ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fillStyle = "#e3ddd0"; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = "#4d3522"; ctx.stroke();
  ctx.strokeStyle = "#161412";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 48); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 12, cy - 52); ctx.stroke();

  const wg = ctx.createRadialGradient(cx, cy, 20, cx, cy, W * 0.45);
  wg.addColorStop(0, crimson ? "rgba(255, 50, 50, 0.34)" : "rgba(255, 206, 120, 0.28)");
  wg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, W, H);
}

function _drawGuardPostFloorDry(ctx, W, H, cam, t) {
  const px = cam.x;
  ctx.fillStyle = "#1d1611";
  ctx.fillRect(0, 0, W, H * 0.56);

  // Back wooden doorway
  const dx = W * 0.44 - px * 0.35;
  ctx.fillStyle = "#2e2016";
  ctx.strokeStyle = "#100c08";
  ctx.lineWidth = 4;
  ctx.fillRect(dx, H * 0.14, W * 0.18, H * 0.42);
  ctx.strokeRect(dx, H * 0.14, W * 0.18, H * 0.42);

  // Perspective bone-dry wooden floorboards
  const fg = ctx.createLinearGradient(0, H * 0.56, 0, H);
  fg.addColorStop(0, "#38291d");
  fg.addColorStop(1, "#241910");
  ctx.fillStyle = fg;
  ctx.fillRect(0, H * 0.56, W, H * 0.44);
  ctx.strokeStyle = "rgba(15, 10, 6, 0.72)";
  ctx.lineWidth = 2.6;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + i * W * 0.08 - px * 0.35, H * 0.56);
    ctx.lineTo(W * 0.5 + i * W * 0.22 - px * 0.65, H);
    ctx.stroke();
  }

  // Warm kerosene heating stove glowing on left
  const sx = W * 0.18 - px * 0.45;
  const sy = H * 0.46;
  ctx.fillStyle = "#22262c";
  ctx.fillRect(sx, sy, 84, 130);
  ctx.strokeRect(sx, sy, 84, 130);
  const flick = 0.75 + 0.25 * Math.sin(t * 8);
  const hg = ctx.createRadialGradient(sx + 42, sy + 72, 8, sx + 42, sy + 72, 210);
  hg.addColorStop(0, `rgba(255, 148, 52, ${0.65 * flick})`);
  hg.addColorStop(1, "rgba(255, 148, 52, 0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ff9933";
  ctx.fillRect(sx + 22, sy + 52, 40, 32);
}

function _drawMountainRavineStorm(ctx, W, H, cam, t, crimson) {
  const px = cam.x;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
  sky.addColorStop(0, crimson ? "#26090e" : "#08101a");
  sky.addColorStop(1, crimson ? "#45111a" : "#1c2c3c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.55);

  _drawSoftClouds(ctx, W, H, t, px);

  // Distant jagged cliff ridges falling into ravine
  const horY = H * 0.52;
  ctx.fillStyle = "#101922";
  ctx.beginPath();
  ctx.moveTo(0, horY + 40);
  ctx.lineTo(W * 0.28 - px * 0.2, H * 0.34);
  ctx.lineTo(W * 0.56 - px * 0.2, H * 0.58);
  ctx.lineTo(W * 0.85 - px * 0.2, H * 0.30);
  ctx.lineTo(W, H * 0.44);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Deep swirling mist filling ravine bottom
  const mg = ctx.createLinearGradient(0, H * 0.48, 0, H);
  mg.addColorStop(0, "rgba(120, 145, 170, 0)");
  mg.addColorStop(0.55, "rgba(130, 155, 175, 0.24)");
  mg.addColorStop(1, "#0d131a");
  ctx.fillStyle = mg;
  ctx.fillRect(0, H * 0.48, W, H * 0.52);

  // Faint flickering wreck headlights glowing deep in misty ravine
  const flick = Math.sin(t * 14) > -0.4 ? 0.8 : 0.2;
  for (const hx of [W * 0.66 - px * 0.35, W * 0.69 - px * 0.35]) {
    const hg = ctx.createRadialGradient(hx, H * 0.72, 2, hx, H * 0.72, 52);
    hg.addColorStop(0, `rgba(255, 226, 150, ${0.65 * flick})`);
    hg.addColorStop(1, "rgba(255, 226, 150, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hx, H * 0.72, 52, 0, Math.PI * 2); ctx.fill();
  }

  // Steep asphalt edge + bent steel highway guardrail in foreground left/center
  ctx.fillStyle = "#1b2128";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.64);
  ctx.quadraticCurveTo(W * 0.42, H * 0.68, W * 0.58 - px * 0.5, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#b9c0c9";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  ctx.quadraticCurveTo(W * 0.34, H * 0.66, W * 0.46 - px * 0.5, H * 0.84);
  ctx.stroke();
}

function _drawDawnMemorialPass(ctx, W, H, cam, t) {
  const px = cam.x;
  // Peaceful blue-gold morning twilight breaking over the mountain pass
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  sky.addColorStop(0, "#182b42");
  sky.addColorStop(0.6, "#46637a");
  sky.addColorStop(1, "#c88d5e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.58);

  // Soft morning horizon mist glow
  const horY = H * 0.56;
  for (let i = 0; i < 10; i++) {
    const tx = W * (-0.02 + i * 0.12) - px * 0.30;
    _drawPineTree(ctx, tx, horY + 10, H * (0.28 + (i % 3) * 0.05), i, t, "#142022");
  }

  ctx.fillStyle = "#1b251f";
  ctx.fillRect(0, horY, W, H - horY);

  // Winding wet asphalt road
  ctx.beginPath();
  ctx.moveTo(W * 0.46 - px * 0.4, horY); ctx.lineTo(W * 0.54 - px * 0.4, horY);
  ctx.lineTo(W * 0.78 - px * 0.75, H); ctx.lineTo(W * 0.22 - px * 0.75, H);
  ctx.closePath();
  ctx.fillStyle = "#2b3238";
  ctx.fill();

  // Roadside memorial stone & solar orange warning blinker on right
  const sx = W * 0.20 - px * 0.55;
  ctx.fillStyle = "#626a73";
  ctx.strokeStyle = "#14181e";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(sx - 26, H * 0.68, 52, 72, [10, 10, 2, 2]); ctx.fill(); ctx.stroke();
  for (const dx of [-6, 0, 6]) {
    ctx.strokeStyle = "#6e5138"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + dx, H * 0.76); ctx.lineTo(sx + dx, H * 0.72); ctx.stroke();
    ctx.fillStyle = "#ff5b28"; ctx.beginPath(); ctx.arc(sx + dx, H * 0.72, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  const px2 = W * 0.78 - px * 0.55;
  ctx.strokeStyle = "#2c333d"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(px2, H * 0.78); ctx.lineTo(px2, H * 0.44); ctx.stroke();
  const blink = 0.5 + 0.5 * Math.sin(t * 4.5);
  const bg = ctx.createRadialGradient(px2, H * 0.44, 4, px2, H * 0.44, 65);
  bg.addColorStop(0, `rgba(255, 165, 45, ${0.8 * blink})`);
  bg.addColorStop(1, "rgba(255, 165, 45, 0)");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.arc(px2, H * 0.44, 65, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath(); ctx.arc(px2, H * 0.44, 7, 0, Math.PI * 2); ctx.fill();
}

export function drawSceneBackground(ctx, W, H, sceneSpec, cam, t) {
  const env = sceneSpec.environment || "misty_pine_pass";
  const crimson = Boolean(sceneSpec.crimson_twist);
  if (env === "misty_pine_pass") _drawMistyPinePass(ctx, W, H, cam, t);
  else if (env === "guard_post_interior") _drawGuardPostInterior(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_desk") _drawGuardPostDesk(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_door_porch") _drawGuardPostDoorPorch(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_clock_wall") _drawGuardPostClockWall(ctx, W, H, cam, t, crimson);
  else if (env === "guard_post_floor_dry") _drawGuardPostFloorDry(ctx, W, H, cam, t);
  else if (env === "mountain_ravine_storm") _drawMountainRavineStorm(ctx, W, H, cam, t, crimson);
  else if (env === "dawn_memorial_pass") _drawDawnMemorialPass(ctx, W, H, cam, t);
  else if (env === "graveyard_shack") _drawGraveyardShack(ctx, W, H, cam, t);
  else if (env === "interior_beam") _drawInteriorBeam(ctx, W, H, cam, t);
  else if (env === "village_bamboo_road") _drawVillageBambooRoad(ctx, W, H, cam, t);
  else if (env === "foggy_alley") _drawFoggyAlley(ctx, W, H, cam, t);
  else if (env === "boarding_hallway") _drawBoardingHallway(ctx, W, H, cam, t, crimson);
  else _drawNightBedroom(ctx, W, H, cam, t);
}

export function drawSceneForeground(ctx, W, H, sceneSpec, cam, t) {
  const env = sceneSpec.environment || "graveyard_shack";
  const weather = sceneSpec.weather || "mist";

  // Subtle diagonal light beam overlay if requested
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

  // Foreground out-of-focus dark foliage silhouettes on exterior shots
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
      ctx.beginPath();
      ctx.ellipse(-65, -24, 95, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Floating atmospheric particles (suppress falling rain drops inside roofed interiors)
  const isIndoor =
    env === "guard_post_interior" ||
    env === "guard_post_desk" ||
    env === "guard_post_door_porch" ||
    env === "guard_post_clock_wall" ||
    env === "guard_post_floor_dry" ||
    env === "interior_beam" ||
    env === "night_bedroom" ||
    env === "boarding_hallway";
  if (weather === "fireflies" && !isIndoor) {
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 251 + t * 18) % (W + 40)) - 20;
      const fy = H * 0.38 + Math.sin(t * 1.3 + i * 2.1) * H * 0.22;
      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.1 + i));
      ctx.fillStyle = `rgba(215, 255, 160, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === "rain" && !isIndoor) {
    ctx.strokeStyle = "rgba(175, 205, 230, 0.22)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 55; i++) {
      const rx = ((i * 173 + t * 180) % (W + 80)) - 40;
      const ry = ((i * 211 + t * 920) % (H + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 34);
      ctx.stroke();
    }
  } else {
    // Soft drifting mist / dust motes
    for (let i = 0; i < 18; i++) {
      const dx = ((i * 199 + t * 14) % W);
      const dy = ((i * 143 + Math.sin(t + i) * 16) % H);
      ctx.fillStyle = "rgba(220, 228, 235, 0.14)";
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crimson horror pulse on climax
  if (sceneSpec.crimson_twist) {
    const pulse = 0.10 + 0.10 * (0.5 + 0.5 * Math.sin(t * 6.0));
    ctx.fillStyle = `rgba(180, 12, 18, ${pulse.toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Dark vignette + bottom subtitle contrast gradient
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, "rgba(4, 6, 10, 0.52)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  const subGrad = ctx.createLinearGradient(0, H * 0.78, 0, H);
  subGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
  subGrad.addColorStop(1, "rgba(0, 0, 0, 0.54)");
  ctx.fillStyle = subGrad;
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
}
