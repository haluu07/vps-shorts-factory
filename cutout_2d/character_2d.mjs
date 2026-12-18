/**
 * Original Graphic-Novel / Shadow-Noir 2D Cutout Character Engine (v6.1)
 * Distinct sculpted oval-jaw proportions, articulated shoulders & sleeves,
 * directional cel-shaded lighting + scene-tinted rim light (NO chibi sticker look),
 * sharp almond comic eyes, modular Character DNA, RMS lip-sync, and 11 expressions.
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
]);

const INK = "#101218";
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

function _ink(ctx, w = 3.8, color = INK) {
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
}

function _traceSculptedHead(ctx) {
  // Adult/teen comic-noir oval cranium tapering cleanly to cheekbones & sculpted chin
  ctx.beginPath();
  ctx.moveTo(0, -106);
  ctx.bezierCurveTo(64, -106, 86, -64, 83, -12);
  ctx.bezierCurveTo(81, 32, 66, 68, 44, 88);
  ctx.quadraticCurveTo(20, 106, 0, 107);
  ctx.quadraticCurveTo(-20, 106, -44, 88);
  ctx.bezierCurveTo(-66, 68, -81, 32, -83, -12);
  ctx.bezierCurveTo(-86, -64, -64, -106, 0, -106);
  ctx.closePath();
}

function _drawArticulatedBody(ctx, charDef) {
  const style = charDef.outfit_style || "ranger_jacket";
  const outer = charDef.outfit_color || "#2a3b30";
  const inner = charDef.inner_color || "#c2bdb2";
  const accent = charDef.accent_color || "#18211c";
  const skin = charDef.skin || "#b89078";

  // Left & Right articulated sleeves + upper arms angled naturally outward then down
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 76, 128);
    ctx.bezierCurveTo(s * 124, 134, s * 138, 186, s * 136, 290);
    ctx.lineTo(s * 132, 490);
    ctx.lineTo(s * 84, 490);
    ctx.lineTo(s * 86, 232);
    ctx.lineTo(s * 72, 168);
    ctx.closePath();
    ctx.fillStyle = s === 1 ? _shadeHex(outer, 0.80) : outer;
    ctx.fill();
    _ink(ctx, 3.8);

    // Shoulder seam detail
    ctx.beginPath();
    ctx.moveTo(s * 84, 132);
    ctx.quadraticCurveTo(s * 96, 178, s * 88, 224);
    _ink(ctx, 2.4, _shadeHex(outer, 0.55));
  }

  // Main torso block
  ctx.beginPath();
  ctx.moveTo(-88, 134);
  ctx.quadraticCurveTo(-52, 114, 0, 114);
  ctx.quadraticCurveTo(52, 114, 88, 134);
  ctx.bezierCurveTo(96, 210, 92, 340, 90, 490);
  ctx.lineTo(-90, 490);
  ctx.bezierCurveTo(-92, 340, -96, 210, -88, 134);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.fill();
  _ink(ctx, 4.0);

  // Outfit-specific structure
  if (style === "ranger_jacket") {
    // Inner dark shirt V + utility flap pockets + shoulder epaulettes
    ctx.beginPath();
    ctx.moveTo(-26, 114);
    ctx.lineTo(0, 172);
    ctx.lineTo(26, 114);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _ink(ctx, 3.0);

    // Center storm placket + metallic snaps
    ctx.beginPath();
    ctx.moveTo(0, 172);
    ctx.lineTo(0, 490);
    _ink(ctx, 3.2, _shadeHex(outer, 0.55));

    // Twin structured chest pockets
    for (const px of [-58, 18]) {
      ctx.beginPath();
      ctx.roundRect(px, 218, 40, 48, 4);
      ctx.fillStyle = _shadeHex(outer, 0.88);
      ctx.fill();
      _ink(ctx, 2.6);
      ctx.beginPath();
      ctx.moveTo(px, 232);
      ctx.lineTo(px + 20, 240);
      ctx.lineTo(px + 40, 232);
      _ink(ctx, 2.4);
    }
    // High folded collar + epaulettes
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 24, 114);
      ctx.lineTo(s * 48, 146);
      ctx.lineTo(s * 14, 170);
      ctx.lineTo(s * 26, 114);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      _ink(ctx, 2.8);

      ctx.beginPath();
      ctx.roundRect(s === -1 ? -86 : 48, 118, 38, 12, 3);
      ctx.fillStyle = accent;
      ctx.fill();
      _ink(ctx, 2.4);
    }
  } else if (style === "flannel_vest") {
    // Collared long-sleeve shirt visible underneath a warm utility canvas vest
    ctx.beginPath();
    ctx.moveTo(-36, 114);
    ctx.lineTo(-32, 490);
    ctx.lineTo(32, 490);
    ctx.lineTo(36, 114);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _ink(ctx, 3.0);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 26, 114);
      ctx.lineTo(s * 44, 152);
      ctx.lineTo(s * 14, 156);
      ctx.closePath();
      ctx.fillStyle = _shadeHex(inner, 0.90);
      ctx.fill();
      _ink(ctx, 2.6);
    }
    // Vest zippers & lower pockets
    ctx.beginPath();
    ctx.moveTo(-36, 116); ctx.lineTo(-32, 490);
    ctx.moveTo(36, 116); ctx.lineTo(32, 490);
    _ink(ctx, 3.2);
  } else if (style === "coat_scarf") {
    // Trench / wool winter coat + layered wrapped neck scarf
    ctx.beginPath();
    ctx.moveTo(-22, 178);
    ctx.lineTo(-14, 490);
    ctx.lineTo(14, 490);
    ctx.lineTo(22, 178);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(outer, 0.72);
    ctx.fill();
    _ink(ctx, 2.8);
    // Draped wool scarf around collar & chest
    ctx.beginPath();
    ctx.roundRect(-48, 108, 96, 46, 18);
    ctx.fillStyle = accent;
    ctx.fill();
    _ink(ctx, 3.4);
    ctx.beginPath();
    ctx.roundRect(8, 138, 32, 136, 8);
    ctx.fillStyle = _shadeHex(accent, 0.92);
    ctx.fill();
    _ink(ctx, 3.2);
  } else if (style === "open_jacket") {
    ctx.beginPath();
    ctx.moveTo(-34, 114);
    ctx.lineTo(-38, 490);
    ctx.lineTo(38, 490);
    ctx.lineTo(34, 114);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _ink(ctx, 3.0);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 30, 114);
      ctx.lineTo(s * 54, 158);
      ctx.lineTo(s * 36, 224);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      _ink(ctx, 2.8);
    }
  } else if (style === "ao_ba_ba") {
    ctx.beginPath();
    ctx.moveTo(-20, 116);
    ctx.lineTo(26, 152);
    ctx.lineTo(16, 490);
    _ink(ctx, 3.0);
    ctx.fillStyle = accent;
    for (const by of [166, 214, 262]) {
      ctx.beginPath();
      ctx.arc(20, by, 4, 0, Math.PI * 2);
      ctx.fill();
      _ink(ctx, 1.8);
    }
  } else if (style === "dark_shirt_buttons") {
    ctx.beginPath();
    ctx.moveTo(-24, 114); ctx.lineTo(0, 146); ctx.lineTo(24, 114);
    _ink(ctx, 3.0);
    ctx.beginPath();
    ctx.moveTo(0, 146); ctx.lineTo(0, 490);
    _ink(ctx, 2.8, _shadeHex(outer, 0.55));
  } else if (style === "raincoat") {
    // High protective slick collar + vertical storm seam
    ctx.beginPath();
    ctx.moveTo(-54, 96);
    ctx.lineTo(-42, 154);
    ctx.lineTo(42, 154);
    ctx.lineTo(54, 96);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(outer, 0.80);
    ctx.fill();
    _ink(ctx, 3.4);
  } else if (style === "shroud_robe") {
    ctx.beginPath();
    ctx.moveTo(-34, 116); ctx.lineTo(22, 220); ctx.lineTo(12, 490);
    _ink(ctx, 3.2, _shadeHex(outer, 0.6));
  }

  // Sculpted neck + collarbone shadow bridging torso and jaw cleanly
  ctx.beginPath();
  ctx.moveTo(-24, 86);
  ctx.lineTo(-28, 128);
  ctx.quadraticCurveTo(0, 146, 28, 128);
  ctx.lineTo(24, 86);
  ctx.closePath();
  ctx.fillStyle = _shadeHex(skin, 0.82);
  ctx.fill();
  _ink(ctx, 3.4);
}

function _drawHairBack(ctx, charDef, t) {
  const hair = charDef.hair_color || "#181b22";
  const style = charDef.hair_style || "spiky_wind";

  if (style === "bob_wavy") {
    const sway = Math.sin(t * 2.0) * 3;
    ctx.beginPath();
    ctx.moveTo(-88, -32);
    ctx.bezierCurveTo(-110, 20, -112 + sway, 98, -88 + sway, 132);
    ctx.quadraticCurveTo(-56, 126, -42, 114);
    ctx.lineTo(42, 114);
    ctx.quadraticCurveTo(56, 126, 88 + sway, 132);
    ctx.bezierCurveTo(112 + sway, 98, 110, 20, 88, -32);
    ctx.arc(0, -34, 88, 0, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "long_ghost") {
    const sway = Math.sin(t * 2.2) * 6;
    ctx.beginPath();
    ctx.moveTo(-90, -30);
    ctx.bezierCurveTo(-118, 45, -124 + sway, 165, -104 + sway, 270);
    ctx.lineTo(-56, 240);
    ctx.lineTo(0, 275);
    ctx.lineTo(56, 240);
    ctx.lineTo(104 + sway, 270);
    ctx.bezierCurveTo(124 + sway, 165, 118, 45, 90, -30);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "bun_pin") {
    ctx.beginPath();
    ctx.arc(-6, -120, 28, 0, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.6);
    ctx.beginPath();
    ctx.moveTo(-44, -106);
    ctx.lineTo(36, -134);
    _ink(ctx, 6.0, "#754628");
    _ink(ctx, 2.0, INK);
  } else if (style === "hoodie_up") {
    ctx.beginPath();
    ctx.moveTo(-102, 124);
    ctx.bezierCurveTo(-124, -12, -102, -148, 0, -152);
    ctx.bezierCurveTo(102, -148, 124, -12, 102, 124);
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
    // Windswept angled graphic-novel locks keeping forehead/brows cleanly visible
    ctx.beginPath();
    ctx.moveTo(-86, -8);
    ctx.bezierCurveTo(-96, -74, -64, -128, -8, -132);
    ctx.lineTo(14, -146);
    ctx.lineTo(28, -126);
    ctx.lineTo(58, -138);
    ctx.bezierCurveTo(96, -106, 98, -56, 86, -6);
    ctx.quadraticCurveTo(72, -46, 52, -56);
    ctx.lineTo(28, -42);
    ctx.lineTo(14, -64);
    ctx.lineTo(-18, -40);
    ctx.lineTo(-36, -62);
    ctx.quadraticCurveTo(-70, -44, -86, -8);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "swept_mature") {
    // Swept-back silver-streaked mature hair (like Chu Nam)
    ctx.beginPath();
    ctx.moveTo(-86, -8);
    ctx.bezierCurveTo(-94, -76, -58, -120, 0, -122);
    ctx.bezierCurveTo(60, -120, 94, -76, 86, -8);
    ctx.quadraticCurveTo(72, -56, 42, -66);
    ctx.quadraticCurveTo(6, -78, -40, -64);
    ctx.quadraticCurveTo(-72, -54, -86, -8);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
    // Silver temple streaks
    ctx.strokeStyle = _shadeHex(hair, 1.55);
    ctx.lineWidth = 2.6;
    for (const [x0, y0, x1, y1] of [[-70, -56, -42, -88], [-58, -68, -22, -98], [50, -76, 74, -46]]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  } else if (style === "bob_wavy") {
    // Clean parted bangs framing face cleanly above eyebrows
    ctx.beginPath();
    ctx.moveTo(-86, 4);
    ctx.bezierCurveTo(-96, -74, -56, -118, 0, -118);
    ctx.bezierCurveTo(56, -118, 96, -74, 86, 4);
    ctx.quadraticCurveTo(78, -48, 48, -62);
    ctx.quadraticCurveTo(18, -50, -2, -66);
    ctx.quadraticCurveTo(-24, -48, -52, -62);
    ctx.quadraticCurveTo(-78, -46, -86, 4);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "parted_youth") {
    ctx.beginPath();
    ctx.moveTo(-86, -6);
    ctx.bezierCurveTo(-94, -76, -54, -120, 0, -118);
    ctx.bezierCurveTo(56, -118, 94, -76, 86, -6);
    ctx.quadraticCurveTo(68, -54, 42, -56);
    ctx.lineTo(14, -42);
    ctx.lineTo(4, -64);
    ctx.quadraticCurveTo(-48, -52, -86, -6);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "hoodie_up") {
    ctx.beginPath();
    ctx.moveTo(-86, 46);
    ctx.bezierCurveTo(-98, -52, -62, -124, 0, -126);
    ctx.bezierCurveTo(62, -124, 98, -52, 86, 46);
    ctx.bezierCurveTo(68, -36, 36, -78, 0, -78);
    ctx.bezierCurveTo(-36, -78, -68, -36, -86, 46);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(charDef.outfit_color || "#161920", 0.65);
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "bun_pin" || style === "slick_short" || style === "buzz_grey") {
    ctx.beginPath();
    ctx.moveTo(-85, -10);
    ctx.bezierCurveTo(-88, -74, -52, -114, 0, -114);
    ctx.bezierCurveTo(52, -114, 88, -74, 85, -10);
    ctx.quadraticCurveTo(52, -58, 0, -64);
    ctx.quadraticCurveTo(-52, -58, -85, -10);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "long_ghost") {
    const sway = Math.sin(t * 2.2) * 3;
    ctx.beginPath();
    ctx.moveTo(-86, 10);
    ctx.bezierCurveTo(-92, -74, -50, -116, 0, -116);
    ctx.bezierCurveTo(50, -116, 92, -74, 86, 10);
    ctx.quadraticCurveTo(56, -54, 24 + sway * 0.4, -22);
    ctx.quadraticCurveTo(4, -64, -14, -20);
    ctx.quadraticCurveTo(-44, -60, -64 + sway * 0.4, -24);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  } else if (style === "conical_hat") {
    ctx.beginPath();
    ctx.moveTo(-144, -34);
    ctx.lineTo(0, -152);
    ctx.lineTo(144, -34);
    ctx.quadraticCurveTo(0, -18, -144, -34);
    ctx.closePath();
    ctx.fillStyle = "#8a7148";
    ctx.fill();
    _ink(ctx, 4.0);
  } else if (style === "curly_puff") {
    ctx.beginPath();
    ctx.moveTo(-86, -18);
    ctx.bezierCurveTo(-108, -68, -72, -138, 0, -140);
    ctx.bezierCurveTo(72, -138, 108, -68, 86, -18);
    ctx.quadraticCurveTo(50, -56, 0, -60);
    ctx.quadraticCurveTo(-50, -56, -86, -18);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _ink(ctx, 3.8);
  }
}

function _drawFaceDetails(ctx, charDef) {
  const feats = new Set(charDef.face_features || []);
  const skin = charDef.skin || "#b89078";

  if (feats.has("eyebags")) {
    ctx.strokeStyle = _shadeHex(skin, 0.62);
    ctx.lineWidth = 2.2;
    for (const sx of [-32, 32]) {
      ctx.beginPath();
      ctx.moveTo(sx - 12, 16);
      ctx.quadraticCurveTo(sx, 23, sx + 12, 16);
      ctx.stroke();
    }
  }
  if (feats.has("wrinkles")) {
    ctx.strokeStyle = _shadeHex(skin, 0.66);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-22, -40); ctx.quadraticCurveTo(0, -43, 22, -40);
    ctx.moveTo(-14, -49); ctx.quadraticCurveTo(0, -52, 14, -49);
    ctx.stroke();
  }
  if (feats.has("mustache_goatee")) {
    const hair = charDef.hair_color || "#3a3e46";
    ctx.fillStyle = hair;
    // Trimmed mustache + chin tuft
    ctx.beginPath();
    ctx.moveTo(-18, 49);
    ctx.quadraticCurveTo(0, 42, 18, 49);
    ctx.quadraticCurveTo(0, 52, -18, 49);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 82, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (feats.has("stubble")) {
    ctx.fillStyle = _shadeHex(skin, 0.56);
    for (let x = -28; x <= 28; x += 7) {
      for (let y = 74; y <= 92; y += 6) {
        if ((x * x) / 900 + ((y - 82) * (y - 82)) / 150 < 1.0) {
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  if (feats.has("freckles")) {
    ctx.fillStyle = _shadeHex(skin, 0.54);
    for (const [dx, dy] of [[-46, 22], [-38, 26], [-50, 29], [46, 22], [38, 26], [50, 29]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (feats.has("scar")) {
    ctx.strokeStyle = "#62282a";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(38, -14);
    ctx.lineTo(52, 22);
    ctx.stroke();
  }
}

function _drawComicEyesAndMouth(ctx, charDef, state, t, isBlinking) {
  const expr = state.expression || "neutral";
  const mouthOpen = Math.max(0, Math.min(1, state.mouthOpen || 0));
  const irisColor = charDef.eye_color || "#2a201b";
  const lookShift = state.facing === -1 ? -2.5 : 2.5;
  const jitter = expr === "terrified" ? Math.sin(t * 36) * 1.4 : 0;

  // Expressive sculpted brows
  let bLY = -16, bRY = -16, bLA = 0, bRA = 0;
  if (expr === "worried" || expr === "sigh_closed") {
    bLY = -20; bRY = -20; bLA = -0.26; bRA = 0.26;
  } else if (expr === "skeptical") {
    bLY = -25; bRY = -13; bLA = -0.14; bRA = -0.16;
  } else if (expr === "stern" || expr === "eerie_smile") {
    bLY = -13; bRY = -13; bLA = 0.28; bRA = -0.28;
  } else if (expr === "shocked" || expr === "terrified") {
    bLY = -28; bRY = -28; bLA = -0.22; bRA = 0.22;
  } else if (expr === "tired") {
    bLY = -14; bRY = -14; bLA = -0.08; bRA = 0.08;
  } else if (expr === "relieved") {
    bLY = -21; bRY = -21; bLA = -0.10; bRA = 0.10;
  }

  if (expr !== "ghost_stare") {
    for (const [bx, by, ang] of [[-32, bLY, bLA], [32, bRY, bRA]]) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-15, 1);
      ctx.quadraticCurveTo(0, -3, 15, 0);
      _ink(ctx, 4.2, INK);
      ctx.restore();
    }
  }

  // Sharp almond graphic-novel eyes
  const closed = expr === "sigh_closed" || (isBlinking && expr !== "ghost_stare" && expr !== "terrified" && expr !== "shocked");
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 32, 0);
    if (closed) {
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, 8, 14, 0);
      _ink(ctx, 3.8, INK);
    } else if (expr === "relieved") {
      ctx.beginPath();
      ctx.moveTo(-13, 3);
      ctx.quadraticCurveTo(0, -7, 13, 3);
      _ink(ctx, 3.6, INK);
    } else if (expr === "ghost_stare") {
      // Deep shadowed sockets + pale glowing pinpoints
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.quadraticCurveTo(0, -14, 16, 0);
      ctx.quadraticCurveTo(0, 14, -16, 0);
      ctx.closePath();
      ctx.fillStyle = "#14161e";
      ctx.fill();
      _ink(ctx, 3.0);
      ctx.beginPath();
      ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = "#dbeeff";
      ctx.fill();
    } else {
      const hOpen =
        expr === "tired" ? 0.52
          : (expr === "skeptical" || expr === "eerie_smile") ? 0.72
            : (expr === "shocked" || expr === "terrified") ? 1.28
              : 0.96;
      ctx.beginPath();
      ctx.moveTo(-15, 1);
      ctx.quadraticCurveTo(0, -13 * hOpen, 15, 1);
      ctx.quadraticCurveTo(0, 11 * hOpen, -15, 1);
      ctx.closePath();
      ctx.fillStyle = "#eceff3";
      ctx.fill();

      // Clip iris + pupil inside almond aperture
      ctx.save();
      ctx.clip();
      const pupilR = (expr === "shocked" || expr === "terrified") ? 4.2 : 6.8;
      ctx.beginPath();
      ctx.arc(lookShift + jitter, jitter, pupilR + 2.2, 0, Math.PI * 2);
      ctx.fillStyle = irisColor;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lookShift + jitter, jitter, pupilR * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lookShift - 2.2, -2.6, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();

      // Crisp thick upper lash line & finer lower rim
      ctx.beginPath();
      ctx.moveTo(-16, 1);
      ctx.quadraticCurveTo(0, -13 * hOpen, 16, 1);
      _ink(ctx, 4.0, INK);
      ctx.beginPath();
      ctx.moveTo(-13, 2);
      ctx.quadraticCurveTo(0, 11 * hOpen, 13, 2);
      _ink(ctx, 1.8, INK);
    }
    ctx.restore();
  }

  // Glasses (thin wireframe frames)
  if ((charDef.face_features || []).includes("glasses")) {
    ctx.strokeStyle = "#1a1d24";
    ctx.lineWidth = 2.8;
    for (const gx of [-32, 32]) {
      ctx.beginPath();
      ctx.roundRect(gx - 18, -14, 36, 28, 6);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-14, -1); ctx.lineTo(14, -1);
    ctx.stroke();
  }

  // Sculpted angular nose bridge + shadow tip
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(-4, 32);
  ctx.lineTo(7, 35);
  _ink(ctx, 2.6, _shadeHex(charDef.skin || "#b89078", 0.56));

  // Mouth with RMS lip-sync
  ctx.save();
  ctx.translate(0, 62);
  if (mouthOpen > 0.14) {
    const rx = 9 + mouthOpen * 8;
    const ry = 4 + mouthOpen * 10;
    ctx.beginPath();
    ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#290e12";
    ctx.fill();
    _ink(ctx, 3.0);
    if (mouthOpen > 0.42) {
      ctx.beginPath();
      ctx.rect(-rx * 0.6, 2 - ry * 0.72, rx * 1.2, 3.2);
      ctx.fillStyle = "#eceae4";
      ctx.fill();
    }
  } else if (expr === "sigh_closed" || expr === "shocked") {
    ctx.beginPath();
    ctx.ellipse(0, 2, 6, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#290e12";
    ctx.fill();
    _ink(ctx, 2.8);
  } else if (expr === "eerie_smile") {
    ctx.beginPath();
    ctx.moveTo(-22, -1);
    ctx.quadraticCurveTo(0, 17, 22, -1);
    ctx.quadraticCurveTo(0, 9, -22, -1);
    ctx.closePath();
    ctx.fillStyle = "#eceae4";
    ctx.fill();
    _ink(ctx, 3.0);
  } else if (expr === "terrified") {
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#290e12";
    ctx.fill();
    _ink(ctx, 3.2);
  } else if (expr === "relieved") {
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.quadraticCurveTo(0, 8, 13, 0);
    _ink(ctx, 3.2);
  } else if (expr === "worried" || expr === "stern") {
    ctx.beginPath();
    ctx.moveTo(-13, 4);
    ctx.quadraticCurveTo(0, -3, 13, 4);
    _ink(ctx, 3.2);
  } else {
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.quadraticCurveTo(0, 3, 12, 1);
    _ink(ctx, 3.0);
  }
  ctx.restore();

  // Animated cold sweat drop
  if (expr === "worried" || expr === "shocked" || expr === "terrified") {
    const d = (t * 18) % 24;
    ctx.save();
    ctx.translate(64, -22 + d * 0.4);
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(6, 2, 0, 9);
    ctx.quadraticCurveTo(-6, 2, 0, -9);
    ctx.closePath();
    ctx.fillStyle = "#a6dbfa";
    ctx.fill();
    _ink(ctx, 2.0);
    ctx.restore();
  }
}

function _drawProp(ctx, propName, t) {
  if (!propName) return;
  if (propName === "radio") {
    // Forestry walkie-talkie held neatly at right shoulder/hand side with blinking LED
    ctx.save();
    ctx.translate(106, 206);
    ctx.rotate(-0.14);
    // Antenna
    ctx.beginPath();
    ctx.moveTo(10, -46); ctx.lineTo(10, -102);
    _ink(ctx, 6.0, "#1c2028");
    // Radio body
    ctx.beginPath();
    ctx.roundRect(-20, -48, 44, 88, 7);
    ctx.fillStyle = "#222730";
    ctx.fill();
    _ink(ctx, 3.4);
    // Speaker grill + blinking red LED
    ctx.fillStyle = "#363e4a";
    ctx.fillRect(-12, -32, 28, 22);
    const ledOn = Math.sin(t * 7.5) > -0.2;
    ctx.beginPath();
    ctx.arc(-10, -40, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = ledOn ? "#ff4040" : "#551818";
    ctx.fill();
    ctx.restore();
  } else if (propName === "lantern") {
    const sw = Math.sin(t * 2.4) * 0.08;
    ctx.save();
    ctx.translate(-112, 178);
    ctx.rotate(sw);
    const glow = ctx.createRadialGradient(0, 48, 6, 0, 48, 128);
    glow.addColorStop(0, "rgba(255, 206, 102, 0.72)");
    glow.addColorStop(0.45, "rgba(255, 160, 62, 0.24)");
    glow.addColorStop(1, "rgba(255, 140, 40, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 48, 128, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 12, 16, Math.PI, 0);
    _ink(ctx, 3.0);
    ctx.beginPath();
    ctx.roundRect(-16, 20, 32, 46, 8);
    ctx.fillStyle = "#ffcb6b";
    ctx.fill();
    _ink(ctx, 3.2);
    ctx.beginPath();
    ctx.roundRect(-20, 14, 40, 9, 3);
    ctx.roundRect(-20, 62, 40, 9, 3);
    ctx.fillStyle = "#3a3128";
    ctx.fill();
    _ink(ctx, 2.8);
    ctx.restore();
  } else if (propName === "flashlight") {
    ctx.save();
    ctx.translate(108, 224);
    ctx.rotate(-0.28);
    const beam = ctx.createLinearGradient(12, 0, 260, 0);
    beam.addColorStop(0, "rgba(255, 244, 195, 0.40)");
    beam.addColorStop(1, "rgba(255, 244, 195, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(12, -8); ctx.lineTo(260, -78); ctx.lineTo(260, 78); ctx.lineTo(12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-34, -9, 48, 18, 5);
    ctx.fillStyle = "#262d36";
    ctx.fill();
    _ink(ctx, 3.0);
    ctx.restore();
  } else if (propName === "umbrella") {
    ctx.save();
    ctx.translate(114, 210);
    ctx.rotate(0.18);
    // Folded rain-soaked umbrella slung neatly by right arm
    ctx.beginPath();
    ctx.moveTo(-10, -70);
    ctx.lineTo(10, -70);
    ctx.lineTo(6, 175);
    ctx.lineTo(-6, 175);
    ctx.closePath();
    ctx.fillStyle = "#263242";
    ctx.fill();
    _ink(ctx, 3.4);
    ctx.beginPath();
    ctx.arc(-8, -72, 12, Math.PI, 0);
    _ink(ctx, 5.5, "#5c3d28");
    ctx.restore();
  } else if (propName === "shovel") {
    ctx.save();
    ctx.translate(118, 146);
    ctx.rotate(0.16);
    ctx.beginPath();
    ctx.roundRect(-6, -88, 12, 245, 5);
    ctx.fillStyle = "#68482f";
    ctx.fill();
    _ink(ctx, 3.4);
    ctx.beginPath();
    ctx.moveTo(-26, -144); ctx.lineTo(26, -144);
    ctx.lineTo(22, -86); ctx.quadraticCurveTo(0, -76, -22, -86);
    ctx.closePath();
    ctx.fillStyle = "#3a4552";
    ctx.fill();
    _ink(ctx, 3.6);
    ctx.restore();
  } else if (propName === "notebook") {
    ctx.save();
    ctx.translate(-96, 214);
    ctx.rotate(-0.12);
    ctx.beginPath();
    ctx.roundRect(-22, -28, 44, 56, 4);
    ctx.fillStyle = "#4d3528";
    ctx.fill();
    _ink(ctx, 3.2);
    ctx.restore();
  } else if (propName === "cane") {
    ctx.save();
    ctx.translate(-108, 200);
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(0, 145);
    _ink(ctx, 7.5, "#5c3d28");
    _ink(ctx, 2.8, INK);
    ctx.restore();
  } else if (propName === "incense") {
    ctx.save();
    ctx.translate(-96, 198);
    ctx.rotate(-0.15);
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath();
      ctx.moveTo(dx, 28); ctx.lineTo(dx, -46);
      _ink(ctx, 3.0, "#7e5e44");
      ctx.beginPath();
      ctx.arc(dx, -48, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ff5b28";
      ctx.fill();
    }
    ctx.restore();
  }
}

function _renderCharacterLocal(ctx, charDef, state, t) {
  const skin = charDef.skin || "#b89078";
  const isBlinking = (t % 3.6) > 3.44;

  _drawHairBack(ctx, charDef, t);
  _drawArticulatedBody(ctx, charDef);

  // Ears
  for (const ex of [-85, 85]) {
    ctx.beginPath();
    ctx.ellipse(ex, 8, 12, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = _shadeHex(skin, 0.90);
    ctx.fill();
    _ink(ctx, 3.4);
  }

  // Sculpted head + cel-shaded crescent shadow across shadow side
  _traceSculptedHead(ctx);
  ctx.fillStyle = skin;
  ctx.fill();

  ctx.save();
  _traceSculptedHead(ctx);
  ctx.clip();
  ctx.fillStyle = "rgba(8, 12, 22, 0.22)";
  ctx.beginPath();
  ctx.moveTo(28, -110);
  ctx.bezierCurveTo(96, -80, 98, 60, 26, 110);
  ctx.lineTo(110, 110);
  ctx.lineTo(110, -110);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  _traceSculptedHead(ctx);
  _ink(ctx, 4.0);

  _drawFaceDetails(ctx, charDef);
  _drawComicEyesAndMouth(ctx, charDef, state, t, isBlinking);
  _drawHairFront(ctx, charDef, t);
  _drawProp(ctx, charDef.prop, t);
}

/**
 * Draw Graphic-Novel Cutout Character anchored at head center (state.x, state.y).
 * Uses directional scene-colored rim light instead of a cartoon sticker outline.
 */
export function drawCharacter(ctx, charDef, state, t) {
  const sW = 500;
  const sH = 740;
  const headOriginY = 230;
  const { sc, sctx, rc, rctx } = _getCanvases(sW, sH);

  sctx.save();
  sctx.translate(sW * 0.5, headOriginY);
  _renderCharacterLocal(sctx, charDef, state, t);
  sctx.restore();

  // Build tinted silhouette rim buffer
  const rimColor = state.rimColor || "rgba(170, 210, 245, 0.42)";
  rctx.drawImage(sc, 0, 0);
  rctx.globalCompositeOperation = "source-in";
  rctx.fillStyle = rimColor;
  rctx.fillRect(0, 0, sW, sH);
  rctx.globalCompositeOperation = "source-over";

  const action = state.action || "idle";
  const breathY = Math.sin(t * 2.1 + (state.phase || 0)) * 2.8;
  let walkBob = 0;
  let tilt = 0;
  let shakeX = 0;
  if (action === "walk") {
    walkBob = Math.abs(Math.sin(t * 6.2)) * -7.5;
    tilt = Math.sin(t * 3.1) * 0.025;
  } else if (action === "tremble") {
    shakeX = Math.sin(t * 40.0) * 3.0;
  } else if (action === "lean_in") {
    tilt = 0.05 * (state.facing || 1);
  } else if (action === "look_around") {
    tilt = Math.sin(t * 1.4) * 0.035;
  }

  const charScale = (charDef.scale || 1.0) * (state.scale || 1.0);
  const facing = state.facing === -1 ? -1 : 1;

  ctx.save();
  ctx.translate(state.x + shakeX, state.y + breathY + walkBob);
  ctx.rotate(tilt);
  ctx.scale(charScale * facing, charScale);

  // Subtle single-side directional rim light (shifted toward world light edge)
  ctx.save();
  if (state.dimmed) ctx.globalAlpha = 0.55;
  ctx.drawImage(rc, -sW * 0.5 - 4.5 * facing, -headOriginY - 2.5);
  ctx.restore();

  // Main shaded graphic-novel composite
  ctx.save();
  if (state.dimmed) {
    ctx.filter = "brightness(0.72)";
  }
  ctx.drawImage(sc, -sW * 0.5, -headOriginY);
  ctx.restore();

  ctx.restore();
}
