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

function solvePose(action: string, t: number, phase: number, enterSpring: number, mouthOpen: number): JointAngles {
  const breath = Math.sin(t * 2.8 + phase);
  const speakBounce = mouthOpen > 0.1 ? -mouthOpen * 4.5 : 0;

  const pose: JointAngles = {
    pelvisY: breath * 2.5 + speakBounce * 0.5,
    pelvisX: 0,
    pelvisTilt: 0,
    squashX: 1 + breath * 0.012,
    squashY: 1 - breath * 0.012,
    spineRot: breath * 1.4,
    headRot: -breath * 1.8 + (mouthOpen > 0.12 ? Math.sin(t * 14 + phase) * 3.5 : 0),
    headY: speakBounce,
    lThigh: -4,
    lKnee: 6,
    lAnkle: -2,
    rThigh: 4,
    rKnee: 6,
    rAnkle: -10,
    bShoulder: 14 + breath * 2.5,
    bElbow: -18,
    fShoulder: -14 - breath * 2.5,
    fElbow: -20,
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

    // Articulated 2-bone stride: thigh swings forward/back, knee bends during swing phase
    pose.lThigh = s * 32;
    pose.lKnee = Math.max(4, -c * 38 + 12);
    pose.lAnkle = -pose.lThigh * 0.45 - pose.lKnee * 0.35;

    pose.rThigh = -s * 32;
    pose.rKnee = Math.max(4, c * 38 + 12);
    pose.rAnkle = -pose.rThigh * 0.45 - pose.rKnee * 0.35;

    // Opposing arm swing with bent elbows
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
    pose.fShoulder = -42 + s * 18; // clutching phone while running!
    pose.fElbow = -68;
  } else if (action === "sit_stool") {
    pose.pelvisY = 26 + breath * 1.8;
    pose.spineRot = 4 + breath * 1.5;
    pose.headRot = Math.sin(t * 2.1 + phase) * 3.5;
    pose.lThigh = -76;
    pose.lKnee = 78;
    pose.lAnkle = -2;
    pose.rThigh = -64;
    pose.rKnee = 68;
    pose.rAnkle = -4;
    pose.bShoulder = 18;
    pose.bElbow = -44;
    pose.fShoulder = -28 + Math.sin(t * 3.2 + phase) * 8;
    pose.fElbow = -58;
  } else if (action === "smoke_dieu_cay") {
    const puffCycle = (t * 0.55 + phase) % 1;
    const inhale = puffCycle < 0.45 ? Math.sin((puffCycle / 0.45) * Math.PI) : 0;
    pose.pelvisY = 26 + inhale * 3;
    pose.spineRot = 8 + inhale * 10;
    pose.headRot = -4 - inhale * 10;
    pose.lThigh = -78;
    pose.lKnee = 80;
    pose.lAnkle = -2;
    pose.rThigh = -66;
    pose.rKnee = 68;
    pose.rAnkle = -2;
    pose.bShoulder = -32 - inhale * 18;
    pose.bElbow = -58 - inhale * 22;
    pose.fShoulder = -52 - inhale * 24;
    pose.fElbow = -68 - inhale * 18;
  } else if (action === "drink_tra_da") {
    const sip = Math.max(0, Math.sin(t * 2.4 + phase));
    pose.pelvisY = 26 + breath * 1.6;
    pose.spineRot = 3 - sip * 4;
    pose.headRot = -sip * 12;
    pose.lThigh = -76;
    pose.lKnee = 78;
    pose.lAnkle = -2;
    pose.rThigh = -64;
    pose.rKnee = 66;
    pose.rAnkle = -2;
    pose.bShoulder = 16;
    pose.bElbow = -38;
    pose.fShoulder = -38 - sip * 44 * enterSpring;
    pose.fElbow = -62 - sip * 36 * enterSpring;
  } else if (action === "check_phone") {
    const tremble = Math.sin(t * 34) * 1.4;
    pose.pelvisY = 18 + breath * 2;
    pose.pelvisX = tremble;
    pose.spineRot = 12;
    pose.headRot = 14 + Math.sin(t * 6) * 2;
    pose.lThigh = -72;
    pose.lKnee = 76;
    pose.lAnkle = -4;
    pose.rThigh = -58;
    pose.rKnee = 62;
    pose.rAnkle = -4;
    pose.bShoulder = -44;
    pose.bElbow = -68;
    pose.fShoulder = -48;
    pose.fElbow = -74;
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
    const jab = Math.sin(t * 10 + phase);
    pose.pelvisY = -Math.abs(jab) * 4;
    pose.spineRot = 8 + jab * 3;
    pose.headRot = -4 + jab * 4;
    pose.lThigh = -12;
    pose.lKnee = 14;
    pose.rThigh = 14;
    pose.rKnee = 10;
    pose.bShoulder = 28;
    pose.bElbow = -66;
    pose.fShoulder = (-84 + jab * 14) * enterSpring;
    pose.fElbow = (-18 + jab * 12) * enterSpring;
  } else if (action === "hand_over") {
    const sway = Math.sin(t * 3.4 + phase);
    pose.spineRot = 6 + sway * 2;
    pose.headRot = -3 + sway * 3;
    pose.lThigh = -8;
    pose.lKnee = 8;
    pose.rThigh = 10;
    pose.rKnee = 8;
    pose.bShoulder = 24;
    pose.bElbow = -74;
    pose.fShoulder = (-64 + sway * 6) * enterSpring;
    pose.fElbow = -24 * enterSpring;
  } else if (action === "shock_recoil") {
    const sh = Math.sin(t * 42) * 3.0;
    pose.pelvisX = sh;
    pose.pelvisY = -8 * enterSpring;
    pose.spineRot = -11 * enterSpring;
    pose.headRot = -8 * enterSpring + Math.sin(t * 28) * 3;
    pose.squashX = 0.94;
    pose.squashY = 1.06;
    pose.lThigh = -16;
    pose.lKnee = 20;
    pose.rThigh = 14;
    pose.rKnee = 16;
    pose.bShoulder = -118 * enterSpring;
    pose.bElbow = -56 * enterSpring;
    pose.fShoulder = -126 * enterSpring;
    pose.fElbow = -52 * enterSpring;
  } else if (action === "livestream_flex") {
    const groove = Math.sin(t * 5.2 + phase);
    pose.pelvisY = 18 + Math.abs(groove) * -5;
    pose.spineRot = groove * 5;
    pose.headRot = -groove * 6;
    pose.lThigh = -74;
    pose.lKnee = 76;
    pose.lAnkle = -2;
    pose.rThigh = -58;
    pose.rKnee = 62;
    pose.rAnkle = -2;
    pose.bShoulder = 64 + groove * 12;
    pose.bElbow = 42 - groove * 10;
    pose.fShoulder = -72 - groove * 12;
    pose.fElbow = -44 + groove * 10;
  } else if (action === "ride_driver") {
    const roadBump = Math.sin(t * 20) * 2.4;
    pose.pelvisY = 26 + roadBump;
    pose.spineRot = 10;
    pose.headRot = -6 + Math.sin(t * 3.5) * 2;
    // Legs tucked neatly INSIDE the scooter leg-shield floorboard!
    pose.lThigh = -72;
    pose.lKnee = 78;
    pose.lAnkle = -6;
    pose.rThigh = -64;
    pose.rKnee = 72;
    pose.rAnkle = -6;
    // Arms reaching cleanly onto the scooter handlebar grip (not past the headlight!)
    pose.bShoulder = -56;
    pose.bElbow = -22;
    pose.fShoulder = -60;
    pose.fElbow = -20;
  } else if (action === "ride_passenger") {
    const roadBump = Math.sin(t * 20 + 0.5) * 2.6;
    pose.pelvisY = 24 + roadBump;
    pose.spineRot = 9;
    pose.headRot = -4 + Math.sin(t * 4.5) * 2.5;
    // Legs tucked comfortably on rear passenger footpeg!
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

const HandProp: React.FC<{ prop: string; t: number }> = ({ prop, t }) => {
  if (prop === "phone") {
    const pulse = 0.72 + Math.sin(t * 10) * 0.28;
    return (
      <g transform="translate(8, 6) rotate(-18)">
        <rect x={-16} y={-28} width={32} height={54} rx={7} fill="#1d2430" stroke={INK} strokeWidth={3.5} />
        <rect x={-12} y={-22} width={24} height={40} rx={3} fill="#ff4d5a" opacity={pulse} />
        <polygon points="0,-16 -7,-2 7,-2" fill="#ffe156" />
        <rect x={-1.5} y={-12} width={3} height={6} fill="#1e1613" />
        <circle cx={0} cy={-4} r={1.6} fill="#1e1613" />
        <line x1={-8} y1={6} x2={8} y2={12} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
      </g>
    );
  }
  if (prop === "tra_da") {
    return (
      <g transform="translate(8, 2) rotate(10)">
        <polygon points="-14,-22 14,-22 11,22 -11,22" fill="#e89a25" stroke={INK} strokeWidth={3.4} />
        <polygon points="-13,-14 13,-14 11,22 -11,22" fill="#d97b16" opacity={0.55} />
        <rect x={-8} y={-15} width={9} height={9} rx={2} fill="#fff7dc" opacity={0.85} transform="rotate(14 -4 -10)" />
        <rect x={2} y={-12} width={8} height={8} rx={2} fill="#fff7dc" opacity={0.8} transform="rotate(-12 6 -8)" />
        <line x1={4} y1={-22} x2={12} y2={-42} stroke="#ff4d4d" strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  }
  if (prop === "dieu_cay") {
    const puff = (t * 0.8) % 1;
    return (
      <g transform="translate(10, 4) rotate(-26)">
        {/* Vietnamese bamboo water pipe (điếu cày tre) */}
        <rect x={-10} y={-58} width={20} height={116} rx={7} fill="#c49552" stroke={INK} strokeWidth={3.8} />
        <line x1={-10} y1={-20} x2={10} y2={-20} stroke="#8f6630" strokeWidth={4} />
        <line x1={-10} y1={22} x2={10} y2={22} stroke="#8f6630" strokeWidth={4} />
        <rect x={-12} y={50} width={24} height={12} rx={4} fill="#7d5626" stroke={INK} strokeWidth={3.4} />
        {/* Nõ điếu */}
        <path d="M 8 28 L 28 14 L 34 20 L 10 38 Z" fill="#a87a3d" stroke={INK} strokeWidth={3.2} />
        <circle cx={32} cy={15} r={5} fill="#ff6b35" opacity={0.85} />
        {/* Subtle stylized comic smoke puff */}
        <g opacity={Math.sin(puff * Math.PI) * 0.72}>
          <circle cx={38 + puff * 16} cy={4 - puff * 28} r={7 + puff * 6} fill="#f4f2ec" />
          <circle cx={46 + puff * 22} cy={-6 - puff * 36} r={5 + puff * 5} fill="#f4f2ec" />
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
      <g transform="translate(14, 0) rotate(8)">
        <rect x={-20} y={-28} width={40} height={54} rx={4} fill="#fff5d6" stroke={INK} strokeWidth={3.4} />
        <rect x={-13} y={-20} width={26} height={6} rx={2} fill="#e63946" />
        <line x1={-13} y1={-6} x2={13} y2={-6} stroke="#444" strokeWidth={2.8} />
        <line x1={-13} y1={3} x2={13} y2={3} stroke="#444" strokeWidth={2.8} />
        <line x1={-13} y1={12} x2={6} y2={12} stroke="#444" strokeWidth={2.8} />
        <circle cx={10} cy={16} r={6} fill="none" stroke="#e63946" strokeWidth={2.8} />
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
}> = ({ shoulderX, shoulderY, shoulderRot, elbowRot, sleeveColor, skinColor, shortSleeve, sleeveStripe, shade, prop, t }) => {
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
          <circle cx={0} cy={4} r={14} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3.8} />
          <circle cx={9} cy={0} r={5.5} fill={shadeHex(skinColor, shade)} stroke={INK} strokeWidth={3} />
          {prop && <HandProp prop={prop} t={t} />}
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
  dimmed,
  stickerOutline = true,
  phase,
  sceneFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enterSpring = spring({
    frame: sceneFrame,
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
  const isShorts = outfitStyle === "bao_thu" || outfitStyle === "chu_tich_lua_ga";
  const isFloralShorts = outfitStyle === "chu_tich_lua_ga";
  const footwear: "sneaker" | "dep_to_ong" | "slides" | "loafer" =
    outfitStyle === "chu_tich_lua_ga"
      ? "dep_to_ong"
      : outfitStyle === "bao_thu" || outfitStyle === "co_mai"
        ? "slides"
        : outfitStyle === "tin_dung_den" || outfitStyle === "sep_k"
          ? "loafer"
          : "sneaker";
  const sleeveStripe =
    outfitStyle === "grab_driver" || outfitStyle === "xanh_sm_driver" ? "#ffffff" : undefined;

  const pose = solvePose(action, t, phase, enterSpring, mouthOpen);
  const totalScale = (charDef.scale || 1.0) * scale;
  const dir = facing === -1 ? -1 : 1;

  // Blinking & eyes
  const isBlinking = (t + phase * 0.37) % 3.6 > 3.44;
  const closed =
    expression === "sigh_closed" ||
    expression === "laugh_closed" ||
    (isBlinking && expression !== "shocked" && expression !== "panicked");

  const mOpen = Math.max(0, Math.min(1, mouthOpen));
  const pupilShift = expression === "skeptical" || expression === "smug" ? 4.5 : 3.0;
  const jitter = expression === "panicked" || expression === "shocked" ? Math.sin(t * 42) * 1.8 : 0;

  // Assign prop to front hand (or back hand if dual)
  const frontProp = charDef.prop || null;
  const backProp = action === "smoke_dieu_cay" && frontProp !== "dieu_cay" ? "dieu_cay" : null;

  // Lightweight GPU/Skia-friendly CSS white sticker rim (avoids heavy SVG feMorphology bitmap crashes on Linux VPS)
  const rigFilter = [
    stickerOutline
      ? "drop-shadow(3.5px 0px 0px #fffdf7) drop-shadow(-3.5px 0px 0px #fffdf7) drop-shadow(0px 3.5px 0px #fffdf7) drop-shadow(0px -3.5px 0px #fffdf7) drop-shadow(0px 5px 3px rgba(24,18,14,0.22))"
      : "",
    dimmed ? "brightness(0.78) saturate(0.86)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Built-in grounded Vietnamese plastic stool for seated actions -> NEVER drifts away from character!
  const isSeatedOnStool =
    action === "sit_stool" ||
    action === "smoke_dieu_cay" ||
    action === "drink_tra_da" ||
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
          cx={0}
          cy={URBAN_CHIBI_FOOT_Y}
          rx={Math.max(40, 62 - Math.abs(pose.pelvisY) * 0.45)}
          ry={13}
          fill="rgba(34, 24, 18, 0.28)"
        />
      )}

      {/* Grounded Plastic Stool locked directly beneath pelvis when seated! */}
      {isSeatedOnStool && resolvedChair && (
        <g transform={`translate(-8, 62)`}>
          <path
            d="M -38 10 L -45 88 L -29 88 L -24 24 L 24 24 L 29 88 L 45 88 L 38 10 Z"
            fill={resolvedChair}
            stroke={INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
          <rect x={-44} y={-2} width={88} height={18} rx={7} fill={resolvedChair} stroke={INK} strokeWidth={4.2} />
          <line x1={-28} y1={5} x2={28} y2={5} stroke="rgba(255,255,255,0.45)" strokeWidth={3.2} strokeLinecap="round" />
        </g>
      )}

      {/* Articulated Hierarchical Character Skeleton */}
      <g
        style={{ filter: rigFilter || undefined }}
        transform={`translate(0, ${pose.pelvisY}) rotate(${pose.pelvisTilt}) scale(${pose.squashX}, ${pose.squashY})`}
      >
        {/* 1. Back Leg Bone */}
        <LegBone
          hipX={-24}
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
          hipX={24}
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
          </g>

          {/* 3c. Neck & Squircle-Head Bone (Distinct from Horror round head!) */}
          <g transform={`translate(0, ${-104 + pose.headY}) rotate(${pose.headRot})`}>
            {/* Neck */}
            <rect x={-16} y={-8} width={32} height={24} rx={10} fill={shadeHex(skin, 0.88)} stroke={INK} strokeWidth={3.8} />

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
            {hairStyle === "auntie_bun" && (
              <g>
                <circle cx={0} cy={-166} r={34} fill={hair} stroke={INK} strokeWidth={4.4} />
                <line x1={-46} y1={-158} x2={46} y2={-174} stroke="#d62828" strokeWidth={7} strokeLinecap="round" />
              </g>
            )}

            {/* Cute Ears */}
            {[-98, 98].map((ex) => (
              <g key={ex} transform={`translate(${ex}, -46)`}>
                <ellipse cx={0} cy={0} rx={16} ry={20} fill={shadeHex(skin, 0.94)} stroke={INK} strokeWidth={4.2} />
                <path d={ex < 0 ? "M 4 -6 Q -5 0 4 6" : "M -4 -6 Q 5 0 -4 6"} fill="none" stroke={shadeHex(skin, 0.65)} strokeWidth={3} strokeLinecap="round" />
              </g>
            ))}

            {/* Squircle Chubby-Cheeked Head (Brand-New Urban Chibi Silhouette!) */}
            <path
              d="M 0 -138 C 68 -138 102 -114 100 -54 C 102 -8 84 14 0 14 C -84 14 -102 -8 -100 -54 C -102 -114 -68 -138 0 -138 Z"
              fill={skin}
              stroke={INK}
              strokeWidth={4.8}
            />
            {/* Warm 2-Tone Cel-Shading Crescent along right/bottom cheek */}
            <path
              d="M 74 -112 C 98 -88 98 -42 92 -12 C 82 6 48 12 -20 12 C 36 8 72 -4 80 -34 C 86 -64 84 -92 74 -112 Z"
              fill={shadeHex(skin, 0.9)}
              opacity={0.7}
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

            {/* Thick Expressive Cartoon Eyebrows */}
            {(() => {
              let lAng = -4, rAng = 4, ly = -78, ry = -78;
              if (expression === "skeptical") {
                lAng = -14; rAng = 12; ly = -84; ry = -73;
              } else if (expression === "smug" || expression === "angry" || expression === "wicked") {
                lAng = 16; rAng = -16; ly = -76; ry = -76;
              } else if (expression === "panicked" || expression === "worried" || expression === "shocked") {
                lAng = -18; rAng = 18; ly = -84; ry = -84;
              } else if (expression === "chill") {
                lAng = 4; rAng = -4; ly = -74; ry = -74;
              }
              return (
                <>
                  <g transform={`translate(-38, ${ly}) rotate(${lAng})`}>
                    <rect x={-19} y={-4} width={38} height={8} rx={4} fill={INK} />
                  </g>
                  <g transform={`translate(38, ${ry}) rotate(${rAng})`}>
                    <rect x={-19} y={-4} width={38} height={8} rx={4} fill={INK} />
                  </g>
                </>
              );
            })()}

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
            <path d="M -3 -30 Q 2 -26 6 -30" fill="none" stroke={shadeHex(skin, 0.6)} strokeWidth={3.2} strokeLinecap="round" />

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
            {(hairStyle === "helmet_green" || hairStyle === "helmet_cyan") && (
              <g>
                {/* Small hair tufts peeking cleanly above eyebrows */}
                <path d="M -94 -84 Q -52 -102 -10 -92 Q 30 -106 94 -84 L 94 -104 L -94 -104 Z" fill={hair} stroke={INK} strokeWidth={3.5} />
                {/* Iconic Vietnamese Ride-Hailing Open-Face Helmet (raised clear of brows!) */}
                <path
                  d="M -114 -88 C -118 -164 -68 -196 0 -196 C 68 -196 118 -164 114 -88 Q 0 -106 -114 -88 Z"
                  fill={hairStyle === "helmet_green" ? "#00b14f" : "#00c4b4"}
                  stroke={INK}
                  strokeWidth={4.8}
                />
                {/* Crisp white center racing stripe */}
                <path d="M -18 -194 Q 0 -198 18 -194 L 22 -98 Q 0 -100 -22 -98 Z" fill="#ffffff" stroke={INK} strokeWidth={3.4} />
                {/* Dark sun peak / brim */}
                <path d="M -110 -90 Q 0 -118 110 -90 Q 0 -78 -110 -90 Z" fill="#232931" stroke={INK} strokeWidth={4.2} />
                {/* Helmet chin strap */}
                <path d="M -96 -68 Q -84 14 0 16 Q 84 14 96 -68" fill="none" stroke="#232931" strokeWidth={5.2} />
                {/* Gloss highlight */}
                <path d="M -78 -148 Q -58 -168 -36 -170" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
            {hairStyle === "auntie_bun" && (
              <path
                d="M -100 -64 C -104 -128 -62 -156 0 -156 C 62 -156 104 -128 100 -64 Q 56 -108 0 -114 Q -56 -108 -100 -64 Z"
                fill={hair}
                stroke={INK}
                strokeWidth={4.5}
              />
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
          />
        </g>
      </g>

      {/* Comic Shock / Anger FX floating beside head */}
      {expression === "shocked" && (
        <g transform="translate(0, -198)" stroke="#ff4d4d" strokeWidth={5} strokeLinecap="round">
          <line x1={-68} y1={-12} x2={-88} y2={-30} />
          <line x1={0} y1={-20} x2={0} y2={-44} />
          <line x1={68} y1={-12} x2={88} y2={-30} />
        </g>
      )}
    </g>
  );
};
