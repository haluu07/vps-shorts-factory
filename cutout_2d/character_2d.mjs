/**
 * Modular 2D Paper-Cutout Character Engine (v6 — @truyenkydi Vector Cutout Style)
 * Supports interchangeable Character DNA (skin, hair, outfits, face features, props),
 * 11 vivid facial expressions, RMS audio lip-sync, blinking, sweat drops, and sticker rim.
 */

import { createCanvas } from "@napi-rs/canvas";

export const VALID_HAIR_STYLES = new Set([
  "curly_puff",
  "buzz_grey",
  "bun_pin",
  "parted_youth",
  "long_ghost",
  "slick_short",
  "conical_hat",
  "hoodie_up",
]);

export const VALID_OUTFIT_STYLES = new Set([
  "open_jacket",
  "dark_shirt_buttons",
  "ao_ba_ba",
  "raincoat",
  "shroud_robe",
]);

export const VALID_PROPS = new Set([
  "shovel",
  "lantern",
  "flashlight",
  "incense",
  "notebook",
  "cane",
  "umbrella",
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

const INK_COLOR = "#121318";
let _charScratch = null;

function _getScratch(w, h) {
  if (!_charScratch || _charScratch.width !== w || _charScratch.height !== h) {
    _charScratch = createCanvas(w, h);
  }
  const sctx = _charScratch.getContext("2d");
  sctx.clearRect(0, 0, w, h);
  return { canvas: _charScratch, ctx: sctx };
}

function _shadeHex(hex, factor) {
  const clean = (hex || "#888888").replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function _strokePath(ctx, width = 4.2, color = INK_COLOR) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
}

function _drawRoundedHeadPath(ctx, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.bezierCurveTo(rx * 0.72, -ry, rx, -ry * 0.48, rx, 0.04 * ry);
  ctx.bezierCurveTo(rx, ry * 0.66, rx * 0.62, ry, 0, ry);
  ctx.bezierCurveTo(-rx * 0.62, ry, -rx, ry * 0.66, -rx, 0.04 * ry);
  ctx.bezierCurveTo(-rx, -ry * 0.48, -rx * 0.72, -ry, 0, -ry);
  ctx.closePath();
}

function _drawTorsoPath(ctx, outfitStyle) {
  ctx.beginPath();
  if (outfitStyle === "shroud_robe") {
    ctx.moveTo(-76, 98);
    ctx.quadraticCurveTo(-92, 240, -108, 490);
    ctx.lineTo(108, 490);
    ctx.quadraticCurveTo(92, 240, 76, 98);
    ctx.quadraticCurveTo(42, 74, 0, 76);
    ctx.quadraticCurveTo(-42, 74, -76, 98);
  } else {
    ctx.moveTo(-84, 102);
    ctx.bezierCurveTo(-102, 165, -106, 320, -104, 490);
    ctx.lineTo(104, 490);
    ctx.bezierCurveTo(106, 320, 102, 165, 84, 102);
    ctx.quadraticCurveTo(54, 78, 0, 78);
    ctx.quadraticCurveTo(-54, 78, -84, 102);
  }
  ctx.closePath();
}

function _drawHairBack(ctx, charDef, t) {
  const hair = charDef.hair_color || "#1c1e26";
  const style = charDef.hair_style || "parted_youth";

  if (style === "long_ghost") {
    const sway = Math.sin(t * 2.1) * 6;
    ctx.beginPath();
    ctx.moveTo(-98, -28);
    ctx.bezierCurveTo(-124, 30, -130 + sway, 145, -112 + sway, 245);
    ctx.lineTo(-68 + sway * 0.6, 215);
    ctx.lineTo(-34, 248);
    ctx.lineTo(34, 248);
    ctx.lineTo(68 + sway * 0.6, 215);
    ctx.lineTo(112 + sway, 245);
    ctx.bezierCurveTo(130 + sway, 145, 124, 30, 98, -28);
    ctx.arc(0, -18, 108, 0, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.2);
  } else if (style === "bun_pin") {
    ctx.beginPath();
    ctx.arc(-8, -118, 34, 0, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.0);
    // Wooden hairpin
    ctx.beginPath();
    ctx.moveTo(-54, -104);
    ctx.lineTo(44, -136);
    _strokePath(ctx, 7.0, "#6d4226");
    _strokePath(ctx, 2.2, INK_COLOR);
  } else if (style === "hoodie_up") {
    ctx.beginPath();
    ctx.moveTo(-114, 105);
    ctx.bezierCurveTo(-132, -10, -112, -142, 0, -146);
    ctx.bezierCurveTo(112, -142, 132, -10, 114, 105);
    ctx.closePath();
    ctx.fillStyle = charDef.outfit_color || "#1e232d";
    ctx.fill();
    _strokePath(ctx, 4.6);
  }
}

function _drawHairFront(ctx, charDef, t) {
  const hair = charDef.hair_color || "#1c1e26";
  const style = charDef.hair_style || "parted_youth";

  if (style === "curly_puff") {
    // Signature fluffy layered dark curls sitting cleanly ABOVE eyebrows (like Thang Sinh)
    const puffs = [
      [-94, -46, 32],
      [-86, -80, 36],
      [-56, -110, 40],
      [-18, -124, 42],
      [24, -122, 42],
      [62, -108, 38],
      [88, -78, 35],
      [94, -44, 31],
    ];
    ctx.fillStyle = hair;
    ctx.beginPath();
    for (const [px, py, pr] of puffs) {
      ctx.moveTo(px + pr, py);
      ctx.arc(px, py, pr, 0, Math.PI * 2);
    }
    ctx.arc(0, -78, 80, 0, Math.PI * 2);
    ctx.fill();
    // Crisp scalloped forehead hairline above y = -52 so brows/eyes stay 100% clear
    ctx.beginPath();
    ctx.moveTo(-104, -22);
    ctx.bezierCurveTo(-125, -56, -116, -98, -86, -116);
    ctx.bezierCurveTo(-68, -152, -28, -162, 0, -158);
    ctx.bezierCurveTo(36, -164, 78, -148, 94, -112);
    ctx.bezierCurveTo(122, -90, 126, -50, 104, -22);
    ctx.quadraticCurveTo(92, -52, 74, -64);
    ctx.quadraticCurveTo(52, -58, 38, -70);
    ctx.quadraticCurveTo(14, -60, 0, -72);
    ctx.quadraticCurveTo(-22, -60, -40, -70);
    ctx.quadraticCurveTo(-64, -58, -82, -64);
    ctx.quadraticCurveTo(-96, -48, -104, -22);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.4);
    // Subtle inner curl arcs
    ctx.strokeStyle = _shadeHex(hair, 1.48);
    ctx.lineWidth = 2.4;
    for (const [ax, ay] of [[-46, -108], [6, -118], [52, -102], [-68, -76], [68, -70]]) {
      ctx.beginPath();
      ctx.arc(ax, ay, 16, 0.4, 2.5);
      ctx.stroke();
    }
  } else if (style === "buzz_grey") {
    // Clean short buzz/flat-top silver-grey hair (like Ong Tam)
    ctx.beginPath();
    ctx.moveTo(-104, -12);
    ctx.bezierCurveTo(-106, -68, -82, -108, 0, -110);
    ctx.bezierCurveTo(82, -108, 106, -68, 104, -12);
    ctx.bezierCurveTo(82, -52, 48, -64, 0, -64);
    ctx.bezierCurveTo(-48, -64, -82, -52, -104, -12);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.2);
    // Short cropped vertical texture ticks
    ctx.strokeStyle = _shadeHex(hair, 1.32);
    ctx.lineWidth = 2.0;
    for (let x = -72; x <= 72; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, -94 + Math.abs(x) * 0.22);
      ctx.lineTo(x * 0.96, -74 + Math.abs(x) * 0.22);
      ctx.stroke();
    }
  } else if (style === "bun_pin") {
    ctx.beginPath();
    ctx.moveTo(-105, -8);
    ctx.bezierCurveTo(-108, -74, -68, -112, 0, -112);
    ctx.bezierCurveTo(68, -112, 108, -74, 105, -8);
    ctx.quadraticCurveTo(64, -56, 2, -66);
    ctx.quadraticCurveTo(-64, -56, -105, -8);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.2);
    // Center part line
    ctx.beginPath();
    ctx.moveTo(0, -112);
    ctx.lineTo(0, -66);
    _strokePath(ctx, 2.5, _shadeHex(hair, 0.72));
  } else if (style === "parted_youth") {
    ctx.beginPath();
    ctx.moveTo(-106, -4);
    ctx.bezierCurveTo(-114, -76, -68, -118, 0, -116);
    ctx.bezierCurveTo(72, -116, 114, -74, 106, -4);
    ctx.quadraticCurveTo(90, -48, 62, -52);
    ctx.quadraticCurveTo(32, -26, 8, -56);
    ctx.quadraticCurveTo(-24, -20, -64, -48);
    ctx.quadraticCurveTo(-90, -42, -106, -4);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.2);
  } else if (style === "slick_short") {
    ctx.beginPath();
    ctx.moveTo(-105, -14);
    ctx.bezierCurveTo(-108, -82, -62, -114, 0, -114);
    ctx.bezierCurveTo(64, -114, 108, -80, 105, -14);
    ctx.quadraticCurveTo(60, -64, 0, -68);
    ctx.quadraticCurveTo(-62, -62, -105, -14);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.2);
  } else if (style === "long_ghost") {
    const sway = Math.sin(t * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(-106, 6);
    ctx.bezierCurveTo(-112, -74, -64, -114, 0, -114);
    ctx.bezierCurveTo(64, -114, 112, -74, 106, 6);
    ctx.quadraticCurveTo(72, -58, 36 + sway * 0.4, -22);
    ctx.quadraticCurveTo(10, -62, -8, -18);
    ctx.quadraticCurveTo(-40, -64, -74 + sway * 0.4, -20);
    ctx.quadraticCurveTo(-92, -40, -106, 6);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    _strokePath(ctx, 4.2);
  } else if (style === "conical_hat") {
    ctx.beginPath();
    ctx.moveTo(-158, -32);
    ctx.lineTo(0, -152);
    ctx.lineTo(158, -32);
    ctx.quadraticCurveTo(0, -14, -158, -32);
    ctx.closePath();
    ctx.fillStyle = "#8c744c";
    ctx.fill();
    _strokePath(ctx, 4.4);
  } else if (style === "hoodie_up") {
    ctx.beginPath();
    ctx.moveTo(-108, 42);
    ctx.bezierCurveTo(-114, -56, -72, -120, 0, -122);
    ctx.bezierCurveTo(72, -120, 114, -56, 108, 42);
    ctx.bezierCurveTo(86, -42, 46, -86, 0, -86);
    ctx.bezierCurveTo(-46, -86, -86, -42, -108, 42);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(charDef.outfit_color || "#1e232d", 0.72);
    ctx.fill();
    _strokePath(ctx, 4.2);
  }
}

function _drawOutfit(ctx, charDef) {
  const style = charDef.outfit_style || "open_jacket";
  const outer = charDef.outfit_color || "#2a3b34";
  const inner = charDef.inner_color || "#b9b4a8";
  const accent = charDef.accent_color || "#171c22";

  _drawTorsoPath(ctx, style);
  ctx.fillStyle = outer;
  ctx.fill();
  _strokePath(ctx, 4.4);

  if (style === "open_jacket") {
    // Inner tee V/round neck panel
    ctx.beginPath();
    ctx.moveTo(-38, 82);
    ctx.lineTo(-46, 490);
    ctx.lineTo(46, 490);
    ctx.lineTo(38, 82);
    ctx.quadraticCurveTo(0, 96, -38, 82);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _strokePath(ctx, 3.6);

    // Jacket collar lapels
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 34, 80);
      ctx.lineTo(s * 58, 128);
      ctx.lineTo(s * 40, 200);
      ctx.lineTo(s * 38, 82);
      ctx.closePath();
      ctx.fillStyle = _shadeHex(outer, 0.82);
      ctx.fill();
      _strokePath(ctx, 3.2);
    }
  } else if (style === "dark_shirt_buttons") {
    // Center placket & 3 crisp buttons + subtle collar
    ctx.beginPath();
    ctx.moveTo(-28, 78);
    ctx.lineTo(0, 108);
    ctx.lineTo(28, 78);
    _strokePath(ctx, 3.2);
    ctx.beginPath();
    ctx.moveTo(0, 108);
    ctx.lineTo(0, 490);
    _strokePath(ctx, 3.0, _shadeHex(outer, 0.65));
    ctx.fillStyle = inner;
    for (const by of [136, 186, 236]) {
      ctx.beginPath();
      ctx.arc(0, by, 4.8, 0, Math.PI * 2);
      ctx.fill();
      _strokePath(ctx, 2.0);
    }
  } else if (style === "ao_ba_ba") {
    // Curved side-button placket + traditional collar + dark shawl
    ctx.beginPath();
    ctx.moveTo(-24, 80);
    ctx.quadraticCurveTo(0, 100, 24, 80);
    ctx.lineTo(30, 118);
    ctx.lineTo(14, 290);
    _strokePath(ctx, 3.2);
    ctx.fillStyle = accent;
    for (const by of [128, 174, 220]) {
      ctx.beginPath();
      ctx.arc(20, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
      _strokePath(ctx, 1.8);
    }
    // Soft shawl draped over shoulders
    ctx.beginPath();
    ctx.moveTo(-78, 102);
    ctx.quadraticCurveTo(0, 148, 78, 102);
    ctx.quadraticCurveTo(86, 128, 66, 152);
    ctx.quadraticCurveTo(0, 182, -66, 152);
    ctx.quadraticCurveTo(-86, 128, -78, 102);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
    _strokePath(ctx, 3.4);
  } else if (style === "raincoat") {
    // High protective collar + vertical storm flap
    ctx.beginPath();
    ctx.moveTo(-54, 72);
    ctx.lineTo(-44, 118);
    ctx.lineTo(44, 118);
    ctx.lineTo(54, 72);
    ctx.closePath();
    ctx.fillStyle = _shadeHex(outer, 0.85);
    ctx.fill();
    _strokePath(ctx, 3.6);
    ctx.beginPath();
    ctx.moveTo(0, 118);
    ctx.lineTo(0, 290);
    _strokePath(ctx, 3.2);
  } else if (style === "shroud_robe") {
    // Crossed pale burial shroud lapels
    ctx.beginPath();
    ctx.moveTo(-36, 80);
    ctx.lineTo(24, 190);
    ctx.lineTo(14, 290);
    _strokePath(ctx, 3.4, _shadeHex(outer, 0.65));
    ctx.beginPath();
    ctx.moveTo(36, 80);
    ctx.lineTo(-10, 165);
    _strokePath(ctx, 3.4, _shadeHex(outer, 0.65));
  }
}

function _drawFaceFeatures(ctx, charDef) {
  const feats = new Set(charDef.face_features || []);
  const skin = charDef.skin || "#7a6354";

  if (feats.has("eyebags")) {
    ctx.strokeStyle = _shadeHex(skin, 0.65);
    ctx.lineWidth = 2.6;
    for (const sx of [-42, 42]) {
      ctx.beginPath();
      ctx.arc(sx, 20, 18, 0.35, Math.PI - 0.35);
      ctx.stroke();
    }
  }
  if (feats.has("freckles")) {
    ctx.fillStyle = _shadeHex(skin, 0.52);
    const dots = [
      [-58, 34], [-48, 38], [-64, 42], [-53, 45], [-42, 33],
      [58, 34], [48, 38], [64, 42], [53, 45], [42, 33],
    ];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (feats.has("wrinkles")) {
    ctx.strokeStyle = _shadeHex(skin, 0.68);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-26, -38);
    ctx.quadraticCurveTo(0, -42, 26, -38);
    ctx.moveTo(-18, -48);
    ctx.quadraticCurveTo(0, -51, 18, -48);
    ctx.stroke();
  }
  if (feats.has("stubble")) {
    ctx.fillStyle = _shadeHex(skin, 0.56);
    for (let x = -34; x <= 34; x += 8) {
      for (let y = 74; y <= 90; y += 7) {
        if ((x * x) / 1400 + ((y - 80) * (y - 80)) / 180 < 1.0) {
          ctx.beginPath();
          ctx.arc(x + ((y % 3) - 1) * 2, y, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  if (feats.has("scar")) {
    ctx.strokeStyle = "#5a2b2b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(46, -12);
    ctx.lineTo(64, 24);
    ctx.stroke();
  }
}

function _drawExpressionAndMouth(ctx, charDef, state, t, isBlinking) {
  const expr = state.expression || "neutral";
  const mouthOpen = Math.max(0, Math.min(1, state.mouthOpen || 0));
  const lookDir = state.facing === -1 ? -3 : 3;
  const jitter = expr === "terrified" ? Math.sin(t * 38) * 1.4 : 0;

  // Brows
  let browLY = -14, browRY = -14, browLAng = 0, browRAng = 0;
  if (expr === "worried" || expr === "sigh_closed") {
    browLY = -18; browRY = -18; browLAng = -0.28; browRAng = 0.28;
  } else if (expr === "skeptical") {
    browLY = -22; browRY = -11; browLAng = -0.14; browRAng = -0.18;
  } else if (expr === "stern" || expr === "eerie_smile") {
    browLY = -10; browRY = -10; browLAng = 0.30; browRAng = -0.30;
  } else if (expr === "shocked" || expr === "terrified") {
    browLY = -28; browRY = -28; browLAng = -0.24; browRAng = 0.24;
  } else if (expr === "tired") {
    browLY = -12; browRY = -12; browLAng = -0.08; browRAng = 0.08;
  } else if (expr === "relieved") {
    browLY = -20; browRY = -20; browLAng = -0.12; browRAng = 0.12;
  }

  if (expr !== "ghost_stare") {
    for (const [bx, by, ang] of [[-40, browLY, browLAng], [40, browRY, browRAng]]) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.quadraticCurveTo(0, -3, 16, 0);
      _strokePath(ctx, 4.4, INK_COLOR);
      ctx.restore();
    }
  }

  // Eyes
  const closedExpr = expr === "sigh_closed" || (isBlinking && expr !== "ghost_stare" && expr !== "terrified" && expr !== "shocked");
  for (const sx of [-40, 40]) {
    ctx.save();
    ctx.translate(sx, 6);
    if (closedExpr) {
      // Soft U-curved closed eyelids (like Thang Sinh sighing)
      ctx.beginPath();
      ctx.arc(0, -3, 14, 0.22 * Math.PI, 0.78 * Math.PI);
      _strokePath(ctx, 4.2, INK_COLOR);
    } else if (expr === "relieved") {
      ctx.beginPath();
      ctx.arc(0, 8, 14, 1.2 * Math.PI, 1.8 * Math.PI);
      _strokePath(ctx, 4.2, INK_COLOR);
    } else if (expr === "tired") {
      // Half-lidded tired eyes (like Ong Tam)
      ctx.beginPath();
      ctx.arc(0, 2, 13, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = "#e8ecee";
      ctx.fill();
      _strokePath(ctx, 3.0);
      ctx.beginPath();
      ctx.arc(lookDir, 4, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = INK_COLOR;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-15, 2);
      ctx.lineTo(15, 2);
      _strokePath(ctx, 4.2);
    } else if (expr === "ghost_stare") {
      // Pale hollow glowing spirit eyes
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#161922";
      ctx.fill();
      _strokePath(ctx, 3.4);
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = "#c9e7ff";
      ctx.fill();
    } else if (expr === "shocked" || expr === "terrified") {
      const er = expr === "terrified" ? 18 : 16;
      ctx.beginPath();
      ctx.arc(0, 0, er, 0, Math.PI * 2);
      ctx.fillStyle = "#f4f6f8";
      ctx.fill();
      _strokePath(ctx, 3.6);
      ctx.beginPath();
      ctx.arc(lookDir * 0.6 + jitter, jitter, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = INK_COLOR;
      ctx.fill();
    } else {
      // Expressive rounded eye + white sclera catchlight
      const hScale = expr === "skeptical" || expr === "eerie_smile" ? 0.72 : 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.5, 13.5 * hScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#f0f2f4";
      ctx.fill();
      _strokePath(ctx, 3.2);
      ctx.beginPath();
      ctx.arc(lookDir, 0, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = INK_COLOR;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lookDir - 2, -2.5, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }
    ctx.restore();
  }

  // Eyeglasses (drawn over eyes without hiding them)
  if ((charDef.face_features || []).includes("glasses")) {
    ctx.strokeStyle = "#191c22";
    ctx.lineWidth = 3.2;
    for (const gx of [-40, 40]) {
      ctx.beginPath();
      ctx.roundRect(gx - 22, -12, 44, 34, 9);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(18, 4);
    ctx.stroke();
  }

  // Small stylized nose curve
  ctx.beginPath();
  ctx.arc(0, 30, 5.2, 0.25 * Math.PI, 0.85 * Math.PI);
  _strokePath(ctx, 3.0, _shadeHex(charDef.skin || "#7a6354", 0.56));

  // Mouth (interpolated smoothly with RMS lip-sync!)
  ctx.save();
  ctx.translate(0, 56);
  if (mouthOpen > 0.14) {
    const rx = 8 + mouthOpen * 8;
    const ry = 4 + mouthOpen * 11;
    ctx.beginPath();
    ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2b1014";
    ctx.fill();
    _strokePath(ctx, 3.2);
    if (mouthOpen > 0.45) {
      ctx.beginPath();
      ctx.rect(-rx * 0.55, 2 - ry * 0.72, rx * 1.1, 3.5);
      ctx.fillStyle = "#ece9e2";
      ctx.fill();
    }
  } else if (expr === "sigh_closed" || expr === "shocked") {
    ctx.beginPath();
    ctx.ellipse(0, 2, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2b1014";
    ctx.fill();
    _strokePath(ctx, 3.0);
  } else if (expr === "eerie_smile") {
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.quadraticCurveTo(0, 18, 22, -2);
    ctx.quadraticCurveTo(0, 10, -22, -2);
    ctx.closePath();
    ctx.fillStyle = "#ece9e2";
    ctx.fill();
    _strokePath(ctx, 3.2);
  } else if (expr === "terrified") {
    ctx.beginPath();
    ctx.ellipse(0, 5, 16, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#2b1014";
    ctx.fill();
    _strokePath(ctx, 3.4);
  } else if (expr === "relieved") {
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(0, 9, 12, 0);
    _strokePath(ctx, 3.4);
  } else if (expr === "worried" || expr === "stern") {
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.quadraticCurveTo(0, -3, 12, 5);
    _strokePath(ctx, 3.4);
  } else {
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.quadraticCurveTo(0, 4, 10, 2);
    _strokePath(ctx, 3.2);
  }
  ctx.restore();

  // Animated cold sweat drop on temple
  if (expr === "worried" || expr === "shocked" || expr === "terrified") {
    const dropOffset = ((t * 18) % 24);
    ctx.save();
    ctx.translate(74, -22 + dropOffset * 0.45);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(7, 2, 0, 10);
    ctx.quadraticCurveTo(-7, 2, 0, -10);
    ctx.closePath();
    ctx.fillStyle = "#9bd5f7";
    ctx.fill();
    _strokePath(ctx, 2.2);
    ctx.restore();
  }
}

function _drawProp(ctx, propName, t) {
  if (!propName) return;
  if (propName === "shovel") {
    ctx.save();
    // Lean shovel outward along shoulder so face, brows, and eyes remain 100% unobstructed
    ctx.translate(116, 134);
    ctx.rotate(0.16);
    // Wooden handle
    ctx.beginPath();
    ctx.roundRect(-7, -95, 14, 250, 6);
    ctx.fillStyle = "#68482f";
    ctx.fill();
    _strokePath(ctx, 3.8);
    // Steel blade hovering neatly beside right shoulder
    ctx.beginPath();
    ctx.moveTo(-28, -152);
    ctx.lineTo(28, -152);
    ctx.lineTo(24, -92);
    ctx.quadraticCurveTo(0, -82, -24, -92);
    ctx.closePath();
    ctx.fillStyle = "#3a4552";
    ctx.fill();
    _strokePath(ctx, 4.0);
    ctx.restore();
  } else if (propName === "lantern") {
    const swing = Math.sin(t * 2.5) * 0.08;
    ctx.save();
    ctx.translate(-88, 132);
    ctx.rotate(swing);
    // Warm glow halo
    const glow = ctx.createRadialGradient(0, 48, 6, 0, 48, 125);
    glow.addColorStop(0, "rgba(255, 200, 95, 0.72)");
    glow.addColorStop(0.45, "rgba(255, 155, 55, 0.25)");
    glow.addColorStop(1, "rgba(255, 140, 40, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 48, 125, 0, Math.PI * 2);
    ctx.fill();
    // Wire handle + glass lantern
    ctx.beginPath();
    ctx.arc(0, 12, 18, Math.PI, 0);
    _strokePath(ctx, 3.2);
    ctx.beginPath();
    ctx.roundRect(-18, 20, 36, 48, 10);
    ctx.fillStyle = "#ffcb6b";
    ctx.fill();
    _strokePath(ctx, 3.4);
    ctx.beginPath();
    ctx.roundRect(-22, 14, 44, 10, 4);
    ctx.roundRect(-22, 64, 44, 10, 4);
    ctx.fillStyle = "#3d332a";
    ctx.fill();
    _strokePath(ctx, 3.0);
    ctx.restore();
  } else if (propName === "flashlight") {
    ctx.save();
    ctx.translate(82, 168);
    ctx.rotate(-0.35);
    const beam = ctx.createLinearGradient(10, 0, 260, 0);
    beam.addColorStop(0, "rgba(255, 244, 195, 0.42)");
    beam.addColorStop(1, "rgba(255, 244, 195, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(260, -78);
    ctx.lineTo(260, 78);
    ctx.lineTo(14, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-36, -10, 52, 20, 5);
    ctx.fillStyle = "#2b323b";
    ctx.fill();
    _strokePath(ctx, 3.2);
    ctx.restore();
  } else if (propName === "incense") {
    ctx.save();
    ctx.translate(-74, 162);
    ctx.rotate(-0.18);
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(dx, 30);
      ctx.lineTo(dx, -48);
      _strokePath(ctx, 3.2, "#7e5e44");
      ctx.beginPath();
      ctx.arc(dx, -50, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#ff5e2b";
      ctx.fill();
    }
    ctx.restore();
  } else if (propName === "notebook") {
    ctx.save();
    ctx.translate(-72, 178);
    ctx.rotate(-0.14);
    ctx.beginPath();
    ctx.roundRect(-24, -30, 48, 60, 5);
    ctx.fillStyle = "#4d3528";
    ctx.fill();
    _strokePath(ctx, 3.4);
    ctx.restore();
  } else if (propName === "cane") {
    ctx.save();
    ctx.translate(-86, 175);
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 125);
    _strokePath(ctx, 8.0, "#5c3d28");
    _strokePath(ctx, 3.0, INK_COLOR);
    ctx.restore();
  } else if (propName === "umbrella") {
    ctx.save();
    ctx.translate(0, -135);
    ctx.beginPath();
    ctx.arc(0, 20, 168, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = "#202733";
    ctx.fill();
    _strokePath(ctx, 4.4);
    ctx.restore();
  }
}

function _renderCharacterLocal(ctx, charDef, state, t) {
  const skin = charDef.skin || "#7a6354";
  const outfitStyle = charDef.outfit_style || "open_jacket";
  const isBlinking = (t % 3.4) > 3.24;

  // Back hair layer
  _drawHairBack(ctx, charDef, t);

  // Outfit / torso
  _drawOutfit(ctx, charDef);

  // Neck bridging head & collar cleanly
  ctx.beginPath();
  ctx.roundRect(-20, 58, 40, 42, 14);
  ctx.fillStyle = _shadeHex(skin, 0.88);
  ctx.fill();
  _strokePath(ctx, 3.8);

  // Ears
  for (const ex of [-104, 104]) {
    ctx.beginPath();
    ctx.ellipse(ex, 10, 14, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = _shadeHex(skin, 0.94);
    ctx.fill();
    _strokePath(ctx, 4.0);
  }

  // Head with subtle top-to-bottom 2.5D shading
  _drawRoundedHeadPath(ctx, 104, 96);
  const faceGrad = ctx.createLinearGradient(0, -96, 0, 96);
  faceGrad.addColorStop(0, _shadeHex(skin, 1.04));
  faceGrad.addColorStop(1, _shadeHex(skin, 0.90));
  ctx.fillStyle = faceGrad;
  ctx.fill();
  _strokePath(ctx, 4.4);

  // Face details + expressions + hair top + held prop
  _drawFaceFeatures(ctx, charDef);
  _drawExpressionAndMouth(ctx, charDef, state, t, isBlinking);
  _drawHairFront(ctx, charDef, t);
  _drawProp(ctx, charDef.prop, t);
}

/**
 * Render a modular 2D paper-cutout character anchored at head center (state.x, state.y).
 * Draws onto an offscreen canvas first so the signature outer sticker rim wraps cleanly
 * around the whole silhouette without intersecting internal seams.
 */
export function drawCharacter(ctx, charDef, state, t) {
  const sW = 460;
  const sH = 740;
  const headOriginY = 230;
  const { canvas: sc, ctx: sctx } = _getScratch(sW, sH);

  sctx.save();
  sctx.translate(sW * 0.5, headOriginY);
  _renderCharacterLocal(sctx, charDef, state, t);
  sctx.restore();

  // Compute live organic motion
  const action = state.action || "idle";
  const breathY = Math.sin(t * 2.2 + (state.phase || 0)) * 3.0;
  let walkBob = 0;
  let tilt = 0;
  let shakeX = 0;
  if (action === "walk") {
    walkBob = Math.abs(Math.sin(t * 6.4)) * -8.0;
    tilt = Math.sin(t * 3.2) * 0.028;
  } else if (action === "tremble") {
    shakeX = Math.sin(t * 42.0) * 3.2;
  } else if (action === "lean_in") {
    tilt = 0.055 * (state.facing || 1);
  } else if (action === "look_around") {
    tilt = Math.sin(t * 1.4) * 0.04;
  }

  const charScale = (charDef.scale || 1.0) * (state.scale || 1.0);
  const facing = state.facing === -1 ? -1 : 1;

  ctx.save();
  ctx.translate(state.x + shakeX, state.y + breathY + walkBob);
  ctx.rotate(tilt);
  ctx.scale(charScale * facing, charScale);

  // Soft translucent white sticker cutout rim (shifted silhouette halo)
  ctx.save();
  ctx.globalAlpha = state.dimmed ? 0.14 : 0.24;
  ctx.filter = "brightness(0) invert(1)";
  for (const [ox, oy] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, 4]]) {
    ctx.drawImage(sc, -sW * 0.5 + ox, -headOriginY + oy);
  }
  ctx.restore();

  // Main character composite
  ctx.save();
  if (state.dimmed) {
    ctx.filter = "brightness(0.74)";
  }
  ctx.drawImage(sc, -sW * 0.5, -headOriginY);
  ctx.restore();

  ctx.restore();
}
