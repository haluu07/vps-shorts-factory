import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CharacterDef } from "../types";

/**
 * Ground contact Y in local UrbanChibiRig coordinate space.
 * Pelvis origin = (0, 0); feet touch y = URBAN_CHIBI_FOOT_Y (152).
 * Total character height spans roughly y = -195 (top of hair/helmet) to +152 (soles).
 */
export const URBAN_CHIBI_FOOT_Y = 152;

const INK = "#1e1613";

function shadeHex(hex: string | undefined, factor: number): string {
  const clean = (hex || "#888888").replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const num = parseInt(full, 16) || 0;
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function warmShadeHex(hex: string | undefined, amount = 0.9): string {
  const clean = (hex || "#ffd3b0").replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const num = parseInt(full, 16) || 0;
  const rBase = (num >> 16) & 255;
  const gBase = (num >> 8) & 255;
  const bBase = num & 255;
  // Shift slightly warmer/rosier instead of muddy gray for skin shadows
  const k = Math.max(0, Math.min(1, 1 - amount));
  const r = Math.max(0, Math.min(255, Math.round(rBase * (1 - k * 0.48))));
  const g = Math.max(0, Math.min(255, Math.round(gBase * (1 - k * 1.18))));
  const b = Math.max(0, Math.min(255, Math.round(bBase * (1 - k * 1.32))));
  return `rgb(${r}, ${g}, ${b})`;
}

export interface UrbanChibiRigProps {
  charDef: CharacterDef;
  x: number;
  y: number;
  scale: number;
  facing: number;
  expression: string;
  action: string;
  chairColor?: string;
  mouthOpen: number;
  isSpeaking?: boolean;
  propOverride?: string | null;
  actionFrame?: number;
  dimmed: boolean;
  stickerOutline?: boolean;
  phase: number;
  sceneFrame: number;
}

interface JointAngles {
  pelvisY: number;
  pelvisX: number;
  pelvisTilt: number;
  squashX: number;
  squashY: number;
  spineRot: number;
  headRot: number;
  headY: number;
  // Legs: thigh rotation (deg), knee bend (deg), ankle counter-rot (deg)
  lThigh: number;
  lKnee: number;
  lAnkle: number;
  rThigh: number;
  rKnee: number;
  rAnkle: number;
  // Arms: shoulder rotation (deg), elbow bend (deg)
  bShoulder: number;
  bElbow: number;
  fShoulder: number;
  fElbow: number;
}

function solvePose(
  action: string,
  t: number,
  phase: number,
  enterSpring: number,
  mouthOpen: number,
  talkEnergy: number,
  isSpeaking: boolean,
): JointAngles {
  const breath = Math.sin(t * 2.8 + phase);
  const speakBounce = talkEnergy > 0.2 ? -Math.max(mouthOpen, talkEnergy * 0.35) * 4.2 : 0;
  const jab = Math.sin(t * 7.8 + phase);
  const gesture = Math.min(1, Math.max(0, (talkEnergy - 0.12) / 0.6));

  const pose: JointAngles = {
    pelvisY: breath * 2.2 + speakBounce * 0.45,
    pelvisX: 0,
    pelvisTilt: Math.sin(t * 1.8 + phase) * 1.4,
    squashX: 1 + breath * 0.011,
    squashY: 1 - breath * 0.011,
    spineRot: breath * 2.0 + gesture * Math.sin(t * 6.5 + phase) * 2.4,
    headRot:
      -breath * 1.8 +
      (gesture > 0.15
        ? Math.sin(t * 9.5 + phase) * 3.8 * gesture
        : Math.sin(t * 2.3 + phase) * 2.8),
    headY: speakBounce,
    lThigh: -4,
    lKnee: 6,
    lAnkle: -2,
    rThigh: 4,
    rKnee: 6,
    rAnkle: -10,
    bShoulder: 16 + breath * 2.5 + gesture * (38 + Math.cos(t * 7.2 + phase) * 10),
    bElbow: 10 + gesture * (38 + Math.cos(t * 7.2 + phase) * 10),
    fShoulder: -14 - breath * 2.2 - gesture * (22 + jab * 10),
    fElbow: -20 - gesture * (34 + jab * 12),
  };

  if (action === "walk") {
    const w = t * 8.2 + phase;
    const s = Math.sin(w);
    const c = Math.cos(w);
    const lift = Math.abs(s);
    pose.pelvisY = -lift * 11 + Math.sin(w * 2) * 2;
    pose.pelvisTilt = c * 2.2;
    pose.squashX = 1 + (1 - lift) * 0.03;
    pose.squashY = 1 - (1 - lift) * 0.03;
    pose.spineRot = 6 + s * 2.5;
    pose.headRot = -4 - s * 3.5;

    pose.lThigh = s * 32;
    pose.lKnee = Math.max(4, -c * 38 + 12);
    pose.lAnkle = -pose.lThigh * 0.45 - pose.lKnee * 0.35;

    pose.rThigh = -s * 32;
    pose.rKnee = Math.max(4, c * 38 + 12);
    pose.rAnkle = -pose.rThigh * 0.45 - pose.rKnee * 0.35;

    pose.bShoulder = -s * 34;
    pose.bElbow = -26 - Math.max(0, s) * 28;
    pose.fShoulder = s * 34;
    pose.fElbow = -26 - Math.max(0, -s) * 28;
  } else if (action === "run_panic") {
    const w = t * 14.5 + phase;
    const s = Math.sin(w);
    const c = Math.cos(w);
    const lift = Math.abs(s);
    pose.pelvisY = -lift * 16;
    pose.pelvisTilt = 10 + c * 4;
    pose.spineRot = 14 + s * 4;
    pose.headRot = -8 + Math.sin(w * 0.5) * 6;
    pose.squashX = 1.04 - lift * 0.05;
    pose.squashY = 0.96 + lift * 0.05;

    pose.lThigh = s * 48 - 6;
    pose.lKnee = Math.max(12, -c * 62 + 28);
    pose.lAnkle = -12;
    pose.rThigh = -s * 48 - 6;
    pose.rKnee = Math.max(12, c * 62 + 28);
    pose.rAnkle = -12;

    pose.bShoulder = -s * 54 - 14;
    pose.bElbow = -74;
    pose.fShoulder = -42 + s * 18;
    pose.fElbow = -68;
  } else if (action === "sit_stool" || action === "sit_talk") {
    // Exact floor grounding: hip y=26+39=65, thigh 54 @ -74° -> knee y=80, calf 56 @ +74° -> ankle y=136, sole +16 = 152!
    pose.pelvisY = 39 + breath * 1.4;
    pose.spineRot = 3 + breath * 1.2 + gesture * 3.0;
    pose.headRot = -1.5 + (gesture > 0.15 ? jab * 3.2 * gesture : Math.sin(t * 2.0 + phase) * 2.2);
    pose.lThigh = -70;
    pose.lKnee = 72;
    pose.lAnkle = -2;
    pose.rThigh = -60;
    pose.rKnee = 62;
    pose.rAnkle = -2;
    // Calm seated listening pose when silent; expressive conversational lift only when speaking
    pose.bShoulder = 18;
    pose.bElbow = -46;
    pose.fShoulder = -24 - gesture * (24 + jab * 10);
    pose.fElbow = -50 - gesture * (16 + jab * 12);
  } else if (action === "smoke_dieu_cay") {
    const puffCycle = (t * 0.55 + phase) % 1;
    const inhale = puffCycle < 0.45 ? Math.sin((puffCycle / 0.45) * Math.PI) : 0;
    pose.pelvisY = 39 + inhale * 1.8;
    pose.spineRot = 6 + inhale * 7;
    pose.headRot = -2 - inhale * 7;
    pose.lThigh = -70;
    pose.lKnee = 72;
    pose.lAnkle = -2;
    pose.rThigh = -60;
    pose.rKnee = 62;
    pose.rAnkle = -2;
    pose.bShoulder = 14;
    pose.bElbow = -48;
    pose.fShoulder = -44 - inhale * 18;
    pose.fElbow = -64 - inhale * 16;
  } else if (action === "drink_tra_da") {
    const sip = isSpeaking ? 0 : Math.max(0, Math.sin(t * 1.85 + phase) - 0.35) / 0.65;
    pose.pelvisY = 39 + breath * 1.4;
    pose.spineRot = 3 - sip * 3;
    pose.headRot = -sip * 10 + gesture * jab * 2.5;
    pose.lThigh = -70;
    pose.lKnee = 72;
    pose.lAnkle = -2;
    pose.rThigh = -60;
    pose.rKnee = 62;
    pose.rAnkle = -2;
    pose.bShoulder = 16;
    pose.bElbow = -40;
    pose.fShoulder = -32 - sip * 38 * enterSpring - gesture * (14 + jab * 6);
    pose.fElbow = -56 - sip * 34 * enterSpring - gesture * 8;
  } else if (action === "check_phone") {
    const tremble = Math.sin(t * 34) * 1.2;
    pose.pelvisY = 39 + breath * 1.4;
    pose.pelvisX = tremble;
    pose.spineRot = 10;
    pose.headRot = 12 + Math.sin(t * 5) * 1.8;
    pose.lThigh = -74;
    pose.lKnee = 74;
    pose.lAnkle = 0;
    pose.rThigh = -64;
    pose.rKnee = 64;
    pose.rAnkle = 0;
    pose.bShoulder = -34;
    pose.bElbow = -64;
    pose.fShoulder = -42;
    pose.fElbow = -70;
  } else if (action === "sit_floor_panic") {
    const shake = Math.sin(t * 38) * 2.2;
    pose.pelvisY = 34;
    pose.pelvisX = shake;
    pose.spineRot = 8 + Math.sin(t * 14) * 2;
    pose.headRot = 10 + Math.sin(t * 18) * 3;
    pose.lThigh = -64;
    pose.lKnee = 74;
    pose.lAnkle = -6;
    pose.rThigh = -38;
    pose.rKnee = 52;
    pose.rAnkle = -10;
    pose.bShoulder = -44;
    pose.bElbow = -68;
    pose.fShoulder = -48;
    pose.fElbow = -74;
  } else if (action === "point_argue") {
    // Only jab sharply when speaking; relax into alert listening stance when silent
    pose.pelvisY = -Math.abs(jab) * 3.5 * gesture;
    pose.spineRot = 4 + gesture * (4 + jab * 3);
    pose.headRot = -2 + gesture * (jab * 4);
    pose.lThigh = -10;
    pose.lKnee = 12;
    pose.rThigh = 12;
    pose.rKnee = 8;
    pose.bShoulder = 24;
    pose.bElbow = -62;
    pose.fShoulder = (-32 - gesture * (52 - jab * 14)) * enterSpring;
    pose.fElbow = (-44 + gesture * (26 + jab * 12)) * enterSpring;
  } else if (action === "point_slide") {
    const sway = Math.sin(t * 4.8 + phase);
    pose.pelvisY = breath * 1.8 - gesture * 2.5;
    pose.spineRot = -2 - gesture * 2.5 + sway * 1.2 * gesture;
    pose.headRot = -3 + sway * 2.5 * gesture;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = 20;
    pose.bElbow = -62;
    const activeLift = gesture > 0.12 ? -116 + sway * 6 : -76 + Math.sin(t * 2.2) * 3;
    const activeElbow = gesture > 0.12 ? -14 + sway * 5 : -38;
    pose.fShoulder = -18 + (activeLift + 18) * enterSpring;
    pose.fElbow = -20 + (activeElbow + 20) * enterSpring;
  } else if (action === "mic_preach") {
    const wave = Math.sin(t * 6.2 + phase);
    pose.pelvisY = breath * 1.8 - gesture * 3;
    pose.spineRot = 3 + wave * 3 * gesture;
    pose.headRot = -2 + wave * 3.5 * gesture;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = -32 - gesture * 12;
    pose.bElbow = -68 - gesture * 10;
    pose.fShoulder = (-36 - gesture * (38 + wave * 12)) * enterSpring;
    pose.fElbow = (-46 - gesture * (18 - wave * 10)) * enterSpring;
  } else if (action === "hand_over") {
    const sway = Math.sin(t * 3.4 + phase);
    pose.pelvisY = breath * 2.0 - gesture * Math.abs(jab) * 2.8;
    pose.spineRot = 4 + sway * 2.6 + gesture * jab * 2.2;
    pose.headRot = -2 + sway * 3.0 + gesture * jab * 3.2;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = 24 + gesture * (36 + Math.cos(t * 7.2 + phase) * 10);
    pose.bElbow = 32 + gesture * 28;
    pose.fShoulder = (-50 + sway * 7 - gesture * (14 + jab * 10)) * enterSpring;
    pose.fElbow = (-42 + gesture * (8 + jab * 10)) * enterSpring;
  } else if (action === "tea_host") {
    const sway = Math.sin(t * 2.6 + phase);
    const nod = Math.sin(t * 4.4 + phase);
    const talkWave = Math.sin(t * 8.4 + phase);
    const talkWave2 = Math.cos(t * 7.2 + phase);
    pose.pelvisY = breath * 2.2 - gesture * Math.abs(talkWave) * 3.8;
    pose.pelvisTilt = sway * 1.8 + gesture * talkWave * 2.0;
    pose.squashX = 1 + breath * 0.015 + gesture * (talkWave * 0.022);
    pose.squashY = 1 - breath * 0.015 - gesture * (talkWave * 0.022);
    pose.spineRot = sway * 3.6 + gesture * (3.0 + talkWave * 3.4);
    pose.headRot = -sway * 2.2 + (gesture > 0.15 ? talkWave * 5.2 * gesture : nod * 3.8);
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = 26 + sway * 4 + gesture * (46 + talkWave2 * 14);
    pose.bElbow = 36 + gesture * (34 + talkWave2 * 10);
    pose.fShoulder = -36 + sway * 5 - gesture * (36 + talkWave * 16);
    pose.fElbow = -56 + nod * 6 - gesture * (8 + talkWave * 12);
  } else if (action === "fan_chill") {
    const fanBeat = Math.sin(t * 6.8 + phase);
    const sway = Math.sin(t * 2.4 + phase);
    pose.pelvisY = breath * 2.4 - gesture * Math.abs(fanBeat) * 3.0;
    pose.pelvisTilt = sway * 1.8;
    pose.spineRot = sway * 3.4 + gesture * (2.5 + fanBeat * 2.2);
    pose.headRot = -sway * 2.5 + Math.sin(t * 3.8 + phase) * 3.8 + gesture * fanBeat * 3.2;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = 28 + sway * 4 + gesture * (42 + Math.cos(t * 7.5 + phase) * 14);
    pose.bElbow = 32 + gesture * 34;
    // Fan held upright cleanly beside shoulder/chest (never poking neighbor's helmet!)
    pose.fShoulder = (-88 - gesture * 12 + fanBeat * (gesture > 0.15 ? 14 : 8)) * enterSpring;
    pose.fElbow = (-64 + fanBeat * (gesture > 0.15 ? 18 : 14)) * enterSpring;
  } else if (action === "worried_clutch") {
    const tremble = Math.sin(t * 28 + phase) * 1.4;
    const worryNod = Math.sin(t * 4.8 + phase);
    pose.pelvisY = 4 + breath * 1.8;
    pose.pelvisX = tremble;
    pose.spineRot = 5.5 + worryNod * 2.2;
    pose.headRot = worryNod * 5.2;
    pose.squashX = 0.985;
    pose.squashY = 1.015;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    // Both arms visibly lifted & clutched nervously near chest/cheeks
    pose.bShoulder = (62 - worryNod * 6) * enterSpring;
    pose.bElbow = (72 + gesture * 12) * enterSpring;
    pose.fShoulder = (-56 + worryNod * 6 - gesture * 10) * enterSpring;
    pose.fElbow = (-74 + gesture * (Math.sin(t * 9 + phase) * 10)) * enterSpring;
  } else if (action === "panic_wave") {
    const wave = Math.sin(t * 9.2 + phase);
    const bounce = Math.abs(wave);
    pose.pelvisY = -bounce * 4.5 * Math.max(0.35, gesture) + breath * 1.5;
    pose.pelvisX = Math.sin(t * 32 + phase) * 1.3;
    pose.spineRot = 5 + wave * 3.8;
    pose.headRot = -3 + Math.sin(t * 6.4 + phase) * 5.5;
    pose.squashX = 1 + bounce * 0.025;
    pose.squashY = 1 - bounce * 0.025;
    pose.lThigh = -6;
    pose.lKnee = 8;
    pose.lAnkle = -2;
    pose.rThigh = 6;
    pose.rKnee = 8;
    pose.rAnkle = -10;
    // Back arm visibly raised UP-LEFT beside cheek/ear in panic!
    pose.bShoulder = (96 + wave * 12) * enterSpring;
    pose.bElbow = (64 + Math.cos(t * 9.2 + phase) * 10) * enterSpring;
    // Front arm urgently waving debt paper!
    pose.fShoulder = (-72 + wave * (gesture > 0.15 ? 20 : 12)) * enterSpring;
    pose.fElbow = (-36 + Math.cos(t * 9.2 + phase) * (gesture > 0.15 ? 18 : 10)) * enterSpring;
  } else if (action === "show_warrant") {
    pose.pelvisY = breath * 1.8 - gesture * 2.0;
    pose.spineRot = 2 + gesture * 2.5;
    pose.headRot = -1 + gesture * jab * 2.8;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = 18 + breath * 2;
    pose.bElbow = 22;
    pose.fShoulder = (-68 - gesture * 12 + jab * 6 * gesture) * enterSpring;
    pose.fElbow = (-34 + gesture * 8) * enterSpring;
  } else if (action === "bang_gavel") {
    const hammering = isSpeaking || (t < 1.3);
    if (hammering) {
      const hitCycle = (t * 2.1 + phase) % 1;
      const up = hitCycle < 0.55 ? hitCycle / 0.55 : 0;
      const down = hitCycle >= 0.55 ? Math.min(1, (hitCycle - 0.55) / 0.16) : 0;
      const strike = hitCycle < 0.55 ? -up : -1 + down * 1.5;
      pose.pelvisY = breath * 1.6 + (down > 0.6 ? 2.5 : -up * 2.2);
      pose.spineRot = 3 + strike * 3.8;
      pose.headRot = -1 + strike * 3.2;
      pose.bShoulder = 18 + breath * 2;
      pose.bElbow = 24;
      pose.fShoulder = (-52 + strike * 52) * enterSpring;
      pose.fElbow = (-26 + (hitCycle < 0.55 ? -up * 10 : down * 10)) * enterSpring;
    } else {
      pose.pelvisY = breath * 1.6;
      pose.spineRot = 1.5 + breath * 1.2;
      pose.headRot = -breath * 1.2;
      pose.bShoulder = 18 + breath * 2;
      pose.bElbow = 24;
      pose.fShoulder = -56 * enterSpring;
      pose.fElbow = -42 * enterSpring;
    }
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
  } else if (action === "court_slump") {
    pose.pelvisY = 5 + breath * 1.5;
    pose.pelvisX = Math.sin(t * 28 + phase) * 1.2;
    pose.spineRot = 8 + Math.sin(t * 2.5 + phase) * 2.0;
    pose.headRot = 6 + Math.sin(t * 3.8 + phase) * 3.5;
    pose.lThigh = -4;
    pose.lKnee = 6;
    pose.lAnkle = -2;
    pose.rThigh = 4;
    pose.rKnee = 6;
    pose.rAnkle = -10;
    pose.bShoulder = 22 + gesture * (24 + Math.cos(t * 7 + phase) * 8);
    pose.bElbow = 30 + gesture * 22;
    pose.fShoulder = -24 - gesture * (28 + jab * 10);
    pose.fElbow = -58 - gesture * 10;
  } else if (action === "sit_shock") {
    const sh = Math.sin(t * 36) * 2.0 * Math.max(0.25, 1 - enterSpring * 0.45);
    pose.pelvisY = 39;
    pose.pelvisX = sh;
    pose.spineRot = -12 * enterSpring;
    pose.headRot = -8 * enterSpring + Math.sin(t * 22) * 2.0;
    pose.lThigh = -70;
    pose.lKnee = 72;
    pose.lAnkle = -2;
    pose.rThigh = -60;
    pose.rKnee = 62;
    pose.rAnkle = -2;
    pose.bShoulder = -108 * enterSpring;
    pose.bElbow = -56 * enterSpring;
    pose.fShoulder = -114 * enterSpring;
    pose.fElbow = -52 * enterSpring;
  } else if (action === "shock_recoil") {
    const sh = Math.sin(t * 38) * 2.4 * Math.max(0.25, 1 - enterSpring * 0.45);
    pose.pelvisX = sh;
    pose.pelvisY = -10 * enterSpring;
    pose.spineRot = -11 * enterSpring;
    pose.headRot = -8 * enterSpring + Math.sin(t * 24) * 2.5;
    pose.squashX = 0.94;
    pose.squashY = 1.06;
    pose.lThigh = -16;
    pose.lKnee = 20;
    pose.rThigh = 14;
    pose.rKnee = 16;
    pose.bShoulder = -112 * enterSpring;
    pose.bElbow = -58 * enterSpring;
    pose.fShoulder = -120 * enterSpring;
    pose.fElbow = -54 * enterSpring;
  } else if (action === "livestream_flex") {
    // Charismatic bent-elbow gesture (replaces awkward wide T-pose!)
    const groove = Math.sin(t * 5.2 + phase) * Math.max(0.25, gesture);
    pose.pelvisY = 39 + Math.abs(groove) * -3;
    pose.spineRot = groove * 4;
    pose.headRot = -groove * 4.5;
    pose.lThigh = -74;
    pose.lKnee = 74;
    pose.lAnkle = 0;
    pose.rThigh = -64;
    pose.rKnee = 64;
    pose.rAnkle = 0;
    pose.bShoulder = 22 + groove * 8;
    pose.bElbow = -68 - groove * 8;
    pose.fShoulder = -56 - groove * 12;
    pose.fElbow = -44 + groove * 10;
  } else if (action === "ride_driver") {
    const roadBump = Math.sin(t * 20) * 2.4;
    pose.pelvisY = 26 + roadBump;
    pose.spineRot = 10;
    pose.headRot = -6 + Math.sin(t * 3.5) * 2;
    pose.lThigh = -72;
    pose.lKnee = 78;
    pose.lAnkle = -6;
    pose.rThigh = -64;
    pose.rKnee = 72;
    pose.rAnkle = -6;
    pose.bShoulder = -56;
    pose.bElbow = -22;
    pose.fShoulder = -60;
    pose.fElbow = -20;
  } else if (action === "ride_passenger") {
    const roadBump = Math.sin(t * 20 + 0.5) * 2.6;
    pose.pelvisY = 24 + roadBump;
    pose.spineRot = 9;
    pose.headRot = -4 + Math.sin(t * 4.5) * 2.5;
    pose.lThigh = -62;
    pose.lKnee = 76;
    pose.lAnkle = -10;
    pose.rThigh = -54;
    pose.rKnee = 68;
    pose.rAnkle = -10;
    pose.bShoulder = -36;
    pose.bElbow = -56;
    pose.fShoulder = -44;
    pose.fElbow = -64;
  } else if (action === "peek_suspicious") {
    const lean = Math.sin(t * 2.2 + phase) * 2;
    pose.pelvisY = 2 + breath * 1.5;
    pose.spineRot = 10 + lean;
    pose.headRot = -6 + lean;
    pose.lThigh = -14;
    pose.lKnee = 16;
    pose.rThigh = 14;
    pose.rKnee = 10;
    pose.bShoulder = 22;
    pose.bElbow = -62;
    pose.fShoulder = -44;
    pose.fElbow = -70;
  }

  return pose;
}

const LegBone: React.FC<{
  hipX: number;
  thighRot: number;
  kneeRot: number;
  ankleRot: number;
  pantsColor: string;
  skinColor: string;
  shoeColor: string;
  footwear: "sneaker" | "dep_to_ong" | "slides" | "loafer";
  shorts: boolean;
  floralShorts: boolean;
  shade: number;
}> = ({ hipX, thighRot, kneeRot, ankleRot, pantsColor, skinColor, shoeColor, footwear, shorts, floralShorts, shade }) => {
  const legFill = shorts ? shadeHex(skinColor, shade) : shadeHex(pantsColor, shade);
  const thighFill = floralShorts ? "#f25f5c" : shadeHex(pantsColor, shade);

  return (
    <g transform={`translate(${hipX}, 26) rotate(${thighRot})`}>
      {/* Upper Leg / Thigh Bone */}
      <rect x={-16} y={-6} width={32} height={64} rx={14} fill={thighFill} stroke={INK} strokeWidth={4.2} />
      {floralShorts && (
        <g>
          <circle cx={-5} cy={14} r={5.5} fill="#ffd166" />
          <circle cx={7} cy={32} r={5} fill="#06d6a0" />
          <circle cx={-4} cy={42} r={4} fill="#fff3b0" />
        </g>
      )}
      {shorts && !floralShorts && (
        <rect x={-17} y={34} width={34} height={24} rx={6} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3.8} />
      )}

      {/* Knee Pivot -> Calf Bone */}
      <g transform={`translate(0, 54) rotate(${kneeRot})`}>
        <rect x={-14} y={-6} width={28} height={64} rx={12} fill={legFill} stroke={INK} strokeWidth={4.2} />
        {!shorts && (
          <line x1={-12} y1={48} x2={12} y2={48} stroke={shadeHex(pantsColor, shade * 0.65)} strokeWidth={3.2} />
        )}

        {/* Ankle Pivot -> Footwear Bone */}
        <g transform={`translate(0, 56) rotate(${ankleRot})`}>
          {footwear === "dep_to_ong" ? (
            <g>
              {/* Classic Vietnamese white honeycomb sandal (dép tổ ong) */}
              <path
                d="M -18 4 C -18 -10 26 -10 30 4 C 32 14 24 18 -14 18 C -20 18 -20 12 -18 4 Z"
                fill={shadeHex("#f5f1e6", shade)}
                stroke={INK}
                strokeWidth={3.8}
              />
              {/* Honeycomb ventilation holes */}
              {[-6, 2, 10, 18].map((hx) => (
                <g key={hx}>
                  <circle cx={hx} cy={1} r={2.2} fill="#8a8173" />
                  <circle cx={hx - 2} cy={7} r={2.2} fill="#8a8173" />
                </g>
              ))}
              <line x1={-16} y1={14} x2={28} y2={14} stroke="#c8bfa9" strokeWidth={2.5} />
            </g>
          ) : footwear === "slides" ? (
            <g>
              <rect x={-18} y={6} width={46} height={12} rx={6} fill={shadeHex(shoeColor, shade)} stroke={INK} strokeWidth={3.6} />
              <path d="M -6 8 C -2 -6 16 -6 20 8 Z" fill={shadeHex("#2c2f38", shade)} stroke={INK} strokeWidth={3.4} />
              <line x1={2} y1={1} x2={12} y2={1} stroke="#ffd166" strokeWidth={3} strokeLinecap="round" />
            </g>
          ) : footwear === "loafer" ? (
            <path
              d="M -18 2 C -16 -10 22 -8 32 4 C 34 14 24 18 -16 18 Z"
              fill={shadeHex(shoeColor, shade)}
              stroke={INK}
              strokeWidth={3.8}
            />
          ) : (
            <g>
              {/* Sporty Sneaker */}
              <path
                d="M -18 0 C -18 -12 18 -12 32 4 C 35 12 28 18 -16 18 Z"
                fill={shadeHex(shoeColor, shade)}
                stroke={INK}
                strokeWidth={3.8}
              />
              <path d="M -16 13 L 31 13" stroke="#ffffff" strokeWidth={5.2} strokeLinecap="round" />
              <path d="M -17 17 L 31 17" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
              <line x1={4} y1={-4} x2={12} y2={1} stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

const HandProp: React.FC<{ prop: string; t: number; dir: number }> = ({ prop, t, dir }) => {
  if (prop === "pointer_stick") {
    return (
      <g transform="translate(2, 4) rotate(86)">
        {/* Telescopic metallic presenter pointer extending cleanly UP-RIGHT along forearm toward 962 TỶ bar! */}
        <rect x={-16} y={-5} width={28} height={10} rx={4} fill="#2b2d42" stroke={INK} strokeWidth={2.8} />
        <line x1={10} y1={0} x2={122} y2={0} stroke={INK} strokeWidth={8.5} strokeLinecap="round" />
        <line x1={10} y1={0} x2={122} y2={0} stroke="#e2e8f0" strokeWidth={4.2} strokeLinecap="round" />
        <circle cx={124} cy={0} r={6} fill="#ffd166" stroke={INK} strokeWidth={2.8} />
      </g>
    );
  }
  if (prop === "phone") {
    const pulse = 0.78 + Math.sin(t * 9) * 0.22;
    return (
      <g transform="translate(6, 2) rotate(-14)">
        <rect x={-14} y={-24} width={28} height={48} rx={6} fill="#1d2430" stroke={INK} strokeWidth={3.4} />
        <rect x={-10} y={-19} width={20} height={36} rx={3} fill="#3a86ff" opacity={pulse} />
        <rect x={-7} y={-12} width={14} height={4} rx={2} fill="#ffd166" />
        <rect x={-7} y={-4} width={10} height={4} rx={2} fill="#ffffff" />
        <circle cx={0} cy={8} r={5} fill="#06d6a0" />
      </g>
    );
  }
  if (prop === "tra_da") {
    return (
      <g transform="translate(6, -2) rotate(4)">
        <polygon points="-13,-20 13,-20 10,20 -10,20" fill="#e89a25" stroke={INK} strokeWidth={3.2} />
        <polygon points="-12,-12 12,-12 10,20 -10,20" fill="#d97b16" opacity={0.55} />
        <rect x={-7} y={-14} width={8} height={8} rx={2} fill="#fff7dc" opacity={0.88} transform="rotate(14 -3 -10)" />
        <rect x={2} y={-11} width={7} height={7} rx={2} fill="#fff7dc" opacity={0.82} transform="rotate(-12 5 -8)" />
        <line x1={3} y1={-20} x2={9} y2={-36} stroke="#ff4d4d" strokeWidth={3.6} strokeLinecap="round" />
      </g>
    );
  }
  if (prop === "dieu_cay") {
    const puff = (t * 0.72) % 1;
    return (
      <g transform="translate(6, 2) rotate(-22)">
        {/* Vietnamese bamboo water pipe (điếu cày tre) gripped securely by hand */}
        <rect x={-9} y={-50} width={18} height={104} rx={7} fill="#c49552" stroke={INK} strokeWidth={3.6} />
        <line x1={-9} y1={-16} x2={9} y2={-16} stroke="#8f6630" strokeWidth={3.8} />
        <line x1={-9} y1={22} x2={9} y2={22} stroke="#8f6630" strokeWidth={3.8} />
        <rect x={-11} y={46} width={22} height={10} rx={4} fill="#7d5626" stroke={INK} strokeWidth={3.2} />
        <path d="M 7 24 L 25 12 L 30 18 L 9 34 Z" fill="#a87a3d" stroke={INK} strokeWidth={3.2} />
        <circle cx={29} cy={13} r={4.5} fill="#ff6b35" opacity={0.85} />
        <g opacity={Math.sin(puff * Math.PI) * 0.68}>
          <circle cx={35 + puff * 14} cy={2 - puff * 26} r={6 + puff * 5} fill="#f4f2ec" />
          <circle cx={42 + puff * 20} cy={-8 - puff * 34} r={4.5 + puff * 4.5} fill="#f4f2ec" />
        </g>
      </g>
    );
  }
  if (prop === "cash_fan") {
    return (
      <g transform="translate(10, 2) rotate(-12)">
        {[-22, -6, 10, 26].map((ang, i) => (
          <g key={i} transform={`rotate(${ang} 0 18)`}>
            <rect x={-12} y={-34} width={24} height={50} rx={3} fill={i % 2 === 0 ? "#4ecdc4" : "#67c587"} stroke={INK} strokeWidth={3} />
            <circle cx={0} cy={-10} r={5.5} fill="#e8fff5" opacity={0.75} />
          </g>
        ))}
      </g>
    );
  }
  if (prop === "debt_paper") {
    return (
      <g transform="translate(4, 0) rotate(-6)">
        <rect x={-20} y={-28} width={40} height={54} rx={4} fill="#fff5d6" stroke={INK} strokeWidth={3.4} />
        <rect x={-13} y={-20} width={26} height={6} rx={2} fill="#e63946" />
        <line x1={-13} y1={-6} x2={13} y2={-6} stroke="#444" strokeWidth={2.8} />
        <line x1={-13} y1={3} x2={13} y2={3} stroke="#444" strokeWidth={2.8} />
        <line x1={-13} y1={12} x2={6} y2={12} stroke="#444" strokeWidth={2.8} />
        <circle cx={10} cy={16} r={6} fill="none" stroke="#e63946" strokeWidth={2.8} />
      </g>
    );
  }
  if (prop === "gavel") {
    const gCycle = (t * 2.1) % 1;
    const spark = gCycle > 0.62 && gCycle < 0.84;
    return (
      <g transform="translate(2, 2)">
        {/* Turned mahogany wooden gavel handle extending cleanly along forearm +Y */}
        <rect x={-4.5} y={-2} width={9} height={44} rx={3.5} fill="#8b4513" stroke={INK} strokeWidth={3} />
        {/* Brass-banded cylindrical mallet head */}
        <rect x={-24} y={36} width={48} height={20} rx={6} fill="#6e3211" stroke={INK} strokeWidth={3.4} />
        <rect x={-16} y={36} width={5} height={20} fill="#ffd166" stroke={INK} strokeWidth={1.6} />
        <rect x={11} y={36} width={5} height={20} fill="#ffd166" stroke={INK} strokeWidth={1.6} />
        {/* Golden impact sparks flashing on the strike beat */}
        {spark && (
          <g stroke="#ffd166" strokeWidth={4} strokeLinecap="round">
            <line x1={-32} y1={46} x2={-42} y2={38} />
            <line x1={32} y1={46} x2={42} y2={38} />
            <line x1={0} y1={62} x2={0} y2={74} />
          </g>
        )}
      </g>
    );
  }
  if (prop === "warrant_doc") {
    return (
      <g transform="translate(8, 2) rotate(96)">
        <rect x={-22} y={-30} width={44} height={58} rx={4} fill="#fffdf4" stroke={INK} strokeWidth={3.4} />
        <rect x={-18} y={-24} width={36} height={15} rx={2.5} fill="#c1121f" />
        <text
          x={0}
          y={0}
          transform={`translate(0, -12) scale(${dir}, 1)`}
          textAnchor="middle"
          fill="#fff8dc"
          fontFamily='"Segoe UI", sans-serif'
          fontWeight={900}
          fontSize={12}
        >
          LỆNH
        </text>
        <line x1={-14} y1={-1} x2={14} y2={-1} stroke="#2b2d42" strokeWidth={2.8} strokeLinecap="round" />
        <line x1={-14} y1={7} x2={14} y2={7} stroke="#2b2d42" strokeWidth={2.8} strokeLinecap="round" />
        <line x1={-14} y1={15} x2={4} y2={15} stroke="#2b2d42" strokeWidth={2.8} strokeLinecap="round" />
        <circle cx={11} cy={17} r={6.5} fill="none" stroke="#c1121f" strokeWidth={2.6} />
        <circle cx={11} cy={17} r={2.2} fill="#c1121f" />
      </g>
    );
  }
  if (prop === "appliance_box") {
    return (
      <g transform="translate(8, -2) rotate(-6)">
        <rect x={-23} y={-20} width={46} height={40} rx={5} fill="#d62828" stroke={INK} strokeWidth={3.4} />
        <rect x={-23} y={-5} width={46} height={9} fill="#ffd166" stroke={INK} strokeWidth={2} />
        <rect x={-4} y={-20} width={8} height={40} fill="#ffd166" stroke={INK} strokeWidth={2} />
        <rect x={-16} y={-14} width={32} height={15} rx={3} fill="#fff8dc" stroke={INK} strokeWidth={2} />
        <text
          x={0}
          y={0}
          transform={`translate(0, -3) scale(${dir}, 1)`}
          textAnchor="middle"
          fill="#c1121f"
          fontFamily='"Segoe UI", sans-serif'
          fontWeight={900}
          fontSize={11}
        >
          45TR
        </text>
      </g>
    );
  }
  if (prop === "bamboo_fan") {
    const breezeOp = 0.45 + Math.abs(Math.sin(t * 6.8)) * 0.4;
    return (
      <g transform="translate(2, 4)">
        {/* Subtle animated breeze arcs */}
        <g opacity={breezeOp} fill="none" stroke="#90e0ef" strokeWidth={3.2} strokeLinecap="round">
          <path d="M 32 28 Q 42 42 32 56" />
          <path d="M 41 22 Q 52 42 41 62" />
        </g>
        {/* Woven bamboo fan handle */}
        <rect x={-4} y={-2} width={8} height={24} rx={3} fill="#a87a3d" stroke={INK} strokeWidth={2.8} />
        {/* Woven paddle blade */}
        <rect x={-24} y={18} width={48} height={48} rx={16} fill="#f3c978" stroke="#d62828" strokeWidth={4} />
        <rect x={-24} y={18} width={48} height={48} rx={16} fill="none" stroke={INK} strokeWidth={2.8} />
        {/* Crisscross bamboo weave lines */}
        <g stroke="#c49552" strokeWidth={2} strokeLinecap="round" opacity={0.85}>
          <line x1={-14} y1={26} x2={14} y2={58} />
          <line x1={-4} y1={22} x2={18} y2={48} />
          <line x1={-18} y1={38} x2={4} y2={62} />
          <line x1={14} y1={26} x2={-14} y2={58} />
          <line x1={4} y1={22} x2={-18} y2={48} />
          <line x1={18} y1={38} x2={-4} y2={62} />
        </g>
      </g>
    );
  }
  if (prop === "helmet_hold") {
    return (
      <g transform="translate(10, 12) rotate(12)">
        <path d="M -26 6 A 26 24 0 1 1 26 6 Z" fill="#00b14f" stroke={INK} strokeWidth={3.8} />
        <rect x={-6} y={-18} width={12} height={24} rx={3} fill="#ffffff" />
        <path d="M -26 6 L 26 6" stroke={INK} strokeWidth={4} />
      </g>
    );
  }
  return null;
};

const ArmBone: React.FC<{
  shoulderX: number;
  shoulderY: number;
  shoulderRot: number;
  elbowRot: number;
  sleeveColor: string;
  skinColor: string;
  shortSleeve: boolean;
  sleeveStripe?: string;
  shade: number;
  prop?: string | null;
  t: number;
  dir: number;
}> = ({ shoulderX, shoulderY, shoulderRot, elbowRot, sleeveColor, skinColor, shortSleeve, sleeveStripe, shade, prop, t, dir }) => {
  const upperFill = shadeHex(sleeveColor, shade);
  const lowerFill = shortSleeve ? shadeHex(skinColor, shade) : shadeHex(sleeveColor, shade * 0.96);

  return (
    <g transform={`translate(${shoulderX}, ${shoulderY}) rotate(${shoulderRot})`}>
      {/* Upper Arm Bone */}
      <rect x={-13} y={-8} width={26} height={54} rx={13} fill={upperFill} stroke={INK} strokeWidth={4} />
      {sleeveStripe && !shortSleeve && (
        <line x1={0} y1={0} x2={0} y2={42} stroke={sleeveStripe} strokeWidth={5.5} strokeLinecap="round" />
      )}

      {/* Elbow Pivot -> Forearm Bone */}
      <g transform={`translate(0, 42) rotate(${elbowRot})`}>
        <rect x={-12} y={-6} width={24} height={50} rx={12} fill={lowerFill} stroke={INK} strokeWidth={4} />
        {sleeveStripe && !shortSleeve && (
          <line x1={0} y1={2} x2={0} y2={34} stroke={sleeveStripe} strokeWidth={5} strokeLinecap="round" />
        )}
        {!shortSleeve && (
          <rect x={-13} y={32} width={26} height={10} rx={4} fill={shadeHex(sleeveColor, shade * 0.72)} stroke={INK} strokeWidth={3.2} />
        )}

        {/* Wrist / Hand Bone */}
        <g transform="translate(0, 46)">
          {prop && prop !== "pointer_stick" ? (
            <>
              <circle cx={0} cy={4} r={13} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3.8} />
              <HandProp prop={prop} t={t} dir={dir} />
              {/* Subtle gripping thumb wrapping cleanly in front of held prop */}
              <circle cx={8} cy={1} r={5.8} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3} />
            </>
          ) : (
            <>
              {prop === "pointer_stick" && <HandProp prop={prop} t={t} dir={dir} />}
              <circle cx={0} cy={4} r={13.5} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3.8} />
              <circle cx={8.5} cy={0} r={5.5} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3} />
            </>
          )}
        </g>
      </g>
    </g>
  );
};

export const UrbanChibiRig: React.FC<UrbanChibiRigProps> = ({
  charDef,
  x,
  y,
  scale,
  facing,
  expression,
  action,
  chairColor,
  mouthOpen,
  isSpeaking = false,
  propOverride,
  actionFrame,
  dimmed,
  stickerOutline = true,
  phase,
  sceneFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enterSpring = spring({
    frame: actionFrame !== undefined ? actionFrame : sceneFrame,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.75 },
  });

  const skin = charDef.skin || "#ffd3b0";
  const hair = charDef.hair_color || "#221d1a";
  const hairStyle = charDef.hair_style || "vn_short_messy";
  const outfitStyle = charDef.outfit_style || "grab_driver";
  const outer = charDef.outfit_color || "#00b14f";
  const inner = charDef.inner_color || "#ffffff";
  const accent = charDef.accent_color || "#ffd166";
  const pants = charDef.pants_color || "#293241";
  const shoe = charDef.shoe_color || "#2b2d42";
  const feats = new Set(charDef.face_features || []);

  const shortSleeve = outfitStyle === "bao_thu" || outfitStyle === "tin_dung_den";
  const autoPassengerHelmet =
    action === "ride_passenger" && hairStyle !== "helmet_green" && hairStyle !== "helmet_cyan";
  const renderHairStyle = autoPassengerHelmet ? "helmet_green" : hairStyle;
  const isShorts = outfitStyle === "bao_thu" || outfitStyle === "chu_tich_lua_ga";
  const isFloralShorts = outfitStyle === "chu_tich_lua_ga";
  const footwear: "sneaker" | "dep_to_ong" | "slides" | "loafer" =
    outfitStyle === "chu_tich_lua_ga"
      ? "dep_to_ong"
      : outfitStyle === "bao_thu" || outfitStyle === "co_mai"
        ? "slides"
        : outfitStyle === "tin_dung_den" ||
            outfitStyle === "sep_k" ||
            outfitStyle === "shark_suit" ||
            outfitStyle === "pr_staff" ||
            outfitStyle === "police_vn" ||
            outfitStyle === "judge_robe" ||
            outfitStyle === "defendant_shark"
          ? "loafer"
          : "sneaker";
  const sleeveStripe =
    outfitStyle === "grab_driver" || outfitStyle === "xanh_sm_driver" ? "#ffffff" : undefined;

  const talkEnergy = Math.max(mouthOpen > 0.08 ? 0.55 + mouthOpen * 0.45 : 0, isSpeaking ? 0.72 : 0);
  const pose = solvePose(action, t, phase, enterSpring, mouthOpen, talkEnergy, isSpeaking);
  const totalScale = (charDef.scale || 1.0) * scale;
  const dir = facing === -1 ? -1 : 1;

  // Blinking & eyes
  const isBlinking = (t + phase * 0.37) % 3.6 > 3.44;
  const closed =
    expression === "sigh_closed" ||
    expression === "laugh_closed" ||
    (isBlinking && expression !== "shocked" && expression !== "panicked");

  const mOpen = Math.max(0, Math.min(1, mouthOpen));
  const basePupil = expression === "skeptical" || expression === "smug" ? 4.5 : 3.0;
  const pupilShift = isSpeaking
    ? basePupil + Math.sin(t * 3.2 + phase) * 0.9
    : expression === "worried"
      ? Math.sin(t * 4.5 + phase) * 4.2
      : Math.sin(t * 1.45 + phase * 1.7) * 3.2;
  const jitter = expression === "panicked" || expression === "shocked" ? Math.sin(t * 42) * 1.8 : 0;

  // Standing straight leg gap (avoid pinched X-legs!)
  const legSpreadExtra =
    action === "point_slide" ||
    action === "mic_preach" ||
    action === "idle" ||
    action === "hand_over" ||
    action === "point_argue" ||
    action === "tea_host" ||
    action === "fan_chill" ||
    action === "worried_clutch" ||
    action === "panic_wave" ||
    action === "show_warrant" ||
    action === "bang_gavel" ||
    action === "court_slump"
      ? 6
      : 0;

  // Assign prop cleanly (respecting per-line propOverride including explicit null)
  const resolvedProp = propOverride !== undefined ? propOverride : (charDef.prop || null);
  const frontProp = action === "shock_recoil" && resolvedProp !== "debt_paper" ? null : resolvedProp;
  const backProp = null;

  // Lightweight GPU/Skia-friendly CSS white sticker rim (avoids heavy SVG feMorphology bitmap crashes on Linux VPS)
  const rigFilter = [
    stickerOutline
      ? "drop-shadow(3.5px 0px 0px #fffdf7) drop-shadow(-3.5px 0px 0px #fffdf7) drop-shadow(0px 3.5px 0px #fffdf7) drop-shadow(0px -3.5px 0px #fffdf7) drop-shadow(0px 5px 3px rgba(24,18,14,0.22))"
      : "",
    dimmed ? "brightness(0.92)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Built-in grounded Vietnamese plastic stool for seated actions -> NEVER drifts away from character!
  const isSeatedOnStool =
    action === "sit_stool" ||
    action === "sit_talk" ||
    action === "sit_shock" ||
    action === "smoke_dieu_cay" ||
    action === "drink_tra_da" ||
    action === "check_phone" ||
    action === "livestream_flex";
  const resolvedChair =
    chairColor === "none"
      ? null
      : chairColor || (action === "livestream_flex" ? "#219ebc" : "#e63946");

  return (
    <g
      transform={`translate(${x + pose.pelvisX}, ${y}) scale(${totalScale * dir}, ${totalScale})`}
    >
      {/* Ground Contact Shadow (hidden on scooter since scooter casts its own shadow) */}
      {action !== "ride_driver" && action !== "ride_passenger" && (
        <ellipse
          cx={isSeatedOnStool ? -2 : 0}
          cy={URBAN_CHIBI_FOOT_Y}
          rx={isSeatedOnStool ? 66 : Math.max(40, 62 - Math.abs(pose.pelvisY) * 0.45)}
          ry={13}
          fill="rgba(34, 24, 18, 0.28)"
        />
      )}

      {/* Grounded Plastic Stool centered directly beneath pelvis, legs touching exact floor y=152! */}
      {isSeatedOnStool && resolvedChair && (
        <g transform="translate(0, 68)">
          <path
            d="M -46 10 L -52 84 L -34 84 L -28 24 L 28 24 L 34 84 L 52 84 L 46 10 Z"
            fill={resolvedChair}
            stroke={INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
          <rect x={-56} y={-2} width={112} height={18} rx={7} fill={resolvedChair} stroke={INK} strokeWidth={4.2} />
          <line x1={-36} y1={5} x2={36} y2={5} stroke="rgba(255,255,255,0.45)" strokeWidth={3.2} strokeLinecap="round" />
        </g>
      )}

      {/* Articulated Hierarchical Character Skeleton */}
      <g
        style={{ filter: rigFilter || undefined }}
        transform={`translate(0, ${pose.pelvisY}) rotate(${pose.pelvisTilt}) scale(${pose.squashX}, ${pose.squashY})`}
      >
        {/* 1. Back Leg Bone */}
        <LegBone
          hipX={-24 - legSpreadExtra}
          thighRot={pose.lThigh}
          kneeRot={pose.lKnee}
          ankleRot={pose.lAnkle}
          pantsColor={pants}
          skinColor={skin}
          shoeColor={shoe}
          footwear={footwear}
          shorts={isShorts}
          floralShorts={isFloralShorts}
          shade={0.88}
        />

        {/* 2. Front Leg Bone */}
        <LegBone
          hipX={24 + legSpreadExtra}
          thighRot={pose.rThigh}
          kneeRot={pose.rKnee}
          ankleRot={pose.rAnkle}
          pantsColor={pants}
          skinColor={skin}
          shoeColor={shoe}
          footwear={footwear}
          shorts={isShorts}
          floralShorts={isFloralShorts}
          shade={1.0}
        />

        {/* 3. Spine / Torso Pivot (parent of Arms + Neck/Head!) */}
        <g transform={`translate(0, 24) rotate(${pose.spineRot})`}>
          {/* Sleek Steel-Blue Shark Dorsal Fin behind shoulders (proud upright vs wilted droopy in court!) */}
          {outfitStyle === "shark_suit" && (
            <g transform="translate(-44, -64)">
              <path
                d="M 8 28 C -28 24 -76 28 -96 42 C -84 12 -64 -26 -24 -42 C -2 -48 16 -26 22 10 Z"
                fill="#4a7c9b"
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              <path
                d="M -68 24 C -58 2 -40 -20 -16 -30"
                fill="none"
                stroke="#8cbcd9"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
            </g>
          )}
          {outfitStyle === "defendant_shark" && (
            <g transform="translate(-42, -52)">
              {/* Hilariously deflated, wilted shark dorsal fin drooping straight downward! */}
              <path
                d="M 10 -6 C -26 -10 -64 4 -78 48 C -60 40 -42 36 -26 42 C -12 30 6 16 14 10 Z"
                fill="#4a7c9b"
                stroke={INK}
                strokeWidth={4.4}
                strokeLinejoin="round"
              />
              <path
                d="M -60 30 C -44 10 -24 2 -4 2"
                fill="none"
                stroke="#8cbcd9"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 3a. Back Arm Bone */}
          <ArmBone
            shoulderX={-54}
            shoulderY={-74}
            shoulderRot={pose.bShoulder}
            elbowRot={pose.bElbow}
            sleeveColor={outer}
            skinColor={skin}
            shortSleeve={shortSleeve}
            sleeveStripe={sleeveStripe}
            shade={0.9}
            prop={backProp}
            t={t}
            dir={dir}
          />

          {/* 3b. Torso Body (Chunky Cute Urban Chibi Silhouette) */}
          <g transform="translate(0, -50)">
            <path
              d={
                outfitStyle === "chu_tich_lua_ga"
                  ? "M -52 -42 Q 0 -54 52 -42 C 64 -10 64 22 56 44 Q 0 52 -56 44 C -64 22 -64 -10 -52 -42 Z"
                  : "M -52 -42 Q 0 -54 52 -42 C 66 -8 66 36 58 64 Q 0 74 -58 64 C -66 36 -66 -8 -52 -42 Z"
              }
              fill={outer}
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {/* Floral boxer waistband peeking hilariously below Fake Chairman's suit jacket! */}
            {outfitStyle === "chu_tich_lua_ga" && (
              <g>
                <path d="M -52 42 Q 0 50 52 42 L 54 74 Q 0 82 -54 74 Z" fill="#f25f5c" stroke={INK} strokeWidth={4.2} />
                <circle cx={-28} cy={58} r={8} fill="#ffd166" />
                <circle cx={6} cy={62} r={8.5} fill="#06d6a0" />
                <circle cx={34} cy={56} r={7.5} fill="#fff3b0" />
                <circle cx={-8} cy={52} r={5} fill="#fff3b0" />
              </g>
            )}

            {/* Outfit-specific Vietnamese Details */}
            {outfitStyle === "grab_driver" && (
              <g>
                {/* Iconic Green & White V-chevron ride-hailing windbreaker */}
                <path
                  d="M -56 -22 L 0 8 L 56 -22 L 58 6 L 0 34 L -58 6 Z"
                  fill="#ffffff"
                  stroke={INK}
                  strokeWidth={3.2}
                />
                <line x1={0} y1={-46} x2={0} y2={66} stroke={INK} strokeWidth={3.4} />
                {/* Sport collar */}
                <path d="M -26 -46 Q 0 -30 26 -46 L 20 -58 Q 0 -48 -20 -58 Z" fill="#008c3e" stroke={INK} strokeWidth={3.5} />
                {/* Subtle stylized chest badge */}
                <rect x={16} y={-22} width={22} height={11} rx={4} fill="#00b14f" stroke={INK} strokeWidth={2.2} />
                <line x1={21} y1={-16.5} x2={33} y2={-16.5} stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" />
              </g>
            )}

            {outfitStyle === "xanh_sm_driver" && (
              <g>
                {/* Iconic Cyan-Teal EV driver jacket */}
                <path d="M -56 -14 Q 0 12 56 -14 L 58 6 Q 0 30 -58 6 Z" fill="#e8fffd" stroke={INK} strokeWidth={3.0} />
                <polygon points="-24,-46 0,-18 24,-46" fill="#173447" stroke={INK} strokeWidth={3.2} />
                <line x1={0} y1={-18} x2={0} y2={66} stroke="#0f2938" strokeWidth={3.4} />
                <rect x={16} y={-24} width={24} height={10} rx={4} fill="#173447" />
                <line x1={21} y1={-19} x2={35} y2={-19} stroke="#00e5d4" strokeWidth={2.6} strokeLinecap="round" />
              </g>
            )}

            {outfitStyle === "bao_thu" && (
              <g>
                {/* Graphic streetwear tee + diagonal black crossbody sling bag */}
                <path d="M -22 -46 Q 0 -30 22 -46" fill="none" stroke={INK} strokeWidth={3.5} />
                <path d="M -22 -14 L -6 -22 L -12 -4 L 8 -14" fill="none" stroke="#ffd166" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M -24 22 Q 0 38 24 22" fill="none" stroke="#ffd166" strokeWidth={4.5} strokeLinecap="round" />
                {/* Crossbody Sling Bag */}
                <path d="M -46 -38 L 48 44" stroke="#1e222b" strokeWidth={13} strokeLinecap="round" />
                <path d="M -46 -38 L 48 44" stroke={INK} strokeWidth={15} strokeLinecap="round" opacity={0.25} />
                <rect x={-16} y={-4} width={44} height={26} rx={10} transform="rotate(36 6 9)" fill="#2a2f3d" stroke={INK} strokeWidth={3.8} />
                <line x1={-6} y1={3} x2={16} y2={19} stroke="#ffd166" strokeWidth={2.6} strokeLinecap="round" />
              </g>
            )}

            {outfitStyle === "chu_tich_lua_ga" && (
              <g>
                {/* Sharp dark blazer + crisp white shirt + red tie on top (paired with floral boxer shorts below!) */}
                <polygon points="-24,-46 0,24 24,-46" fill="#ffffff" stroke={INK} strokeWidth={3.2} />
                <polygon points="-7,-44 7,-44 10,10 0,24 -10,10" fill="#e63946" stroke={INK} strokeWidth={3.0} />
                {/* Blazer lapels */}
                <polygon points="-24,-46 -40,-6 -4,26" fill={shadeHex(outer, 0.8)} stroke={INK} strokeWidth={3.2} />
                <polygon points="24,-46 40,-6 4,26" fill={shadeHex(outer, 0.8)} stroke={INK} strokeWidth={3.2} />
                <rect x={22} y={-14} width={16} height={5} rx={2} fill="#ffd166" />
                <circle cx={0} cy={38} r={4.5} fill="#ffd166" stroke={INK} strokeWidth={2.2} />
              </g>
            )}

            {outfitStyle === "tin_dung_den" && (
              <g>
                {/* Unbuttoned Hawaiian/floral shirt + inner vest + chunky gold chain */}
                <polygon points="-24,-46 -18,66 18,66 24,-46" fill={inner} stroke={INK} strokeWidth={3.2} />
                {/* Tropical flowers */}
                <circle cx={-38} cy={-10} r={10} fill="#ffd166" />
                <circle cx={-38} cy={-10} r={4} fill="#e63946" />
                <circle cx={38} cy={14} r={11} fill="#06d6a0" />
                <circle cx={38} cy={14} r={4.5} fill="#ffd166" />
                <circle cx={-34} cy={36} r={9} fill="#ffd166" />
                {/* Chunky Gold Chain */}
                <path
                  d="M -22 -42 Q 0 -6 22 -42"
                  fill="none"
                  stroke={INK}
                  strokeWidth={11}
                  strokeLinecap="round"
                />
                <path
                  d="M -22 -42 Q 0 -6 22 -42"
                  fill="none"
                  stroke="#ffd166"
                  strokeWidth={6.5}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              </g>
            )}

            {outfitStyle === "sinh_vien_nan_nhan" && (
              <g>
                <path d="M -22 -46 Q 0 -28 22 -46" fill="none" stroke={INK} strokeWidth={3.5} />
                <line x1={-12} y1={-38} x2={-12} y2={-6} stroke={accent} strokeWidth={3.2} strokeLinecap="round" />
                <line x1={12} y1={-38} x2={12} y2={-6} stroke={accent} strokeWidth={3.2} strokeLinecap="round" />
                <rect x={-36} y={24} width={72} height={30} rx={12} fill={shadeHex(outer, 0.88)} stroke={INK} strokeWidth={3.2} />
              </g>
            )}

            {outfitStyle === "co_mai" && (
              <g>
                {/* Classic Vietnamese Auntie Floral Áo Bà Ba + Apron */}
                <path d="M -22 -46 Q 0 -30 22 -46" fill="none" stroke={INK} strokeWidth={3.5} />
                <line x1={0} y1={-34} x2={0} y2={66} stroke={INK} strokeWidth={3} />
                {[-32, 32].map((fx) => (
                  <g key={fx}>
                    <circle cx={fx} cy={-12} r={8} fill="#ffd166" />
                    <circle cx={fx} cy={-12} r={3.5} fill="#e63946" />
                  </g>
                ))}
                {/* Apron pocket */}
                <path d="M -38 8 L 38 8 L 42 66 Q 0 74 -42 66 Z" fill={inner} stroke={INK} strokeWidth={3.4} />
                <rect x={-22} y={24} width={44} height={26} rx={6} fill={shadeHex(inner, 0.9)} stroke={INK} strokeWidth={2.8} />
              </g>
            )}

            {outfitStyle === "sep_k" && (
              <g>
                {/* Luxury Dark Shadow Boss Suit + Crimson Pocket Square + Jade Pin */}
                <polygon points="-24,-46 0,28 24,-46" fill="#1b1f2b" stroke={INK} strokeWidth={3.2} />
                <polygon points="-6,-44 6,-44 9,14 0,26 -9,14" fill="#c1121f" stroke={INK} strokeWidth={2.8} />
                <polygon points="-24,-46 -44,-4 -4,30" fill="#2c3345" stroke={INK} strokeWidth={3.2} />
                <polygon points="24,-46 44,-4 4,30" fill="#2c3345" stroke={INK} strokeWidth={3.2} />
                <polygon points="22,-14 38,-14 34,-4 22,-4" fill="#e63946" />
                <circle cx={-28} cy={-10} r={5} fill="#06d6a0" stroke={INK} strokeWidth={2} />
              </g>
            )}

            {outfitStyle === "pr_staff" && (
              <g>
                {/* Sky-blue corporate shirt + navy vest panels + maroon tie + employee lanyard ID card */}
                <polygon points="-24,-46 0,34 24,-46" fill="#d8f3ff" stroke={INK} strokeWidth={3.2} />
                <polygon points="-7,-44 7,-44 10,16 0,28 -10,16" fill="#9b2226" stroke={INK} strokeWidth={2.6} />
                <polygon points="-24,-46 -46,-6 -4,34" fill="#223354" stroke={INK} strokeWidth={3.2} />
                <polygon points="24,-46 46,-6 4,34" fill="#223354" stroke={INK} strokeWidth={3.2} />
                {/* Corporate lanyard & hanging white ID badge */}
                <path d="M -18 -46 L -12 8 M 18 -46 L 12 8" fill="none" stroke="#ffd166" strokeWidth={3.5} strokeLinecap="round" />
                <rect x={-16} y={8} width={32} height={24} rx={4} fill="#ffffff" stroke={INK} strokeWidth={2.8} />
                <rect x={-12} y={12} width={24} height={6} rx={2} fill="#0077b6" />
                <line x1={-10} y1={23} x2={10} y2={23} stroke="#495057" strokeWidth={2.5} strokeLinecap="round" />
                <line x1={-10} y1={28} x2={4} y2={28} stroke="#495057" strokeWidth={2.5} strokeLinecap="round" />
              </g>
            )}

            {outfitStyle === "police_vn" && (
              <g>
                {/* Warm olive-khaki Vietnamese police uniform */}
                <polygon points="-24,-46 0,24 24,-46" fill="#e8efd2" stroke={INK} strokeWidth={3.2} />
                <polygon points="-6,-44 6,-44 8,14 0,26 -8,14" fill="#364d2d" stroke={INK} strokeWidth={2.6} />
                {/* Red collar/epaulet shoulder patches with tiny gold stars */}
                <path d="M -54 -40 L -22 -46 L -20 -34 L -50 -26 Z" fill="#c1121f" stroke={INK} strokeWidth={2.6} />
                <path d="M 54 -40 L 22 -46 L 20 -34 L 50 -26 Z" fill="#c1121f" stroke={INK} strokeWidth={2.6} />
                <circle cx={-38} cy={-36} r={3} fill="#ffd166" />
                <circle cx={38} cy={-36} r={3} fill="#ffd166" />
                {/* Chest uniform pockets */}
                <rect x={-44} y={-8} width={28} height={20} rx={3} fill="#76854b" stroke={INK} strokeWidth={2.5} />
                <rect x={16} y={-8} width={28} height={20} rx={3} fill="#76854b" stroke={INK} strokeWidth={2.5} />
                {/* Metallic gold-rimmed chest badge on left chest */}
                <rect x={20} y={-24} width={20} height={11} rx={3} fill="#c1121f" stroke="#ffd166" strokeWidth={2.2} />
                <circle cx={30} cy={-18.5} r={2.8} fill="#ffd166" />
                {/* Dark leather service belt + gold buckle */}
                <rect x={-60} y={36} width={120} height={14} rx={3} fill="#2b241f" stroke={INK} strokeWidth={3} />
                <rect x={-11} y={34} width={22} height={18} rx={3} fill="#ffd166" stroke={INK} strokeWidth={2.6} />
              </g>
            )}

            {outfitStyle === "judge_robe" && (
              <g>
                {/* Dignified charcoal-black judicial robe + crisp white shirt + crimson/gold collar ribbon */}
                <polygon points="-24,-46 0,26 24,-46" fill="#ffffff" stroke={INK} strokeWidth={3.2} />
                {/* Crimson & gold judicial sash ribbon */}
                <path d="M -26 -46 L 0 22 L 26 -46 L 14 -46 L 0 -6 L -14 -46 Z" fill="#c1121f" stroke={INK} strokeWidth={2.6} />
                <path d="M -18 -46 L 0 8 L 18 -46" fill="none" stroke="#ffd166" strokeWidth={3.5} strokeLinejoin="round" />
                {/* Structured vertical robe pleats */}
                <line x1={-32} y1={-4} x2={-36} y2={62} stroke="#0f131c" strokeWidth={3.6} strokeLinecap="round" />
                <line x1={32} y1={-4} x2={36} y2={62} stroke="#0f131c" strokeWidth={3.6} strokeLinecap="round" />
                <line x1={0} y1={24} x2={0} y2={65} stroke="#0f131c" strokeWidth={3.4} strokeLinecap="round" />
                {/* Gold judicial lapel pin */}
                <circle cx={-30} cy={-16} r={5.5} fill="#ffd166" stroke={INK} strokeWidth={2} />
              </g>
            )}

            {outfitStyle === "defendant_shark" && (
              <g>
                {/* Rumpled off-white collared shirt, subtle stripes, open collar (NO tie!) + #001 badge */}
                <line x1={-36} y1={-42} x2={-36} y2={64} stroke="#cbd5e1" strokeWidth={2.4} />
                <line x1={-18} y1={-12} x2={-18} y2={64} stroke="#cbd5e1" strokeWidth={2.4} />
                <line x1={18} y1={-12} x2={18} y2={64} stroke="#cbd5e1" strokeWidth={2.4} />
                <line x1={36} y1={-42} x2={36} y2={64} stroke="#cbd5e1" strokeWidth={2.4} />
                {/* Open rumpled collar */}
                <polygon points="-24,-46 0,-12 24,-46" fill={warmShadeHex(skin, 0.94)} stroke={INK} strokeWidth={3.2} />
                <polygon points="-28,-46 -6,-26 -20,-16" fill="#e2e8f0" stroke={INK} strokeWidth={2.8} />
                <polygon points="28,-46 6,-26 20,-16" fill="#e2e8f0" stroke={INK} strokeWidth={2.8} />
                {/* Subtle crease lines */}
                <path d="M -30 22 Q -10 28 8 18" fill="none" stroke="#94a3b8" strokeWidth={2.4} strokeLinecap="round" />
                <path d="M 10 42 Q 26 48 42 36" fill="none" stroke="#94a3b8" strokeWidth={2.4} strokeLinecap="round" />
                {/* Pinned white defendant tag: #001 (always forward-reading regardless of facing!) */}
                <rect x={14} y={-8} width={34} height={22} rx={3} fill="#ffffff" stroke={INK} strokeWidth={2.8} />
                <text
                  x={0}
                  y={0}
                  transform={`translate(31, 7) scale(${dir}, 1)`}
                  textAnchor="middle"
                  fill="#c1121f"
                  fontFamily='"Segoe UI", sans-serif'
                  fontWeight={900}
                  fontSize={12}
                >
                  #001
                </text>
              </g>
            )}

            {outfitStyle === "shark_suit" && (
              <g>
                {/* Tailored Charcoal Suit + Crisp White Shirt + Royal-Blue Power Tie + Gold Lapel Pin */}
                <polygon points="-24,-46 0,30 24,-46" fill="#ffffff" stroke={INK} strokeWidth={3.2} />
                <polygon points="-7,-44 7,-44 11,16 0,28 -11,16" fill="#1d63dc" stroke={INK} strokeWidth={2.9} />
                <polygon points="-24,-46 -44,-4 -4,32" fill="#32394a" stroke={INK} strokeWidth={3.2} />
                <polygon points="24,-46 44,-4 4,32" fill="#32394a" stroke={INK} strokeWidth={3.2} />
                {/* Pocket square */}
                <polygon points="22,-14 38,-14 36,-4 22,-4" fill="#90e0ef" stroke={INK} strokeWidth={2} />
                {/* Gold lapel badge */}
                <circle cx={-26} cy={-8} r={4.8} fill="#ffd166" stroke={INK} strokeWidth={2} />
                {/* Jacket buttons */}
                <circle cx={0} cy={40} r={4.5} fill="#ffd166" stroke={INK} strokeWidth={2.2} />
                <circle cx={0} cy={55} r={4.2} fill="#1b1f29" stroke={INK} strokeWidth={2} />
              </g>
            )}
          </g>

          {/* 3c. Neck & Squircle-Head Bone (Distinct from Horror round head!) */}
          <g transform={`translate(0, ${-104 + pose.headY}) rotate(${pose.headRot})`}>
            {/* Neck */}
            <rect x={-16} y={-8} width={32} height={24} rx={10} fill={warmShadeHex(skin, 0.86)} stroke={INK} strokeWidth={3.8} />

            {/* Back Hair (for mullet / auntie bun) */}
            {hairStyle === "mullet_blonde" && (
              <path
                d="M -98 -28 L -116 14 L -94 8 L -108 32 L -74 18 L 74 18 L 108 32 L 94 8 L 116 14 L 98 -28 Z"
                fill={shadeHex(hair, 0.88)}
                stroke={INK}
                strokeWidth={4.2}
                strokeLinejoin="round"
              />
            )}
            {hairStyle === "auntie_bun" && !autoPassengerHelmet && (
              <g>
                <circle cx={0} cy={-166} r={34} fill={hair} stroke={INK} strokeWidth={4.4} />
                <line x1={-46} y1={-158} x2={46} y2={-174} stroke="#d62828" strokeWidth={7} strokeLinecap="round" />
              </g>
            )}

            {/* Cute Ears */}
            {[-98, 98].map((ex) => (
              <g key={ex} transform={`translate(${ex}, -46)`}>
                <ellipse cx={0} cy={0} rx={16} ry={20} fill={warmShadeHex(skin, 0.94)} stroke={INK} strokeWidth={4.2} />
                <path d={ex < 0 ? "M 4 -6 Q -5 0 4 6" : "M -4 -6 Q 5 0 -4 6"} fill="none" stroke={warmShadeHex(skin, 0.72)} strokeWidth={3} strokeLinecap="round" />
              </g>
            ))}

            {/* Squircle Chubby-Cheeked Head (Brand-New Urban Chibi Silhouette!) */}
            <path
              d="M 0 -138 C 68 -138 102 -114 100 -54 C 102 -8 84 14 0 14 C -84 14 -102 -8 -100 -54 C -102 -114 -68 -138 0 -138 Z"
              fill={skin}
              stroke={INK}
              strokeWidth={4.8}
            />
            {/* Warm Rosy 2-Tone Cel-Shading Crescent along right/bottom cheek */}
            <path
              d="M 74 -112 C 98 -88 98 -42 92 -12 C 82 6 48 12 -20 12 C 36 8 72 -4 80 -34 C 86 -64 84 -92 74 -112 Z"
              fill={warmShadeHex(skin, 0.88)}
              opacity={0.72}
            />
            {/* Warm Cheek Blushes */}
            <ellipse cx={-62} cy={-26} rx={15} ry={8} fill="#ff8577" opacity={0.32} />
            <ellipse cx={62} cy={-26} rx={15} ry={8} fill="#ff8577" opacity={0.32} />

            {/* Eyebags (for stressed/scammed victims) */}
            {(feats.has("eyebags") || expression === "panicked") &&
              [-38, 38].map((ex) => (
                <path key={ex} d={`M ${ex - 16} -28 Q ${ex} -20 ${ex + 16} -28`} fill="none" stroke="#8c7291" strokeWidth={3.2} strokeLinecap="round" />
              ))}

            {/* Expressive Urban Chibi Eyes */}
            {[-1, 1].map((side) => {
              const ex = side * 38;
              const ey = -52;
              return (
                <g key={side} transform={`translate(${ex}, ${ey})`}>
                  {closed ? (
                    <path
                      d={expression === "laugh_closed" ? "M -15 4 Q 0 -12 15 4" : "M -15 0 Q 0 11 15 0"}
                      fill="none"
                      stroke={INK}
                      strokeWidth={4.8}
                      strokeLinecap="round"
                    />
                  ) : expression === "panicked" || expression === "shocked" ? (
                    <>
                      <circle cx={0} cy={0} r={20} fill="#ffffff" stroke={INK} strokeWidth={4} />
                      <circle cx={jitter} cy={jitter} r={5.5} fill={INK} />
                    </>
                  ) : expression === "smug" || expression === "skeptical" || expression === "chill" ? (
                    <>
                      {/* Witty half-lidded satirical cartoon eye! */}
                      <ellipse cx={0} cy={2} rx={18} ry={16} fill="#ffffff" stroke={INK} strokeWidth={3.8} />
                      <circle cx={pupilShift} cy={3} r={8.5} fill={INK} />
                      <circle cx={pupilShift - 2.5} cy={0} r={2.8} fill="#ffffff" />
                      {/* Heavy upper eyelid */}
                      <path d="M -20 -4 L 20 -4 L 20 -20 L -20 -20 Z" fill={skin} />
                      <line x1={-19} y1={-4} x2={19} y2={-4} stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      {/* Lively cheerful pop-chibi eye */}
                      <ellipse cx={0} cy={0} rx={17} ry={19} fill="#ffffff" stroke={INK} strokeWidth={3.8} />
                      <circle cx={pupilShift} cy={1} r={11.5} fill="#2b1e19" />
                      <circle cx={pupilShift - 4} cy={-5} r={4.2} fill="#ffffff" />
                      <circle cx={pupilShift + 4} cy={5} r={2} fill="#ffffff" />
                    </>
                  )}
                </g>
              );
            })}

            {/* Smooth Curved Cartoon Eyebrows */}
            {(() => {
              let lAng = -4, rAng = 4, ly = -79, ry = -79;
              if (expression === "skeptical") {
                lAng = -13; rAng = 12; ly = -84; ry = -73;
              } else if (expression === "smug" || expression === "angry" || expression === "wicked") {
                lAng = 14; rAng = -14; ly = -77; ry = -77;
              } else if (expression === "panicked" || expression === "worried" || expression === "shocked") {
                lAng = -17; rAng = 17; ly = -84; ry = -84;
              } else if (expression === "stern") {
                lAng = 11; rAng = -11; ly = -78; ry = -78;
              } else if (expression === "chill") {
                lAng = 3; rAng = -3; ly = -75; ry = -75;
              }
              return (
                <>
                  <g transform={`translate(-38, ${ly}) rotate(${lAng})`}>
                    <path d="M -20 2 Q 0 -7 20 2" fill="none" stroke={INK} strokeWidth={7.8} strokeLinecap="round" />
                  </g>
                  <g transform={`translate(38, ${ry}) rotate(${rAng})`}>
                    <path d="M -20 2 Q 0 -7 20 2" fill="none" stroke={INK} strokeWidth={7.8} strokeLinecap="round" />
                  </g>
                </>
              );
            })()}

            {/* Thin-Rimmed Rectangular Businessman Glasses (eyes & brows stay 100% readable!) */}
            {feats.has("thin_glasses") && (
              <g transform="translate(0, -52)">
                <rect x={-64} y={-20} width={52} height={38} rx={7} fill="rgba(220, 240, 255, 0.22)" stroke={INK} strokeWidth={3.4} />
                <rect x={12} y={-20} width={52} height={38} rx={7} fill="rgba(220, 240, 255, 0.22)" stroke={INK} strokeWidth={3.4} />
                <line x1={-12} y1={-4} x2={12} y2={-4} stroke={INK} strokeWidth={3.6} />
                <line x1={-96} y1={-8} x2={-64} y2={-8} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
                <line x1={64} y1={-8} x2={96} y2={-8} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
                <line x1={-54} y1={-12} x2={-40} y2={6} stroke="#ffffff" strokeWidth={2.8} opacity={0.58} strokeLinecap="round" />
                <line x1={22} y1={-12} x2={36} y2={6} stroke="#ffffff" strokeWidth={2.8} opacity={0.58} strokeLinecap="round" />
              </g>
            )}

            {/* Sunglasses (yellow aviator for loan shark, sleek dark shades for fake chairman) */}
            {feats.has("aviator_gold") && (
              <g transform="translate(0, -50)">
                <path d="M -70 -16 Q -42 -20 -12 -14 L -14 8 Q -42 22 -68 6 Z" fill="rgba(255, 196, 46, 0.82)" stroke={INK} strokeWidth={4} />
                <path d="M 70 -16 Q 42 -20 12 -14 L 14 8 Q 42 22 68 6 Z" fill="rgba(255, 196, 46, 0.82)" stroke={INK} strokeWidth={4} />
                <line x1={-12} y1={-10} x2={12} y2={-10} stroke={INK} strokeWidth={4.2} />
                <line x1={-56} y1={-6} x2={-42} y2={6} stroke="#fff7d6" strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />
                <line x1={26} y1={-6} x2={40} y2={6} stroke="#fff7d6" strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />
              </g>
            )}
            {feats.has("shades_dark") && (
              <g transform="translate(0, -52)">
                <rect x={-72} y={-16} width={60} height={32} rx={9} fill="#181c24" stroke={INK} strokeWidth={4} />
                <rect x={12} y={-16} width={60} height={32} rx={9} fill="#181c24" stroke={INK} strokeWidth={4} />
                <line x1={-12} y1={-4} x2={12} y2={-4} stroke={INK} strokeWidth={5} />
                <line x1={-58} y1={-8} x2={-44} y2={8} stroke="#ffffff" strokeWidth={3.2} opacity={0.45} strokeLinecap="round" />
                <line x1={26} y1={-8} x2={40} y2={8} stroke="#ffffff" strokeWidth={3.2} opacity={0.45} strokeLinecap="round" />
              </g>
            )}

            {/* Cute Little Nose */}
            <path d="M -3 -30 Q 2 -25 6 -30" fill="none" stroke={warmShadeHex(skin, 0.72)} strokeWidth={3.2} strokeLinecap="round" />

            {/* Expressive Mouth + Lip-sync */}
            <g transform="translate(0, -10)">
              {mOpen > 0.14 ? (
                <>
                  <path
                    d={`M ${-18 - mOpen * 8} -4 Q 0 ${-2} ${18 + mOpen * 8} -4 Q 0 ${16 + mOpen * 16} ${-18 - mOpen * 8} -4 Z`}
                    fill="#6b1d24"
                    stroke={INK}
                    strokeWidth={3.8}
                  />
                  <ellipse cx={0} cy={6 + mOpen * 5} rx={10} ry={4.5} fill="#ff7b89" />
                  <rect x={-12} y={-4} width={24} height={5} rx={2} fill="#ffffff" />
                </>
              ) : expression === "wicked" || expression === "smug" ? (
                <path d="M -22 -2 Q 2 14 26 -6 Q 4 2 -22 -2 Z" fill="#ffffff" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
              ) : expression === "happy" || expression === "laugh_closed" ? (
                <path d="M -22 -5 Q 0 18 22 -5 Z" fill="#ff7b89" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
              ) : expression === "panicked" || expression === "worried" ? (
                <path d="M -22 6 Q -11 -4 0 4 Q 11 -4 22 6 Q 11 14 0 11 Q -11 14 -22 6 Z" fill="#ffffff" stroke={INK} strokeWidth={3.6} />
              ) : expression === "shocked" ? (
                <ellipse cx={0} cy={2} rx={14} ry={16} fill="#5c1a22" stroke={INK} strokeWidth={3.8} />
              ) : expression === "stern" ? (
                <path d="M -16 1 Q 0 -2 16 1" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
              ) : expression === "angry" ? (
                <path d="M -18 6 Q 0 -8 18 6" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
              ) : (
                <path d="M -16 -2 Q 2 8 18 -3" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              )}
            </g>

            {/* Animated Sweat Drops when panicked/worried */}
            {(expression === "panicked" || expression === "worried") && (
              <g>
                <path
                  d="M 0 -12 Q 8 2 0 12 Q -8 2 0 -12 Z"
                  transform={`translate(80, ${-74 + ((t * 28) % 24)})`}
                  fill="#70d6ff"
                  stroke={INK}
                  strokeWidth={2.6}
                />
                <path
                  d="M 0 -8 Q 5 2 0 8 Q -5 2 0 -8 Z"
                  transform={`translate(-84, ${-58 + ((t * 22 + 12) % 20)})`}
                  fill="#70d6ff"
                  stroke={INK}
                  strokeWidth={2.2}
                />
              </g>
            )}

            {/* Hair & Vietnamese Headgear */}
            {hairStyle === "vn_short_messy" && (
              <path
                d="M -100 -64 C -106 -124 -64 -158 0 -158 C 64 -158 106 -124 100 -64 Q 82 -98 56 -104 L 36 -86 L 16 -108 L -14 -84 L -34 -106 Q -76 -96 -100 -64 Z"
                fill={hair}
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
            )}
            {hairStyle === "mullet_blonde" && (
              <path
                d="M -102 -58 C -114 -126 -70 -164 -10 -162 L 10 -178 L 28 -158 L 62 -170 C 106 -138 114 -96 102 -58 Q 80 -96 58 -84 L 40 -104 L 16 -80 L -6 -106 L -32 -80 L -54 -102 Q -82 -88 -102 -58 Z"
                fill={hair}
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
            )}
            {hairStyle === "slick_boss" && (
              <g>
                <path
                  d="M -100 -64 C -106 -132 -60 -162 4 -160 C 70 -158 108 -126 100 -64 Q 84 -104 42 -114 Q -10 -120 -60 -106 Q -86 -98 -100 -64 Z"
                  fill={hair}
                  stroke={INK}
                  strokeWidth={4.5}
                />
                <path d="M -52 -136 Q 0 -148 54 -132" fill="none" stroke="#5c6270" strokeWidth={4} strokeLinecap="round" />
              </g>
            )}
            {(renderHairStyle === "helmet_green" || renderHairStyle === "helmet_cyan") && (
              <g>
                {/* Soft inner shadow beneath helmet peak */}
                <path d="M -98 -86 Q 0 -106 98 -86 Q 0 -70 -98 -86 Z" fill={warmShadeHex(skin, 0.84)} opacity={0.45} />
                {/* Small hair tufts peeking cleanly above eyebrows */}
                <path d="M -94 -84 Q -52 -102 -10 -92 Q 30 -106 94 -84 L 94 -104 L -94 -104 Z" fill={hair} stroke={INK} strokeWidth={3.5} />
                {/* Iconic Vietnamese Ride-Hailing Open-Face Helmet (raised clear of brows!) */}
                <path
                  d="M -112 -88 C -116 -164 -66 -196 0 -196 C 66 -196 116 -164 112 -88 Q 0 -106 -112 -88 Z"
                  fill={renderHairStyle === "helmet_green" ? "#00b14f" : "#00c4b4"}
                  stroke={INK}
                  strokeWidth={4.8}
                />
                {/* Crisp white center racing stripe */}
                <path d="M -18 -194 Q 0 -198 18 -194 L 22 -98 Q 0 -100 -22 -98 Z" fill="#ffffff" stroke={INK} strokeWidth={3.4} />
                {/* Dark sun peak / brim */}
                <path d="M -108 -90 Q 0 -116 108 -90 Q 0 -78 -108 -90 Z" fill="#232931" stroke={INK} strokeWidth={4.2} />
                {/* Tight jaw-hugging chin strap (never juts outside cheeks!) */}
                <path d="M -92 -66 C -88 -8 -66 10 -22 13 L 22 13 C 66 10 88 -8 92 -66" fill="none" stroke="#232931" strokeWidth={4.6} strokeLinecap="round" />
                {/* Gloss highlight */}
                <path d="M -76 -148 Q -56 -168 -34 -170" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
            {hairStyle === "auntie_bun" && !autoPassengerHelmet && (
              <path
                d="M -100 -64 C -104 -128 -62 -156 0 -156 C 62 -156 104 -128 100 -64 Q 56 -108 0 -114 Q -56 -108 -100 -64 Z"
                fill={hair}
                stroke={INK}
                strokeWidth={4.5}
              />
            )}
            {hairStyle === "judge_hair" && (
              <g>
                {/* Dignified combed-back charcoal hair with silver-grey temple streaks */}
                <path
                  d="M -100 -64 C -108 -134 -62 -164 2 -162 C 68 -160 108 -128 100 -64 Q 84 -106 42 -116 Q -10 -122 -60 -108 Q -86 -98 -100 -64 Z"
                  fill={hair}
                  stroke={INK}
                  strokeWidth={4.6}
                />
                {/* Crisp silver-grey temple streaks on both sides */}
                <path d="M -94 -74 Q -88 -114 -58 -134" fill="none" stroke="#b0bac9" strokeWidth={7} strokeLinecap="round" />
                <path d="M 94 -74 Q 88 -114 58 -134" fill="none" stroke="#b0bac9" strokeWidth={7} strokeLinecap="round" />
                <path d="M -52 -140 Q 0 -150 52 -136" fill="none" stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />
              </g>
            )}
            {hairStyle === "police_cap" && (
              <g>
                {/* Neat short dark hair tufts peeking under cap peak */}
                <path d="M -94 -84 Q -52 -102 -10 -92 Q 30 -106 94 -84 L 94 -104 L -94 -104 Z" fill={hair} stroke={INK} strokeWidth={3.5} />
                {/* Olive-khaki peaked Vietnamese police kepi crown */}
                <path
                  d="M -118 -118 C -114 -176 -58 -198 0 -198 C 58 -198 114 -176 118 -118 L 100 -88 L -100 -88 Z"
                  fill="#869657"
                  stroke={INK}
                  strokeWidth={4.8}
                  strokeLinejoin="round"
                />
                {/* Top crown seam */}
                <path d="M -110 -142 Q 0 -164 110 -142" fill="none" stroke="#6c7b43" strokeWidth={3.2} />
                {/* Crimson red hatband */}
                <path d="M -104 -112 Q 0 -124 104 -112 L 100 -88 Q 0 -98 -100 -88 Z" fill="#c1121f" stroke={INK} strokeWidth={4} />
                {/* Glossy black front visor peak */}
                <path d="M -100 -90 Q 0 -110 100 -90 Q 0 -70 -100 -90 Z" fill="#1b1f27" stroke={INK} strokeWidth={4.2} />
                {/* Red & gold circular emblem badge centered on crown */}
                <circle cx={0} cy={-148} r={20} fill="#c1121f" stroke="#ffd166" strokeWidth={4.2} />
                <circle cx={0} cy={-148} r={20} fill="none" stroke={INK} strokeWidth={2.2} />
                <polygon
                  points="0,-160 3.5,-151 13,-151 5.5,-145 8.5,-136 0,-142 -8.5,-136 -5.5,-145 -13,-151 -3.5,-151"
                  fill="#ffd166"
                />
              </g>
            )}
            {hairStyle === "cap_green" && (
              <g>
                <path
                  d="M -100 -64 C -104 -110 -70 -142 0 -142 C 70 -142 104 -110 100 -64 Q 60 -94 0 -96 Q -60 -94 -100 -64 Z"
                  fill={hair}
                  stroke={INK}
                  strokeWidth={4.2}
                />
                <path d="M -104 -92 C -104 -158 -58 -180 0 -180 C 58 -180 104 -158 104 -92 Z" fill="#00b14f" stroke={INK} strokeWidth={4.6} />
                <path d="M -98 -94 Q 16 -112 134 -82 Q 36 -74 -98 -94 Z" fill="#008c3e" stroke={INK} strokeWidth={4.4} />
                <circle cx={0} cy={-180} r={8} fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              </g>
            )}
          </g>

          {/* 3d. Front Arm Bone (in front of torso!) */}
          <ArmBone
            shoulderX={54}
            shoulderY={-74}
            shoulderRot={pose.fShoulder}
            elbowRot={pose.fElbow}
            sleeveColor={outer}
            skinColor={skin}
            shortSleeve={shortSleeve}
            sleeveStripe={sleeveStripe}
            shade={1.0}
            prop={frontProp}
            t={t}
            dir={dir}
          />
        </g>
      </g>

      {/* Thick Outline Shock Lines (floated clearly ABOVE helmet peak!) */}
      {expression === "shocked" && (
        <g transform="translate(0, -252)" strokeLinecap="round">
          <line x1={-68} y1={-12} x2={-88} y2={-32} stroke="#ffffff" strokeWidth={9} />
          <line x1={0} y1={-22} x2={0} y2={-46} stroke="#ffffff" strokeWidth={9} />
          <line x1={68} y1={-12} x2={88} y2={-32} stroke="#ffffff" strokeWidth={9} />
          <line x1={-68} y1={-12} x2={-88} y2={-32} stroke="#ff4d4d" strokeWidth={5} />
          <line x1={0} y1={-22} x2={0} y2={-46} stroke="#ff4d4d" strokeWidth={5} />
          <line x1={68} y1={-12} x2={88} y2={-32} stroke="#ff4d4d" strokeWidth={5} />
        </g>
      )}
      {/* Comic Anger Cross-Vein (floated cleanly clear of helmet/hair!) */}
      {expression === "angry" && (
        <g
          transform={`translate(96, -242) scale(${0.92 + Math.sin(t * 12) * 0.12})`}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M -18 -6 Q -6 -6 -6 -18 M 18 -6 Q 6 -6 6 -18 M -18 6 Q -6 6 -6 18 M 18 6 Q 6 6 6 18" stroke="#ffffff" strokeWidth={8} />
          <path d="M -18 -6 Q -6 -6 -6 -18 M 18 -6 Q 6 -6 6 -18 M -18 6 Q -6 6 -6 18 M 18 6 Q 6 6 6 18" stroke="#e63946" strokeWidth={4} />
        </g>
      )}
      {/* Happy Twinkle Sparkles when speaking cheerfully */}
      {(expression === "happy" || expression === "laugh_closed") && isSpeaking && (
        <g pointerEvents="none">
          <path
            d="M 0 -13 L 3.5 -3.5 L 13 0 L 3.5 3.5 L 0 13 L -3.5 3.5 L -13 0 L -3.5 -3.5 Z"
            transform={`translate(-98, -214) scale(${0.8 + Math.abs(Math.sin(t * 7 + phase)) * 0.35})`}
            fill="#ffd166"
            stroke={INK}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d="M 0 -11 L 3 -3 L 11 0 L 3 3 L 0 11 L -3 3 L -11 0 L -3 -3 Z"
            transform={`translate(98, -228) scale(${0.8 + Math.abs(Math.cos(t * 7 + phase)) * 0.35})`}
            fill="#ffd166"
            stroke={INK}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
};
