/**
 * Original Cute-Horror Chibi 2D Character Engine (v7.1)
 * Plump-cheeked chibi proportions, compact torso + short rounded arms & hands holding props,
 * large glossy dual-catchlight chibi eyes, directional cel-shading + scene-tinted rim light,
 * modular Character DNA, RMS audio lip-sync, blinking, sweat drops, and 11 expressions.
 */

import { createCanvas } from "@napi-rs/canvas";

export const VALID_HAIR_STYLES = new Set([
  "spiky_wind",
  "swept_mature",
  "bob_wavy",
  "parted_youth",
  "bun_pin",
  "slick_short",
  "long_ghost",
  "hoodie_up",
  "conical_hat",
  "curly_puff",
  "buzz_grey",
]);

export const VALID_OUTFIT_STYLES = new Set([
  "ranger_jacket",
  "flannel_vest",
  "coat_scarf",
  "open_jacket",
  "dark_shirt_buttons",
  "ao_ba_ba",
  "raincoat",
  "shroud_robe",
]);

export const VALID_PROPS = new Set([
  "radio",
  "flashlight",
  "lantern",
  "umbrella",
  "notebook",
  "cane",
  "incense",
  "shovel",
  // Season 2 realistic props
  "smartphone",
  "crowbar",
  "medical_bag",
  "talisman",
  "camera_rig",
  "backpack",
  "oil_lamp",
]);

export const VALID_EXPRESSIONS = new Set([
  "neutral",
  "tired",
  "skeptical",
  "worried",
  "sigh_closed",
  "stern",
  "eerie_smile",
  "shocked",
  "terrified",
  "relieved",
  "ghost_stare",
  // Season 2 expressive anime horror emotions
  "angry",
  "crying",
  "sad",
  "creepy_smile",
  "suspicious",
  "zombie",
  "warm_smile",
  "panic",
]);

export const CHIBI_FOOT_Y = 302;

const INK = "#12141c";
let _charScratch = null;
let _rimScratch = null;

function _getCanvases(w, h) {
  if (!_charScratch || _charScratch.width !== w || _charScratch.height !== h) {
    _charScratch = createCanvas(w, h);
    _rimScratch = createCanvas(w, h);
  }
  const sctx = _charScratch.getContext("2d");
  const rctx = _rimScratch.getContext("2d");
  sctx.clearRect(0, 0, w, h);
  rctx.clearRect(0, 0, w, h);
  return { sc: _charScratch, sctx, rc: _rimScratch, rctx };
}

function _shadeHex(hex, factor) {
  const clean = (hex || "#888888").replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const num = parseInt(full, 16);
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function _ink(ctx, w = 4.0, color = INK) {
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
}

function _traceChibiHead(ctx) {
  // Plump-cheeked expressive chibi silhouette (wide soft cheeks, cute gentle chin curve)
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.bezierCurveTo(76, -96, 114, -52, 112, 8);
  ctx.bezierCurveTo(111, 56, 82, 92, 0, 96);
  ctx.bezierCurveTo(-82, 92, -111, 56, -112, 8);
  ctx.bezierCurveTo(-114, -52, -76, -96, 0, -96);
  ctx.closePath();
}

function _drawChibiBody(ctx, charDef, state, t) {
  const style = charDef.outfit_style || "ranger_jacket";
  const outer = charDef.outfit_color || "#2a3b30";
  const inner = charDef.inner_color || "#c2bdb2";
  const accent = charDef.accent_color || "#18211c";
  const skin = charDef.skin || "#c59d84";
  const pants = charDef.pants_color || "#1b2029";
  const shoe = charDef.shoe_color || "#13151b";

  const torsoBot = style === "shroud_robe" ? 268 : (style === "coat_scarf" ? 246 : 226);
  const legStepL = state.action === "walk" ? Math.max(0, Math.sin(t * 6.4)) * -8.0 : 0.0;
  const legStepR = state.action === "walk" ? Math.max(0, -Math.sin(t * 6.4)) * -8.0 : 0.0;

  // Soft ground contact shadow beneath chibi boots
  ctx.fillStyle = "rgba(6, 10, 16, 0.34)";
  ctx.beginPath();
  ctx.ellipse(0, 302, 58, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute stubby Chibi legs + rounded boots
  for (const [lx, stepY, shade] of [[-24, legStepL, 1.0], [24, legStepR, 0.85]]) {
    ctx.beginPath();
    ctx.roundRect(lx - 13, 214, 26, 76 + stepY, 8);
    ctx.fillStyle = _shadeHex(pants, shade);
    ctx.fill();
    _ink(ctx, 3.6);

    // Rounded chibi boot
    ctx.beginPath();
    ctx.ellipse(lx + 2, 290 + stepY, 20, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = _shadeHex(shoe, shade);
    ctx.fill();
    _ink(ctx, 3.6);
  }

  // Short compact Chibi torso / jacket hem (never elongated!)
  ctx.beginPath();
  ctx.moveTo(-64, 114);
  ctx.quadraticCurveTo(-36, 98, 0, 98);
  ctx.quadraticCurveTo(36, 98, 64, 114);
  ctx.bezierCurveTo(74, 152, 74, torsoBot - 22, 72, torsoBot);
  ctx.quadraticCurveTo(0, torsoBot + 10, -72, torsoBot);
  ctx.bezierCurveTo(-74, torsoBot - 22, -74, 152, -64, 114);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.fill();
  _ink(ctx, 4.0);

  if (style === "ranger_jacket") {
    ctx.beginPath();
    ctx.moveTo(-20, 98); ctx.lineTo(0, 142); ctx.lineTo(20, 98);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _ink(ctx, 2.8);
    ctx.beginPath(); ctx.moveTo(0, 142); ctx.lineTo(0, torsoBot); _ink(ctx, 2.8, _shadeHex(outer, 0.55));
    for (const px of [-48, 14]) {
      ctx.beginPath();
      ctx.roundRect(px, 162, 34, 34, 5);
      ctx.fillStyle = _shadeHex(outer, 0.86);
      ctx.fill();
      _ink(ctx, 2.4);
      ctx.beginPath();
      ctx.moveTo(px, 173); ctx.lineTo(px + 17, 180); ctx.lineTo(px + 34, 173);
      _ink(ctx, 2.2);
    }
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 18, 98); ctx.lineTo(s * 38, 124); ctx.lineTo(s * 12, 142);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      _ink(ctx, 2.6);
    }
  } else if (style === "flannel_vest") {
    ctx.beginPath();
    ctx.moveTo(-28, 98); ctx.lineTo(-26, torsoBot); ctx.lineTo(26, torsoBot); ctx.lineTo(28, 98);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _ink(ctx, 2.8);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 20, 98); ctx.lineTo(s * 36, 126); ctx.lineTo(s * 12, 130);
      ctx.closePath();
      ctx.fillStyle = _shadeHex(inner, 0.88);
      ctx.fill();
      _ink(ctx, 2.4);
    }
    ctx.beginPath();
    ctx.moveTo(-28, 102); ctx.lineTo(-26, torsoBot);
    ctx.moveTo(28, 102); ctx.lineTo(26, torsoBot);
    _ink(ctx, 2.8);
  } else if (style === "coat_scarf") {
    ctx.beginPath();
    ctx.moveTo(-16, 148); ctx.lineTo(-11, torsoBot); ctx.lineTo(11, torsoBot); ctx.lineTo(16, 148);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(outer, 0.72);
    ctx.fill();
    _ink(ctx, 2.6);
    ctx.beginPath();
    ctx.roundRect(-40, 96, 80, 34, 15);
    ctx.fillStyle = accent;
    ctx.fill();
    _ink(ctx, 3.2);
    ctx.beginPath();
    ctx.roundRect(6, 118, 26, 78, 7);
    ctx.fillStyle = _shadeHex(accent, 0.92);
    ctx.fill();
    _ink(ctx, 2.8);
  } else if (style === "open_jacket") {
    ctx.beginPath();
    ctx.moveTo(-26, 98); ctx.lineTo(-28, torsoBot); ctx.lineTo(28, torsoBot); ctx.lineTo(26, 98);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _ink(ctx, 2.8);
  } else if (style === "ao_ba_ba") {
    ctx.beginPath();
    ctx.moveTo(-18, 100); ctx.lineTo(20, 128); ctx.lineTo(14, torsoBot);
    _ink(ctx, 2.8);
    ctx.fillStyle = accent;
    for (const by of [144, 176, 206]) {
      ctx.beginPath(); ctx.arc(16, by, 3.8, 0, Math.PI * 2); ctx.fill(); _ink(ctx, 1.8);
    }
  } else if (style === "dark_shirt_buttons") {
    ctx.beginPath(); ctx.moveTo(-18, 98); ctx.lineTo(0, 124); ctx.lineTo(18, 98); _ink(ctx, 2.8);
    ctx.beginPath(); ctx.moveTo(0, 124); ctx.lineTo(0, torsoBot); _ink(ctx, 2.6, _shadeHex(outer, 0.55));
  } else if (style === "raincoat") {
    ctx.beginPath();
    ctx.moveTo(-42, 86); ctx.lineTo(-32, 128); ctx.lineTo(32, 128); ctx.lineTo(42, 86);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(outer, 0.80);
    ctx.fill();
    _ink(ctx, 3.2);
  }

  // Cute short rounded chibi sleeves + mitten hands (animated for knock / reach / point)
  for (const s of [-1, 1]) {
    if (s === 1 && state.action === "knock") {
      const tap = Math.pow(Math.max(0, Math.sin(t * 9.5)), 3);
      const kx = 114 + tap * 14;
      const ky = 142 - tap * 8;
      ctx.beginPath();
      ctx.moveTo(62, 118);
      ctx.bezierCurveTo(88, 120, 102, 134, kx, ky);
      ctx.quadraticCurveTo(108, ky + 20, 88, 152);
      ctx.bezierCurveTo(78, 142, 70, 136, 58, 132);
      ctx.closePath();
      ctx.fillStyle = _shadeHex(outer, 0.88);
      ctx.fill();
      _ink(ctx, 3.6);

      ctx.beginPath();
      ctx.arc(kx + 4, ky, 13, 0, Math.PI * 2);
      ctx.fillStyle = skin;
      ctx.fill();
      _ink(ctx, 3.2);

      // Rhythmic knock impact arcs near hand peak
      const arcAlpha = (0.35 + tap * 0.65).toFixed(2);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 150, ${arcAlpha})`;
      ctx.lineWidth = 3.0;
      ctx.lineCap = "round";
      for (const r of [20, 29]) {
        ctx.beginPath();
        ctx.arc(kx + 6, ky, r, -0.55, 0.55);
        ctx.stroke();
      }
      ctx.restore();
    } else if (s === 1 && (state.action === "reach" || state.action === "point")) {
      const rx = 114 + Math.sin(t * 4.5) * 4;
      const ry = 146;
      ctx.beginPath();
      ctx.moveTo(62, 118);
      ctx.bezierCurveTo(88, 124, 100, 136, rx, ry);
      ctx.quadraticCurveTo(104, ry + 18, 86, 156);
      ctx.bezierCurveTo(74, 146, 68, 138, 58, 132);
      ctx.closePath();
      ctx.fillStyle = _shadeHex(outer, 0.88);
      ctx.fill();
      _ink(ctx, 3.6);

      ctx.beginPath();
      ctx.arc(rx + 4, ry, 13, 0, Math.PI * 2);
      ctx.fillStyle = skin;
      ctx.fill();
      _ink(ctx, 3.2);
    } else {
      ctx.beginPath();
      ctx.moveTo(s * 62, 114);
      ctx.bezierCurveTo(s * 96, 126, s * 102, 172, s * 92, 204);
      ctx.quadraticCurveTo(s * 78, 212, s * 64, 198);
      ctx.bezierCurveTo(s * 70, 168, s * 66, 146, s * 58, 132);
      ctx.closePath();
      ctx.fillStyle = _shadeHex(outer, s === 1 ? 0.84 : 0.96);
      ctx.fill();
      _ink(ctx, 3.6);

      ctx.beginPath();
      ctx.arc(s * 79, 210, 14, 0, Math.PI * 2);
      ctx.fillStyle = skin;
      ctx.fill();
      _ink(ctx, 3.2);
    }
  }

  // Short cute chibi neck bridging torso and plump chin
  ctx.beginPath();
  ctx.roundRect(-16, 76, 32, 32, 11);
  ctx.fillStyle = _shadeHex(skin, 0.86);
  ctx.fill();
  _ink(ctx, 3.2);
}

function _drawHairBack(ctx, charDef, t) {
  const hair = charDef.hair_color || "#181b22";
  const style = charDef.hair_style || "spiky_wind";

  if (style === "bob_wavy") {
    const sway = Math.sin(t * 2.0) * 3;
    ctx.beginPath();
    ctx.moveTo(-114, -18);
    ctx.bezierCurveTo(-132, 26, -130 + sway, 98, -104 + sway, 126);
    ctx.quadraticCurveTo(-68, 122, -48, 106);
    ctx.lineTo(48, 106);
    ctx.quadraticCurveTo(68, 122, 104 + sway, 126);
    ctx.bezierCurveTo(130 + sway, 98, 132, 26, 114, -18);
    ctx.arc(0, -24, 114, 0, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "long_ghost") {
    const sway = Math.sin(t * 2.2) * 6;
    ctx.beginPath();
    ctx.moveTo(-114, -18);
    ctx.bezierCurveTo(-136, 48, -138 + sway, 168, -118 + sway, 260);
    ctx.lineTo(-64, 232);
    ctx.lineTo(0, 264);
    ctx.lineTo(64, 232);
    ctx.lineTo(118 + sway, 260);
    ctx.bezierCurveTo(138 + sway, 168, 136, 48, 114, -18);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "bun_pin") {
    ctx.beginPath();
    ctx.arc(-6, -112, 32, 0, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
    ctx.beginPath(); ctx.moveTo(-48, -98); ctx.lineTo(40, -128);
    _ink(ctx, 6.5, "#754628"); _ink(ctx, 2.0, INK);
  } else if (style === "hoodie_up") {
    ctx.beginPath();
    ctx.moveTo(-124, 114);
    ctx.bezierCurveTo(-144, -10, -122, -134, 0, -138);
    ctx.bezierCurveTo(122, -134, 144, -10, 124, 114);
    ctx.closePath();
    ctx.fillStyle = charDef.outfit_color || "#161920";
    ctx.fill();
    _ink(ctx, 4.2);
  }
}

function _drawHairFront(ctx, charDef, t) {
  const hair = charDef.hair_color || "#181b22";
  const style = charDef.hair_style || "spiky_wind";

  if (style === "spiky_wind") {
    // Cute windswept spiky chibi hair sitting cleanly above brows (y <= -44)
    ctx.beginPath();
    ctx.moveTo(-114, -4);
    ctx.bezierCurveTo(-122, -68, -76, -118, -10, -120);
    ctx.lineTo(14, -136);
    ctx.lineTo(32, -114);
    ctx.lineTo(68, -128);
    ctx.bezierCurveTo(116, -98, 122, -52, 114, -4);
    ctx.quadraticCurveTo(96, -42, 68, -50);
    ctx.lineTo(38, -36);
    ctx.lineTo(18, -58);
    ctx.lineTo(-18, -34);
    ctx.lineTo(-42, -56);
    ctx.quadraticCurveTo(-88, -42, -114, -4);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "swept_mature") {
    ctx.beginPath();
    ctx.moveTo(-112, -4);
    ctx.bezierCurveTo(-118, -68, -72, -108, 0, -110);
    ctx.bezierCurveTo(72, -108, 118, -68, 112, -4);
    ctx.quadraticCurveTo(92, -48, 52, -58);
    ctx.quadraticCurveTo(0, -68, -52, -58);
    ctx.quadraticCurveTo(-92, -48, -112, -4);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
    ctx.strokeStyle = _shadeHex(hair, 1.55);
    ctx.lineWidth = 2.6;
    for (const [x0, y0, x1, y1] of [[-86, -46, -54, -76], [-68, -60, -28, -88], [56, -68, 90, -38]]) {
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
  } else if (style === "bob_wavy") {
    ctx.beginPath();
    ctx.moveTo(-112, 4);
    ctx.bezierCurveTo(-120, -66, -70, -108, 0, -108);
    ctx.bezierCurveTo(70, -108, 120, -66, 112, 4);
    ctx.quadraticCurveTo(96, -42, 58, -54);
    ctx.quadraticCurveTo(22, -42, 0, -58);
    ctx.quadraticCurveTo(-24, -42, -60, -54);
    ctx.quadraticCurveTo(-96, -42, -112, 4);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "parted_youth") {
    ctx.beginPath();
    ctx.moveTo(-112, -2);
    ctx.bezierCurveTo(-118, -68, -70, -110, 0, -108);
    ctx.bezierCurveTo(70, -108, 118, -68, 112, -2);
    ctx.quadraticCurveTo(84, -48, 52, -50);
    ctx.lineTo(18, -36);
    ctx.lineTo(6, -58);
    ctx.quadraticCurveTo(-60, -46, -112, -2);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "hoodie_up") {
    ctx.beginPath();
    ctx.moveTo(-110, 42);
    ctx.bezierCurveTo(-122, -46, -78, -110, 0, -112);
    ctx.bezierCurveTo(78, -110, 122, -46, 110, 42);
    ctx.bezierCurveTo(86, -32, 46, -68, 0, -68);
    ctx.bezierCurveTo(-46, -68, -86, -32, -110, 42);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(charDef.outfit_color || "#161920", 0.65);
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "bun_pin" || style === "slick_short" || style === "buzz_grey") {
    ctx.beginPath();
    ctx.moveTo(-111, -6);
    ctx.bezierCurveTo(-114, -66, -68, -104, 0, -104);
    ctx.bezierCurveTo(68, -104, 114, -66, 111, -6);
    ctx.quadraticCurveTo(68, -52, 0, -56);
    ctx.quadraticCurveTo(-68, -52, -111, -6);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "long_ghost") {
    const sway = Math.sin(t * 2.2) * 3;
    ctx.beginPath();
    ctx.moveTo(-112, 8);
    ctx.bezierCurveTo(-118, -66, -66, -106, 0, -106);
    ctx.bezierCurveTo(66, -106, 118, -66, 112, 8);
    ctx.quadraticCurveTo(72, -48, 30 + sway * 0.4, -20);
    ctx.quadraticCurveTo(6, -56, -14, -18);
    ctx.quadraticCurveTo(-56, -54, -80 + sway * 0.4, -20);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "conical_hat") {
    ctx.beginPath();
    ctx.moveTo(-162, -26); ctx.lineTo(0, -142); ctx.lineTo(162, -26);
    ctx.quadraticCurveTo(0, -10, -162, -26);
    ctx.closePath();
    ctx.fillStyle = "#8a7148";
    ctx.fill();
    _ink(ctx, 4.2);
  } else if (style === "curly_puff") {
    ctx.beginPath();
    ctx.moveTo(-112, -10);
    ctx.bezierCurveTo(-136, -62, -92, -126, 0, -128);
    ctx.bezierCurveTo(92, -126, 136, -62, 112, -10);
    ctx.quadraticCurveTo(64, -52, 0, -56);
    ctx.quadraticCurveTo(-64, -52, -112, -10);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 4.0);
  }
}

function _drawFaceDetails(ctx, charDef, state) {
  const feats = new Set(charDef.face_features || []);
  const skin = charDef.skin || "#c59d84";
  const expr = state.expression || "neutral";

  // Soft cute chibi cheek blush (omitted on ghostly stare)
  if (expr !== "ghost_stare") {
    ctx.fillStyle = "rgba(218, 112, 102, 0.22)";
    for (const bx of [-64, 64]) {
      ctx.beginPath();
      ctx.ellipse(bx, 34, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (feats.has("eyebags")) {
    ctx.strokeStyle = _shadeHex(skin, 0.62);
    ctx.lineWidth = 2.4;
    for (const sx of [-42, 42]) {
      ctx.beginPath();
      ctx.moveTo(sx - 16, 28); ctx.quadraticCurveTo(sx, 36, sx + 16, 28);
      ctx.stroke();
    }
  }
  if (feats.has("wrinkles")) {
    ctx.strokeStyle = _shadeHex(skin, 0.66);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-26, -34); ctx.quadraticCurveTo(0, -38, 26, -34);
    ctx.moveTo(-16, -44); ctx.quadraticCurveTo(0, -47, 16, -44);
    ctx.stroke();
  }
  if (feats.has("mustache_goatee")) {
    const hair = charDef.hair_color || "#585d66";
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-22, 46); ctx.quadraticCurveTo(0, 38, 22, 46); ctx.quadraticCurveTo(0, 49, -22, 46);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 74, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (feats.has("stubble")) {
    ctx.fillStyle = _shadeHex(skin, 0.56);
    for (let x = -34; x <= 34; x += 8) {
      for (let y = 68; y <= 84; y += 6) {
        if ((x * x) / 1100 + ((y - 76) * (y - 76)) / 140 < 1.0) {
          ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }
  if (feats.has("freckles")) {
    ctx.fillStyle = _shadeHex(skin, 0.54);
    for (const [dx, dy] of [[-58, 30], [-48, 35], [-64, 38], [58, 30], [48, 35], [64, 38]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (feats.has("scar")) {
    ctx.strokeStyle = "#62282a";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(50, -10); ctx.lineTo(68, 26); ctx.stroke();
  }
}

function _drawChibiEyesAndMouth(ctx, charDef, state, t, isBlinking) {
  const expr = state.expression || "neutral";
  const mouthOpen = Math.max(0, Math.min(1, state.mouthOpen || 0));
  const irisColor = charDef.eye_color || "#2a201b";
  const lookShift = state.facing === -1 ? -3.0 : 3.0;
  const jitter = expr === "terrified" ? Math.sin(t * 36) * 1.6 : 0;

  // Expressive chibi eyebrows
  let bLY = -24, bRY = -24, bLA = 0, bRA = 0;
  if (expr === "worried" || expr === "sigh_closed") {
    bLY = -28; bRY = -28; bLA = -0.28; bRA = 0.28;
  } else if (expr === "skeptical") {
    bLY = -32; bRY = -20; bLA = -0.14; bRA = -0.18;
  } else if (expr === "stern" || expr === "eerie_smile") {
    bLY = -20; bRY = -20; bLA = 0.30; bRA = -0.30;
  } else if (expr === "shocked" || expr === "terrified") {
    bLY = -35; bRY = -35; bLA = -0.22; bRA = 0.22;
  } else if (expr === "tired") {
    bLY = -21; bRY = -21; bLA = -0.08; bRA = 0.08;
  } else if (expr === "relieved") {
    bLY = -29; bRY = -29; bLA = -0.12; bRA = 0.12;
  }

  if (expr !== "ghost_stare") {
    for (const [bx, by, ang] of [[-42, bLY, bLA], [42, bRY, bRA]]) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-18, 1); ctx.quadraticCurveTo(0, -3, 18, 0);
      _ink(ctx, 4.4, INK);
      ctx.restore();
    }
  }

  // Large glossy dual-catchlight chibi eyes
  const closed = expr === "sigh_closed" || (isBlinking && expr !== "ghost_stare" && expr !== "terrified" && expr !== "shocked");
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 42, 4);
    if (closed) {
      ctx.beginPath();
      ctx.arc(0, -4, 16, 0.18 * Math.PI, 0.82 * Math.PI);
      _ink(ctx, 4.4, INK);
    } else if (expr === "relieved") {
      ctx.beginPath();
      ctx.arc(0, 8, 16, 1.18 * Math.PI, 1.82 * Math.PI);
      _ink(ctx, 4.4, INK);
    } else if (expr === "ghost_stare") {
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 19, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#14161e";
      ctx.fill();
      _ink(ctx, 3.6);
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#d8eeff";
      ctx.fill();
    } else {
      const hOpen =
        expr === "tired" ? 0.56
          : (expr === "skeptical" || expr === "eerie_smile") ? 0.74
            : (expr === "shocked" || expr === "terrified") ? 1.14
              : 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18.5, 20.5 * hOpen, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#f2f5f8";
      ctx.fill();

      ctx.save();
      ctx.clip();
      const irisR = (expr === "shocked" || expr === "terrified") ? 8.2 : 13.0;
      ctx.beginPath();
      ctx.arc(lookShift + jitter, jitter, irisR, 0, Math.PI * 2);
      ctx.fillStyle = irisColor;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lookShift + jitter, jitter, irisR * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      // Dual glossy chibi catchlights
      ctx.beginPath();
      ctx.arc(lookShift - 4.5, -5.0, (expr === "shocked" || expr === "terrified") ? 2.4 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lookShift + 4.0, 5.0, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Thick expressive chibi upper lash + subtle bottom edge
      ctx.beginPath();
      ctx.ellipse(0, 0, 18.5, 20.5 * hOpen, 0, Math.PI * 1.05, Math.PI * 1.95);
      _ink(ctx, 5.0, INK);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18.5, 20.5 * hOpen, 0, Math.PI * 0.1, Math.PI * 0.9);
      _ink(ctx, 2.2, INK);
    }
    ctx.restore();
  }

  // Glasses (sized for chibi eyes)
  if ((charDef.face_features || []).includes("glasses")) {
    ctx.strokeStyle = "#1a1d24";
    ctx.lineWidth = 3.2;
    for (const gx of [-42, 42]) {
      ctx.beginPath(); ctx.roundRect(gx - 22, -18, 44, 42, 10); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(20, 2); ctx.stroke();
  }

  // Cute button chibi nose
  ctx.beginPath();
  ctx.arc(0, 28, 4.5, 0.2 * Math.PI, 0.8 * Math.PI);
  _ink(ctx, 2.8, _shadeHex(charDef.skin || "#c59d84", 0.56));

  // Mouth with RMS lip-sync
  ctx.save();
  ctx.translate(0, 56);
  if (mouthOpen > 0.14) {
    const rx = 9 + mouthOpen * 9;
    const ry = 4 + mouthOpen * 11;
    ctx.beginPath();
    ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2b0f13";
    ctx.fill();
    _ink(ctx, 3.2);
    if (mouthOpen > 0.42) {
      ctx.beginPath();
      ctx.rect(-rx * 0.58, 2 - ry * 0.72, rx * 1.16, 3.5);
      ctx.fillStyle = "#f2efe9";
      ctx.fill();
    }
  } else if (expr === "sigh_closed" || expr === "shocked") {
    ctx.beginPath();
    ctx.ellipse(0, 2, 6, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2b0f13";
    ctx.fill();
    _ink(ctx, 3.0);
  } else if (expr === "eerie_smile") {
    ctx.beginPath();
    ctx.moveTo(-24, -1); ctx.quadraticCurveTo(0, 19, 24, -1); ctx.quadraticCurveTo(0, 10, -24, -1);
    ctx.closePath();
    ctx.fillStyle = "#f2efe9";
    ctx.fill();
    _ink(ctx, 3.2);
  } else if (expr === "terrified") {
    ctx.beginPath();
    ctx.ellipse(0, 4, 16, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2b0f13";
    ctx.fill();
    _ink(ctx, 3.4);
  } else if (expr === "relieved") {
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, 10, 14, 0); _ink(ctx, 3.4);
  } else if (expr === "worried" || expr === "stern") {
    ctx.beginPath(); ctx.moveTo(-13, 5); ctx.quadraticCurveTo(0, -3, 13, 5); _ink(ctx, 3.4);
  } else {
    ctx.beginPath(); ctx.moveTo(-11, 2); ctx.quadraticCurveTo(0, 5, 11, 2); _ink(ctx, 3.2);
  }
  ctx.restore();

  // Animated cold sweat drop
  if (expr === "worried" || expr === "shocked" || expr === "terrified") {
    const d = (t * 18) % 24;
    ctx.save();
    ctx.translate(82, -20 + d * 0.4);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(7, 2, 0, 10);
    ctx.quadraticCurveTo(-7, 2, 0, -10);
    ctx.closePath();
    ctx.fillStyle = "#a6dbfa";
    ctx.fill();
    _ink(ctx, 2.2);
    ctx.restore();
  }
}

function _drawProp(ctx, propName, t) {
  if (!propName) return;
  if (propName === "radio") {
    ctx.save();
    ctx.translate(90, 184);
    ctx.rotate(-0.14);
    ctx.beginPath(); ctx.moveTo(10, -36); ctx.lineTo(10, -84); _ink(ctx, 5.5, "#1c2028");
    ctx.beginPath(); ctx.roundRect(-17, -38, 36, 68, 7); ctx.fillStyle = "#222730"; ctx.fill(); _ink(ctx, 3.2);
    ctx.fillStyle = "#363e4a"; ctx.fillRect(-9, -26, 22, 16);
    const ledOn = Math.sin(t * 7.5) > -0.2;
    ctx.beginPath(); ctx.arc(-8, -32, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = ledOn ? "#ff4040" : "#551818"; ctx.fill();
    ctx.restore();
  } else if (propName === "lantern") {
    const sw = Math.sin(t * 2.4) * 0.08;
    ctx.save();
    ctx.translate(-82, 206);
    ctx.rotate(sw);
    const glow = ctx.createRadialGradient(0, 40, 6, 0, 40, 118);
    glow.addColorStop(0, "rgba(255, 206, 102, 0.72)");
    glow.addColorStop(0.45, "rgba(255, 160, 62, 0.24)");
    glow.addColorStop(1, "rgba(255, 140, 40, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 40, 118, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 11, 14, Math.PI, 0); _ink(ctx, 2.8);
    ctx.beginPath(); ctx.roundRect(-14, 18, 28, 38, 7); ctx.fillStyle = "#ffcb6b"; ctx.fill(); _ink(ctx, 3.0);
    ctx.beginPath(); ctx.roundRect(-18, 12, 36, 7, 3); ctx.roundRect(-18, 53, 36, 7, 3);
    ctx.fillStyle = "#3a3128"; ctx.fill(); _ink(ctx, 2.6);
    ctx.restore();
  } else if (propName === "umbrella") {
    ctx.save();
    ctx.translate(88, 204);
    ctx.rotate(0.14);
    ctx.beginPath(); ctx.moveTo(-8, -50); ctx.lineTo(8, -50); ctx.lineTo(5, 92); ctx.lineTo(-5, 92); ctx.closePath();
    ctx.fillStyle = "#263242"; ctx.fill(); _ink(ctx, 3.2);
    ctx.beginPath(); ctx.arc(-7, -52, 10, Math.PI, 0); _ink(ctx, 5.0, "#5c3d28");
    ctx.restore();
  } else if (propName === "flashlight") {
    ctx.save();
    ctx.translate(86, 208);
    ctx.rotate(-0.26);
    const beam = ctx.createLinearGradient(12, 0, 240, 0);
    beam.addColorStop(0, "rgba(255, 244, 195, 0.40)");
    beam.addColorStop(1, "rgba(255, 244, 195, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(240, -70); ctx.lineTo(240, 70); ctx.lineTo(12, 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-28, -8, 40, 15, 5); ctx.fillStyle = "#262d36"; ctx.fill(); _ink(ctx, 2.8);
    ctx.restore();
  } else if (propName === "shovel") {
    ctx.save();
    ctx.translate(120, 152);
    ctx.rotate(0.14);
    ctx.beginPath(); ctx.roundRect(-5, -72, 10, 195, 5); ctx.fillStyle = "#68482f"; ctx.fill(); _ink(ctx, 3.2);
    ctx.beginPath(); ctx.moveTo(-22, -120); ctx.lineTo(22, -120); ctx.lineTo(18, -70); ctx.quadraticCurveTo(0, -60, -18, -70); ctx.closePath();
    ctx.fillStyle = "#3a4552"; ctx.fill(); _ink(ctx, 3.4);
    ctx.restore();
  } else if (propName === "notebook") {
    ctx.save(); ctx.translate(-82, 204); ctx.rotate(-0.12);
    ctx.beginPath(); ctx.roundRect(-18, -22, 36, 44, 4); ctx.fillStyle = "#4d3528"; ctx.fill(); _ink(ctx, 3.0);
    ctx.restore();
  } else if (propName === "cane") {
    ctx.save(); ctx.translate(-88, 202);
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 98); _ink(ctx, 7.0, "#5c3d28"); _ink(ctx, 2.6, INK);
    ctx.restore();
  } else if (propName === "incense") {
    ctx.save(); ctx.translate(-82, 196); ctx.rotate(-0.15);
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(dx, 24); ctx.lineTo(dx, -40); _ink(ctx, 2.8, "#7e5e44");
      ctx.beginPath(); ctx.arc(dx, -42, 3, 0, Math.PI * 2); ctx.fillStyle = "#ff5b28"; ctx.fill();
    }
    ctx.restore();
  }
}

function _drawWetDripping(ctx, t) {
  // Subtle wet highlights on hair crown and coat shoulders
  ctx.save();
  ctx.strokeStyle = "rgba(182, 224, 255, 0.36)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, -28, 102, Math.PI * 1.15, Math.PI * 1.48);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-44, 120, 26, Math.PI * 1.1, Math.PI * 1.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(44, 120, 26, Math.PI * 1.35, Math.PI * 1.9);
  ctx.stroke();

  // Animated water droplets dripping steadily downward from soaked sleeves & coat hem
  const drops = [
    [-82, 216, 0.0],
    [-48, 240, 0.34],
    [-16, 244, 0.68],
    [18, 242, 0.22],
    [52, 238, 0.56],
    [82, 214, 0.84],
  ];
  for (const [dx, baseY, offset] of drops) {
    const cycle = (t * 0.95 + offset) % 1.0;
    const dy = baseY + cycle * (304 - baseY);
    const alpha = Math.sin(cycle * Math.PI) * 0.85;
    ctx.fillStyle = `rgba(170, 222, 255, ${alpha.toFixed(2)})`;
    ctx.strokeStyle = `rgba(18, 26, 38, ${(alpha * 0.7).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 7);
    ctx.quadraticCurveTo(dx + 4.5, dy + 2, dx, dy + 7);
    ctx.quadraticCurveTo(dx - 4.5, dy + 2, dx, dy - 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function _renderCharacterLocal(ctx, charDef, state, t) {
  const skin = charDef.skin || "#c59d84";
  const isBlinking = (t % 3.5) > 3.34;

  _drawHairBack(ctx, charDef, t);
  _drawChibiBody(ctx, charDef, state, t);

  // Cute rounded chibi ears
  for (const ex of [-114, 114]) {
    ctx.beginPath();
    ctx.ellipse(ex, 12, 13, 19, 0, 0, Math.PI * 2);
    ctx.fillStyle = _shadeHex(skin, 0.92);
    ctx.fill();
    _ink(ctx, 3.6);
  }

  // Plump chibi head + soft cel-shaded crescent shadow
  _traceChibiHead(ctx);
  ctx.fillStyle = skin;
  ctx.fill();

  ctx.save();
  _traceChibiHead(ctx);
  ctx.clip();
  ctx.fillStyle = "rgba(8, 12, 22, 0.18)";
  ctx.beginPath();
  ctx.moveTo(46, -100);
  ctx.bezierCurveTo(122, -60, 124, 52, 34, 100);
  ctx.lineTo(130, 100);
  ctx.lineTo(130, -100);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  _traceChibiHead(ctx);
  _ink(ctx, 4.2);

  _drawFaceDetails(ctx, charDef, state);
  _drawChibiEyesAndMouth(ctx, charDef, state, t, isBlinking);
  _drawHairFront(ctx, charDef, t);
  _drawProp(ctx, charDef.prop, t);
  if (state.wet) {
    _drawWetDripping(ctx, t);
  }
}

/**
 * Draw Original Expressive Chibi Character anchored at head center (state.x, state.y).
 * Uses directional scene-colored rim light instead of a white sticker outline.
 */
export function drawCharacter(ctx, charDef, state, t) {
  const sW = 500;
  const sH = 640;
  const headOriginY = 225;
  const { sc, sctx, rc, rctx } = _getCanvases(sW, sH);

  sctx.save();
  sctx.translate(sW * 0.5, headOriginY);
  _renderCharacterLocal(sctx, charDef, state, t);
  sctx.restore();

  const rimColor = state.rimColor || "rgba(170, 210, 245, 0.44)";
  rctx.drawImage(sc, 0, 0);
  rctx.globalCompositeOperation = "source-in";
  rctx.fillStyle = rimColor;
  rctx.fillRect(0, 0, sW, sH);
  rctx.globalCompositeOperation = "source-over";

  const action = state.action || "idle";
  const breathY = Math.sin(t * 2.2 + (state.phase || 0)) * 3.0;
  let walkBob = 0;
  let tilt = 0;
  let shakeX = 0;
  if (action === "walk") {
    walkBob = Math.abs(Math.sin(t * 6.4)) * -8.5;
    tilt = Math.sin(t * 3.2) * 0.032;
  } else if (action === "tremble") {
    shakeX = Math.sin(t * 42.0) * 3.2;
  } else if (action === "lean_in") {
    tilt = 0.055 * (state.facing || 1);
  } else if (action === "look_around") {
    tilt = Math.sin(t * 1.4) * 0.038;
  }

  const charScale = (charDef.scale || 1.0) * (state.scale || 1.0);
  const facing = state.facing === -1 ? -1 : 1;

  ctx.save();
  ctx.translate(state.x + shakeX, state.y + breathY + walkBob);
  ctx.rotate(tilt);
  ctx.scale(charScale * facing, charScale);

  // Subtle single-side scene-tinted rim light
  ctx.save();
  if (state.dimmed) ctx.globalAlpha = 0.55;
  ctx.drawImage(rc, -sW * 0.5 - 4.5 * facing, -headOriginY - 2.5);
  ctx.restore();

  // Main chibi character composite
  ctx.save();
  if (state.dimmed) {
    ctx.filter = "brightness(0.72)";
  }
  ctx.drawImage(sc, -sW * 0.5, -headOriginY);
  ctx.restore();

  ctx.restore();
}
