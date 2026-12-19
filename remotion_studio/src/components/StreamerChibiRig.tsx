import React from "react";
import { spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CharacterDef } from "../types";
import { STREAMER_RIG_MANIFEST, type StreamerRigEntry } from "./streamerRigManifest";

/**
 * Ground contact Y in local StreamerChibiRig coordinate space.
 * Pelvis origin = (0, 0); shoe soles rest precisely at y = STREAMER_RIG_FOOT_Y (106).
 * Total character height spans roughly y = -282 (top of hair/cap) to +106 (soles).
 */
export const STREAMER_RIG_FOOT_Y = 106;
const INK = "#1e1613";
const STROKE = 5.4;

export interface StreamerChibiRigProps {
  charId: string;
  charDef: CharacterDef;
  xPx: number;
  footYPx: number;
  heightPx: number;
  facing?: number;
  action?: string;
  mouthOpen?: number;
  isSpeaking?: boolean;
  speakerBadgeColor?: string;
  phase?: number;
  actionFrame?: number;
  dimmed?: boolean;
  stickerOutline?: boolean;
  walkVel?: number;
}

interface JointPose {
  pelvisX: number;
  pelvisY: number;
  pelvisTilt: number;
  squashX: number;
  squashY: number;
  spineRot: number;
  headRot: number;
  headY: number;
  lThigh: number;
  lKnee: number;
  lAnkle: number;
  rThigh: number;
  rKnee: number;
  rAnkle: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  skirtSway: number;
}

function lerpPose(a: JointPose, b: JointPose, t: number): JointPose {
  const k = Math.max(0, Math.min(1, t));
  return {
    pelvisX: a.pelvisX + (b.pelvisX - a.pelvisX) * k,
    pelvisY: a.pelvisY + (b.pelvisY - a.pelvisY) * k,
    pelvisTilt: a.pelvisTilt + (b.pelvisTilt - a.pelvisTilt) * k,
    squashX: a.squashX + (b.squashX - a.squashX) * k,
    squashY: a.squashY + (b.squashY - a.squashY) * k,
    spineRot: a.spineRot + (b.spineRot - a.spineRot) * k,
    headRot: a.headRot + (b.headRot - a.headRot) * k,
    headY: a.headY + (b.headY - a.headY) * k,
    lThigh: a.lThigh + (b.lThigh - a.lThigh) * k,
    lKnee: a.lKnee + (b.lKnee - a.lKnee) * k,
    lAnkle: a.lAnkle + (b.lAnkle - a.lAnkle) * k,
    rThigh: a.rThigh + (b.rThigh - a.rThigh) * k,
    rKnee: a.rKnee + (b.rKnee - a.rKnee) * k,
    rAnkle: a.rAnkle + (b.rAnkle - a.rAnkle) * k,
    lShoulder: a.lShoulder + (b.lShoulder - a.lShoulder) * k,
    lElbow: a.lElbow + (b.lElbow - a.lElbow) * k,
    rShoulder: a.rShoulder + (b.rShoulder - a.rShoulder) * k,
    rElbow: a.rElbow + (b.rElbow - a.rElbow) * k,
    skirtSway: a.skirtSway + (b.skirtSway - a.skirtSway) * k,
  };
}

function solveStreamerPose(
  action: string,
  t: number,
  phase: number,
  actionFrame: number,
  fps: number,
  mouthOpen: number,
  isSpeaking: boolean,
  walkVel = 1,
): JointPose {
  const breath = Math.sin(t * 2.7 + phase);
  const talkAmt = isSpeaking ? Math.max(0.32, mouthOpen) : 0;
  const jab = Math.sin(t * 7.6 + phase);
  const jab2 = Math.cos(t * 6.4 + phase);

  // Neutral relaxed breathing stance (matches clean Chibi proportions!)
  const base: JointPose = {
    pelvisX: 0,
    pelvisY: breath * 2.0 - talkAmt * Math.abs(jab) * 3.0,
    pelvisTilt: Math.sin(t * 1.9 + phase) * 1.2 + talkAmt * jab * 1.8,
    squashX: 1 + breath * 0.011,
    squashY: 1 - breath * 0.011,
    spineRot: breath * 1.6 + talkAmt * jab * 2.8,
    headRot: -breath * 1.5 + (isSpeaking ? jab * 4.2 * talkAmt : Math.sin(t * 1.7 + phase) * 2.2),
    headY: isSpeaking ? -Math.abs(jab) * 3.8 * talkAmt : 0,
    lThigh: 3,
    lKnee: 0,
    lAnkle: -3,
    rThigh: -3,
    rKnee: 0,
    rAnkle: 3,
    // Mild natural outward resting angle + lively conversational arm gestures when speaking
    lShoulder: 14 + breath * 2.5 + talkAmt * (26 + jab2 * 18),
    lElbow: 10 + talkAmt * (28 + jab * 18),
    rShoulder: -14 - breath * 2.5 - talkAmt * (32 + jab * 22),
    rElbow: -10 - talkAmt * (32 + jab2 * 18),
    skirtSway: Math.sin(t * 2.2 + phase) * 1.8,
  };
  const p: JointPose = { ...base };

  if (action === "walk") {
    const v = Math.max(0, Math.min(1, walkVel));
    const w = t * 9.0 + phase;
    const s = Math.sin(w);
    const c = Math.cos(w);
    const lift = Math.abs(s);
    p.pelvisY = base.pelvisY * (1 - v) + (-lift * 11 + Math.sin(w * 2) * 1.8) * v;
    p.pelvisTilt = base.pelvisTilt * (1 - v) + c * 2.8 * v;
    p.squashX = 1 + (1 - lift) * 0.025 * v + breath * 0.011 * (1 - v);
    p.squashY = 1 - (1 - lift) * 0.025 * v - breath * 0.011 * (1 - v);
    p.spineRot = base.spineRot * (1 - v) + (5 + s * 3.0) * v;
    p.headRot = base.headRot * (1 - v) + (-4 - s * 3.2) * v;

    // Articulated leg stride scaled by horizontal walk velocity (zero moonwalk!)
    p.lThigh = base.lThigh * (1 - v) + s * 34 * v;
    p.lKnee = Math.max(2, -c * 38 + 10) * v;
    p.lAnkle = base.lAnkle * (1 - v) + (-s * 34 * 0.55 - Math.max(2, -c * 38 + 10) * 0.4) * v;

    p.rThigh = base.rThigh * (1 - v) + -s * 34 * v;
    p.rKnee = Math.max(2, c * 38 + 10) * v;
    p.rAnkle = base.rAnkle * (1 - v) + (s * 34 * 0.55 - Math.max(2, c * 38 + 10) * 0.4) * v;

    // Opposite-phase arm swing
    p.lShoulder = base.lShoulder * (1 - v) + (-s * 34 + 10) * v;
    p.lElbow = base.lElbow * (1 - v) + (-18 - Math.max(0, s) * 26) * v;
    p.rShoulder = base.rShoulder * (1 - v) + (s * 34 - 10) * v;
    p.rElbow = base.rElbow * (1 - v) + (-18 - Math.max(0, -s) * 26) * v;
    p.skirtSway = base.skirtSway * (1 - v) + s * 5.2 * v;
    return p;
  } else if (action === "enter_left" || action === "enter_right") {
    const sp = spring({
      frame: Math.max(0, actionFrame),
      fps,
      config: { damping: 14, stiffness: 110, mass: 0.9 },
    });
    const rem = Math.max(0, 1 - sp);
    const dir = action === "enter_left" ? -1 : 1;
    p.pelvisX = dir * rem * 220;

    // Stride actively while entering with bounce & flat ankle landing, settle smoothly into greeting wave!
    const w = t * 11.0 + phase;
    const s = Math.sin(w);
    const c = Math.cos(w);
    p.pelvisY = breath * 2.0 * sp - Math.abs(s) * 9 * rem;
    p.lThigh = s * 32 * rem;
    p.lKnee = Math.max(0, -c * 34 + 8) * rem;
    p.lAnkle = (-p.lThigh * 0.55 - p.lKnee * 0.4) * rem;
    p.rThigh = -s * 32 * rem;
    p.rKnee = Math.max(0, c * 34 + 8) * rem;
    p.rAnkle = (-p.rThigh * 0.55 - p.rKnee * 0.4) * rem;
    p.lShoulder = 14 + (-s * 34) * rem;
    p.rShoulder = -14 + (s * 34) * rem + (-122) * sp;
    p.rElbow = -12 + (-22 + Math.sin(t * 7.2 + phase) * 20) * sp;
    p.spineRot = -dir * 5 * rem + Math.sin(t * 3.0 + phase) * 2.5 * sp;
    p.headRot = dir * 3 * rem + Math.sin(t * 4.0 + phase) * 4.0 * sp;
    return p;
  } else if (action === "wave_greet") {
    const wave = Math.sin(t * 7.4 + phase);
    p.pelvisY = breath * 2.0 - Math.abs(wave) * 3.0;
    p.spineRot = -3 + wave * 2.5;
    p.headRot = 4 + wave * 3.2;
    p.lShoulder = 18 + Math.sin(t * 2.8 + phase) * 4;
    p.lElbow = 18;
    // Right arm lifted clearly high & waving cheerfully!
    p.rShoulder = -132 + wave * 12;
    p.rElbow = -22 + wave * 26;
    p.skirtSway = wave * 2.8;
  } else if (action === "celebrate") {
    const jump = Math.abs(Math.sin(t * 5.8 + phase));
    const pump = Math.sin(t * 11.6 + phase);
    p.pelvisY = -jump * 24;
    p.squashX = 1 + (1 - jump) * 0.045 - jump * 0.025;
    p.squashY = 1 - (1 - jump) * 0.04 + jump * 0.03;
    p.spineRot = Math.sin(t * 5.8 + phase) * 4.0;
    p.headRot = -Math.sin(t * 5.8 + phase) * 4.5;
    // Joyful knee tuck at peak of jump
    p.lThigh = -12 * jump;
    p.lKnee = 26 * jump;
    p.lAnkle = -14 * jump;
    p.rThigh = 12 * jump;
    p.rKnee = 26 * jump;
    p.rAnkle = -14 * jump;
    // BOTH arms pumped high overhead!
    p.lShoulder = 136 + pump * 16;
    p.lElbow = 20 + Math.abs(pump) * 18;
    p.rShoulder = -136 - pump * 16;
    p.rElbow = -20 - Math.abs(pump) * 18;
    p.skirtSway = Math.sin(t * 5.8 + phase) * 5.0;
  } else if (action === "laugh_shake") {
    const laugh = Math.sin(t * 16 + phase);
    const bob = Math.abs(Math.sin(t * 8 + phase));
    p.pelvisY = -bob * 8;
    p.pelvisX = laugh * 3.0;
    p.spineRot = 3.5 + laugh * 3.8;
    p.headRot = -4.5 + Math.sin(t * 14 + phase) * 5.2;
    p.lThigh = -6 * bob;
    p.lKnee = 12 * bob;
    p.rThigh = 6 * bob;
    p.rKnee = 12 * bob;
    // Left arm clutching belly happily, right arm waving in stitches!
    p.lShoulder = -32;
    p.lElbow = -86;
    p.rShoulder = -102 + laugh * 22;
    p.rElbow = -32 - Math.abs(laugh) * 20;
    p.skirtSway = laugh * 4.0;
  } else if (action === "talk_hype") {
    const g = Math.sin(t * 6.4 + phase);
    const g2 = Math.cos(t * 5.2 + phase);
    p.pelvisY = -Math.abs(g) * 6.0;
    p.spineRot = g * 3.8;
    p.headRot = g2 * 5.0;
    p.lShoulder = 58 + g * 28;
    p.lElbow = 52 - g2 * 22;
    p.rShoulder = -72 - g2 * 30;
    p.rElbow = -44 + g * 22;
  } else if (action === "clap_cheer") {
    const clap = 0.5 + 0.5 * Math.sin(t * 10.2 + phase);
    const bounce = Math.abs(Math.sin(t * 5.1 + phase));
    p.pelvisY = -bounce * 9;
    p.spineRot = Math.sin(t * 5.1 + phase) * 2.5;
    p.headRot = -Math.sin(t * 5.1 + phase) * 3.0;
    // Rhythmic two-hand clapping clearly visible IN FRONT of torso!
    p.lShoulder = -32 - clap * 18;
    p.lElbow = -86 - clap * 12;
    p.rShoulder = 32 + clap * 18;
    p.rElbow = 86 + clap * 12;
    p.skirtSway = Math.sin(t * 5.1 + phase) * 3.0;
  } else if (action === "bow_thanks") {
    const bow = 0.5 + 0.5 * Math.sin(t * 2.1 + phase);
    const wave = Math.sin(t * 5.5 + phase);
    p.pelvisY = bow * 6;
    p.spineRot = 3.2 * bow;
    p.headRot = 7.5 * bow;
    // Warm right hand over heart / chest + gentle outward left farewell wave
    p.rShoulder = 22;
    p.rElbow = 96;
    p.lShoulder = 118 + wave * 14;
    p.lElbow = 20 + wave * 18;
    p.skirtSway = wave * 2.2;
  }

  // Smooth spring blend from neutral base pose prevents single-frame snaps on action/scene switches
  if (action !== "idle") {
    const poseIn = spring({
      frame: Math.max(0, actionFrame),
      fps,
      config: { damping: 14, stiffness: 145, mass: 0.8 },
    });
    return lerpPose(base, p, poseIn);
  }
  return p;
}

const LegArticulated: React.FC<{
  side: "l" | "r";
  thighRot: number;
  kneeRot: number;
  ankleRot: number;
  pantColor: string;
  shoeAccent: StreamerRigEntry["shoeAccent"];
}> = ({ side, thighRot, kneeRot, ankleRot, pantColor, shoeAccent }) => {
  const hipX = side === "l" ? -18 : 18;
  const dir = side === "l" ? -1 : 1;
  const isRed = shoeAccent === "red";
  const isCream = shoeAccent === "cream";
  const isWhite = shoeAccent === "white";
  const shoeTop = isWhite ? "#f7f6f2" : isCream ? "#f5e3d3" : isRed ? "#c91c22" : "#24272f";
  const shoeSole = isCream ? "#d8b4a0" : "#ffffff";

  return (
    <g transform={`translate(${hipX}, 22) rotate(${thighRot.toFixed(2)})`}>
      {/* Upper leg / Thigh */}
      <rect x={-13} y={-4} width={26} height={36} rx={11} fill={pantColor} stroke={INK} strokeWidth={STROKE} />
      {/* Knee Joint */}
      <g transform={`translate(0, 29) rotate(${kneeRot.toFixed(2)})`}>
        {/* Lower leg / Calf */}
        <rect x={-12.5} y={-4} width={25} height={36} rx={10} fill={pantColor} stroke={INK} strokeWidth={STROKE} />
        {/* Ankle Joint & Sneaker/Shoe */}
        <g transform={`translate(0, 31) rotate(${ankleRot.toFixed(2)})`}>
          <path
            d={`M ${-14 * dir} -5 L ${18 * dir} -5 C ${26 * dir} -5 ${28 * dir} 12 ${19 * dir} 17 L ${-15 * dir} 17 C ${-20 * dir} 17 ${-20 * dir} -5 ${-14 * dir} -5 Z`}
            fill={shoeTop}
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          {/* Crisp white sole trim */}
          <path
            d={`M ${-16 * dir} 10 L ${24 * dir} 10 C ${24 * dir} 15 ${20 * dir} 17 ${14 * dir} 17 L ${-14 * dir} 17 C ${-17 * dir} 17 ${-17 * dir} 13 ${-16 * dir} 10 Z`}
            fill={shoeSole}
            stroke={INK}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
          {/* Curved sneaker toe line */}
          {!isWhite && shoeAccent !== "dress" && (
            <path
              d={`M ${2 * dir} -2 Q ${12 * dir} 2 ${16 * dir} 10`}
              fill="none"
              stroke={isRed ? "#fff" : "#f5f5f5"}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          )}
        </g>
      </g>
    </g>
  );
};

const ArmArticulated: React.FC<{
  side: "l" | "r";
  shoulderRot: number;
  elbowRot: number;
  outfit: StreamerRigEntry["outfit"];
  skinColor: string;
  holdBag?: boolean;
}> = ({ side, shoulderRot, elbowRot, outfit, skinColor, holdBag }) => {
  const sx = side === "l" ? -42 : 42;
  const isRefund = outfit === "refund";
  const isEvisu = outfit === "evisu";
  const isGroom = outfit === "groom";
  const isTran = outfit === "tran_casual";
  const isBride = outfit === "tran_bride";

  const sleeveFill = isRefund
    ? "#1d2027"
    : isEvisu
      ? "#2b4d6d"
      : isGroom
        ? "#1e2026"
        : isTran
          ? "#f7ebd6"
          : skinColor;

  return (
    <g transform={`translate(${sx}, -48) rotate(${shoulderRot.toFixed(2)})`}>
      {/* Upper Arm / Sleeve */}
      <rect
        x={-11.5}
        y={-8}
        width={23}
        height={38}
        rx={11}
        fill={isBride ? skinColor : sleeveFill}
        stroke={INK}
        strokeWidth={STROKE}
      />
      {/* Refund crimson sleeve cuff & tiny logo accent */}
      {isRefund && (
        <>
          <rect x={-11.5} y={14} width={23} height={8} fill="#a81d25" stroke={INK} strokeWidth={3.5} />
          <rect x={-11.5} y={-8} width={23} height={13} rx={7} fill="#a81d25" stroke={INK} strokeWidth={3.5} />
          {side === "l" ? (
            <path d="M -5 7 L 6 5 L 2 11 Z" fill="#ffffff" />
          ) : (
            <rect x={-4} y={5} width={8} height={6} rx={2} fill="#ffd166" />
          )}
        </>
      )}
      {isEvisu && (
        <>
          <line x1={-11} y1={8} x2={11} y2={8} stroke="#6290b8" strokeWidth={3} />
          <line x1={0} y1={-6} x2={0} y2={28} stroke="#16212c" strokeWidth={3.5} />
        </>
      )}
      {/* Elbow Joint */}
      <g transform={`translate(0, 26) rotate(${elbowRot.toFixed(2)})`}>
        {/* Forearm */}
        <rect
          x={-10}
          y={-4}
          width={20}
          height={32}
          rx={10}
          fill={isEvisu ? "#2b4d6d" : isGroom ? "#1e2026" : skinColor}
          stroke={INK}
          strokeWidth={STROKE}
        />
        {isGroom && <rect x={-9.5} y={20} width={19} height={6} fill="#f8f8f8" stroke={INK} strokeWidth={2.5} />}
        {isEvisu && <line x1={-9.5} y1={12} x2={9.5} y2={12} stroke="#6290b8" strokeWidth={3} />}
        {/* Cute fingerless mitten hand */}
        <circle cx={0} cy={30} r={11.5} fill={skinColor} stroke={INK} strokeWidth={STROKE} />
        {/* Tiny thumb */}
        <circle
          cx={side === "l" ? 8.5 : -8.5}
          cy={27}
          r={4.2}
          fill={skinColor}
          stroke={INK}
          strokeWidth={3.8}
        />
        {/* Dangling Bánh Tráng Trộn bag for Trân Mèo (sways naturally with arm!) */}
        {holdBag && (
          <g transform="translate(-8, 34) rotate(12)">
            <path
              d="M -6 0 L 6 0 L 14 28 C 14 36 -14 36 -14 28 Z"
              fill="rgba(255, 250, 238, 0.84)"
              stroke={INK}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            <ellipse cx={-3} cy={22} rx={7} ry={5} fill="#f4a261" />
            <ellipse cx={4} cy={24} rx={6} ry={4.5} fill="#ffb703" />
            <circle cx={-1} cy={17} r={3} fill="#e63946" />
            <circle cx={5} cy={18} r={2.8} fill="#52b788" />
            <path d="M -6 0 L 6 0" stroke="#e63946" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};

const TorsoArt: React.FC<{ outfit: StreamerRigEntry["outfit"]; hasChain: boolean; skirtSway: number; clipId: string }> = ({
  outfit,
  hasChain,
  skirtSway,
  clipId,
}) => {
  if (outfit === "evisu") {
    return (
      <g>
        {/* Plaid Evisu Shirt Body */}
        <path
          d="M -42 -58 L 42 -58 L 45 24 Q 0 28 -45 24 Z"
          fill="#2d4c6b"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {/* Blue / Grey / Charcoal Plaid Cross Grid */}
        <g clipPath={`url(#${clipId})`}>
          {[-26, -6, 14, 34].map((px) => (
            <rect key={`v${px}`} x={px} y={-62} width={8} height={92} fill="#18222e" opacity={0.72} />
          ))}
          {[-42, -20, 2, 22].map((py) => (
            <rect key={`h${py}`} x={-48} y={py} width={96} height={7} fill="#6ea4cc" opacity={0.58} />
          ))}
        </g>
        {/* Open V-shirt neck revealing chest + collar flaps */}
        <polygon points="-14,-58 14,-58 0,-28" fill="#f7cfb0" stroke={INK} strokeWidth={3.5} />
        <polygon points="-24,-58 -8,-58 -4,-38 -20,-42" fill="#233b54" stroke={INK} strokeWidth={3.5} />
        <polygon points="24,-58 8,-58 4,-38 20,-42" fill="#233b54" stroke={INK} strokeWidth={3.5} />
        {/* Dual flap pockets */}
        <rect x={-35} y={-10} width={25} height={18} rx={3} fill="#253f59" stroke={INK} strokeWidth={3.2} />
        <rect x={10} y={-10} width={25} height={18} rx={3} fill="#253f59" stroke={INK} strokeWidth={3.2} />
        {/* Signature Yellow Evisu Seagull (viewer's left chest) */}
        <path
          d="M -32 -22 Q -24 -32 -16 -22 Q -12 -28 -8 -20"
          fill="none"
          stroke="#ffd166"
          strokeWidth={4.8}
          strokeLinecap="round"
        />
        {/* Bold Yellow "EVISU" text (viewer's right chest) */}
        <text
          x={22}
          y={-18}
          textAnchor="middle"
          fill="#ffd166"
          fontFamily='"Segoe UI", Arial, sans-serif'
          fontWeight={900}
          fontSize={12.5}
          stroke="#18222e"
          strokeWidth={2}
          paintOrder="stroke fill"
        >
          EVISU
        </text>
      </g>
    );
  }

  if (outfit === "groom") {
    return (
      <g>
        {/* Crisp Wedding Black Tuxedo Jacket */}
        <path
          d="M -42 -58 L 42 -58 L 46 26 Q 0 30 -46 26 Z"
          fill="#1b1d23"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {/* White Dress Shirt V */}
        <polygon points="-16,-58 16,-58 0,-8" fill="#ffffff" stroke={INK} strokeWidth={3.5} />
        {/* Crisp Tux Lapels */}
        <polygon points="-24,-58 -14,-58 0,-8 -18,-36" fill="#2b2f39" stroke={INK} strokeWidth={3.2} />
        <polygon points="24,-58 14,-58 0,-8 18,-36" fill="#2b2f39" stroke={INK} strokeWidth={3.2} />
        {/* Classic Black Bow Tie */}
        <path d="M -12 -52 L 12 -44 L 12 -52 L -12 -44 Z" fill="#111" stroke={INK} strokeWidth={2.5} />
        <circle cx={0} cy={-48} r={3.5} fill="#2b2f39" />
        {/* White Rose Boutonniere */}
        <circle cx={21} cy={-30} r={6} fill="#fffdf8" stroke={INK} strokeWidth={2.6} />
        <path d="M 21 -24 L 22 -14" stroke="#40916c" strokeWidth={3.2} />
      </g>
    );
  }

  if (outfit === "tran_casual") {
    return (
      <g>
        {/* Cream Top */}
        <path
          d="M -38 -56 L 38 -56 L 36 -2 L -36 -2 Z"
          fill="#fbf1dd"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {/* Gentle swaying Dusty-Pink Skirt */}
        <g transform={`translate(0, -4) rotate(${(skirtSway * 0.65).toFixed(2)})`}>
          <path
            d="M -35 -2 L 35 -2 L 50 42 Q 0 48 -50 42 Z"
            fill="#eab8be"
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          <line x1={-12} y1={2} x2={-18} y2={42} stroke="#d198a0" strokeWidth={3} />
          <line x1={12} y1={2} x2={18} y2={42} stroke="#d198a0" strokeWidth={3} />
        </g>
      </g>
    );
  }

  if (outfit === "tran_bride") {
    return (
      <g>
        {/* Strapless Sweetheart White Satin Bodice */}
        <path
          d="M -35 -48 Q -18 -58 0 -46 Q 18 -58 35 -48 L 32 0 L -32 0 Z"
          fill="#fcfbf7"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <line x1={-28} y1={-4} x2={28} y2={-4} stroke="#d4af37" strokeWidth={3} opacity={0.7} />
      </g>
    );
  }

  // Default: EXACT OG Black & Crimson Refund Gaming Esports Jersey!
  return (
    <g>
      <path
        d="M -42 -58 L 42 -58 L 46 26 Q 0 30 -46 26 Z"
        fill="#1e2026"
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Crimson red shoulders & jagged lightning side stripes */}
      <polygon points="-42,-58 -16,-58 -24,-34 -42,-36" fill="#a81d25" />
      <polygon points="42,-58 16,-58 24,-34 42,-36" fill="#a81d25" />
      <polygon points="-42,-34 -30,-30 -38,-4 -26,8 -44,24 -44,-24" fill="#a81d25" />
      <polygon points="42,-34 30,-30 38,-4 26,8 44,24 44,-24" fill="#a81d25" />
      {/* Light grey inner collar triangle + crimson V-neck */}
      <polygon points="-17,-58 17,-58 0,-38" fill="#d9dbdf" stroke={INK} strokeWidth={3.2} />
      <path d="M -21 -58 L 0 -33 L 21 -58" fill="none" stroke="#a81d25" strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M -42 -58 L 42 -58 L 46 26 Q 0 30 -46 26 Z" fill="none" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      {/* Pixel-exact OG Refund Skull + Rifles + REFUND + CubeTV + ROG crest! */}
      <image
        href={staticFile("tui_ten_bo/props/refund_crest.png")}
        x={-30}
        y={-36}
        width={60}
        height={60}
        preserveAspectRatio="xMidYMid meet"
      />
      {/* Silver chain necklace for Độ Mixi, Chú Chip & Dev Nguyễn */}
      {hasChain && (
        <path
          d="M -18 -56 Q 0 -34 18 -56"
          fill="none"
          stroke="#e2e6ed"
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

export const StreamerChibiRig: React.FC<StreamerChibiRigProps> = ({
  charId,
  charDef,
  xPx,
  footYPx,
  heightPx,
  facing = 1,
  action = "idle",
  mouthOpen = 0,
  isSpeaking = false,
  speakerBadgeColor = "#ffd166",
  phase = 0,
  actionFrame = 0,
  dimmed = false,
  stickerOutline = true,
  walkVel = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const rig = STREAMER_RIG_MANIFEST[charId] || STREAMER_RIG_MANIFEST.rambo;
  const pose = solveStreamerPose(action, t, phase, actionFrame, fps, mouthOpen, isSpeaking, walkVel);
  const clipId = `evisuClip-${charId}-${Math.round(phase * 100)}`;

  // Convert desired heightPx into SVG scale (exact SVG viewBox height = 420)
  const svgW = Math.round(heightPx * 1.18);
  const svgH = Math.round(heightPx * 1.12);
  const scaleFactor = svgH / 420;

  // NEVER horizontally mirror-flip characters with asymmetric moles / REFUND / EVISU text!
  const allowFlip = charDef.no_flip === false;
  const flipX = allowFlip && facing < 0 ? -1 : 1;
  const pantColor = rig.outfit === "tran_casual" ? "#2d282c" : "#1f222a";

  // Ground shadow shrinks subtly when actor jumps/walks
  const liftNorm = Math.max(0, Math.min(1, -pose.pelvisY / 30));
  const shadowW = heightPx * 0.42 * (1 - liftNorm * 0.25);
  const shadowH = heightPx * 0.052 * (1 - liftNorm * 0.22);
  const shadowOpacity = (dimmed ? 0.20 : 0.32) * (1 - liftNorm * 0.3);

  const brightness = dimmed ? 0.90 : isSpeaking ? 1.04 : 1.0;
  const stickerRing = stickerOutline
    ? "drop-shadow(3px 0 0 #ffffff) drop-shadow(-3px 0 0 #ffffff) drop-shadow(0 3px 0 #ffffff) drop-shadow(0 -3px 0 #ffffff) drop-shadow(2px 2px 0 #ffffff) drop-shadow(-2px -2px 0 #ffffff) drop-shadow(2px -2px 0 #ffffff) drop-shadow(-2px 2px 0 #ffffff) "
    : "";
  const filterStr = isSpeaking
    ? `brightness(${brightness}) ${stickerRing}drop-shadow(0 0 12px ${speakerBadgeColor}aa) drop-shadow(0 7px 12px rgba(0,0,0,0.34))`
    : `brightness(${brightness}) ${stickerRing}drop-shadow(0 7px 10px rgba(0,0,0,0.28))`;

  // Speaking energy uses lively head-nod, bounce, arm gestures, and glowing badge (avoids double-mouth over crisp printed smiles!)
  const armsInFront =
    action === "clap_cheer" || action === "bow_thanks" || action === "laugh_shake" || rig.outfit === "tran_bride";

  return (
    <div
      style={{
        position: "absolute",
        left: xPx + pose.pelvisX * scaleFactor,
        top: footYPx,
        width: 0,
        height: 0,
        pointerEvents: "none",
        zIndex: isSpeaking ? 40 : 20,
      }}
    >
      {/* Dynamic ground contact shadow */}
      <div
        style={{
          position: "absolute",
          left: -shadowW / 2,
          top: -shadowH / 2 + 2,
          width: shadowW,
          height: shadowH,
          borderRadius: "50%",
          background: `rgba(12, 10, 14, ${shadowOpacity.toFixed(3)})`,
          filter: "blur(3px)",
        }}
      />

      {/* Articulated Hierarchical SVG Bone Rig */}
      <svg
        width={svgW}
        height={svgH}
        viewBox="-215 -302 430 420"
        style={{
          position: "absolute",
          left: -svgW / 2,
          top: -svgH + (12 / 420) * svgH,
          overflow: "visible",
          filter: filterStr,
          transform: `scaleX(${flipX})`,
        }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M -42 -58 L 42 -58 L 45 24 Q 0 28 -45 24 Z" />
          </clipPath>
        </defs>

        {/* Pelvis Root Bone (Shoe soles sit cleanly on y = STREAMER_RIG_FOOT_Y = 106) */}
        <g
          transform={`translate(0, ${pose.pelvisY.toFixed(2)}) rotate(${pose.pelvisTilt.toFixed(2)}) scale(${pose.squashX.toFixed(3)}, ${pose.squashY.toFixed(3)})`}
        >
          {/* Legs behind skirt/dress */}
          {rig.outfit !== "tran_bride" ? (
            <>
              <LegArticulated
                side="l"
                thighRot={pose.lThigh}
                kneeRot={pose.lKnee}
                ankleRot={pose.lAnkle}
                pantColor={pantColor}
                shoeAccent={rig.shoeAccent}
              />
              <LegArticulated
                side="r"
                thighRot={pose.rThigh}
                kneeRot={pose.rKnee}
                ankleRot={pose.rAnkle}
                pantColor={pantColor}
                shoeAccent={rig.shoeAccent}
              />
            </>
          ) : (
            /* Bridal princess white satin ballgown swaying softly above ivory heels */
            <g transform={`translate(0, 12) rotate(${(pose.skirtSway * 0.5).toFixed(2)})`}>
              <ellipse cx={-16} cy={88} rx={15} ry={7} fill="#f7f2e7" stroke={INK} strokeWidth={4} />
              <ellipse cx={16} cy={88} rx={15} ry={7} fill="#f7f2e7" stroke={INK} strokeWidth={4} />
              <path
                d="M -32 -12 L 32 -12 C 62 28 84 62 84 86 Q 0 98 -84 86 C -84 62 -62 28 -32 -12 Z"
                fill="#fdfcf8"
                stroke={INK}
                strokeWidth={STROKE}
                strokeLinejoin="round"
              />
              <path d="M -24 2 Q -38 46 -46 84" fill="none" stroke="#e4e0d5" strokeWidth={3.5} />
              <path d="M 0 2 Q 0 46 0 88" fill="none" stroke="#e4e0d5" strokeWidth={3.5} />
              <path d="M 24 2 Q 38 46 46 84" fill="none" stroke="#e4e0d5" strokeWidth={3.5} />
            </g>
          )}

          {/* Spine / Upper Torso Bone */}
          <g transform={`translate(0, 6) rotate(${pose.spineRot.toFixed(2)})`}>
            {/* Flowing dark back hair for Trân Mèo neatly tucked behind shoulders */}
            {rig.backHair && (
              <path
                d={
                  rig.outfit === "tran_bride"
                    ? "M -72 -118 C -86 -68 -80 -28 -58 -16 L 58 -16 C 80 -28 86 -68 72 -118 Z"
                    : "M -78 -118 C -98 -52 -92 2 -68 20 L 68 20 C 92 2 98 -52 78 -118 Z"
                }
                fill="#2e2a29"
                stroke={INK}
                strokeWidth={STROKE}
                strokeLinejoin="round"
              />
            )}

            {/* Arms behind torso during neutral/walk/wave/celebrate so shoulder caps tuck naturally */}
            {!armsInFront && (
              <>
                <ArmArticulated
                  side="l"
                  shoulderRot={pose.lShoulder}
                  elbowRot={pose.lElbow}
                  outfit={rig.outfit}
                  skinColor={rig.skinColor}
                  holdBag={rig.outfit === "tran_casual"}
                />
                <ArmArticulated
                  side="r"
                  shoulderRot={pose.rShoulder}
                  elbowRot={pose.rElbow}
                  outfit={rig.outfit}
                  skinColor={rig.skinColor}
                />
              </>
            )}

            {/* Torso Outfit */}
            <TorsoArt outfit={rig.outfit} hasChain={rig.hasChain} skirtSway={pose.skirtSway} clipId={clipId} />

            {/* Arms IN FRONT of torso during clap_cheer / laugh_shake / bow_thanks / bride so hands are 100% visible! */}
            {armsInFront && (
              <>
                <ArmArticulated
                  side="l"
                  shoulderRot={pose.lShoulder}
                  elbowRot={pose.lElbow}
                  outfit={rig.outfit}
                  skinColor={rig.skinColor}
                  holdBag={rig.outfit === "tran_casual"}
                />
                <ArmArticulated
                  side="r"
                  shoulderRot={pose.rShoulder}
                  elbowRot={pose.rElbow}
                  outfit={rig.outfit}
                  skinColor={rig.skinColor}
                />
              </>
            )}

            {/* Bridal white rose bouquet held gently in front for Cô dâu Bảo Trân */}
            {rig.outfit === "tran_bride" && (
              <g transform={`translate(0, 0) rotate(${(pose.skirtSway * 0.4).toFixed(2)})`}>
                <path d="M -22 -14 L -32 0 M 22 -14 L 32 0" stroke="#40916c" strokeWidth={4} strokeLinecap="round" />
                <circle cx={-12} cy={-16} r={10} fill="#52b788" stroke={INK} strokeWidth={3.2} />
                <circle cx={12} cy={-16} r={10} fill="#52b788" stroke={INK} strokeWidth={3.2} />
                <circle cx={0} cy={-24} r={11} fill="#fffdf8" stroke={INK} strokeWidth={3.4} />
                <circle cx={-11} cy={-12} r={9.5} fill="#fffdf8" stroke={INK} strokeWidth={3.2} />
                <circle cx={11} cy={-12} r={9.5} fill="#fffdf8" stroke={INK} strokeWidth={3.2} />
                <circle cx={0} cy={-10} r={9} fill="#ffeef2" stroke={INK} strokeWidth={3} />
              </g>
            )}

            {/* Neck & Articulated Head Bone */}
            <g transform={`translate(0, -56) rotate(${pose.headRot.toFixed(2)}) translate(0, ${pose.headY.toFixed(2)})`}>
              {/* Clean skin-colored neck peg so tilting head NEVER creates a gap */}
              <rect
                x={-16}
                y={-12}
                width={32}
                height={18}
                rx={6}
                fill={rig.skinColor}
                stroke={INK}
                strokeWidth={4}
              />
              {/* Pixel-exact approved character head PNG */}
              <image
                href={staticFile(rig.headSrc)}
                x={rig.headCx - rig.headW / 2}
                y={-rig.headH + 8}
                width={rig.headW}
                height={rig.headH}
                preserveAspectRatio="xMidYMax meet"
              />
            </g>
          </g>
        </g>
      </svg>

      {/* Crisp floating speaker name pill when speaking */}
      {isSpeaking && Boolean(charDef.name) && (
        <div
          style={{
            position: "absolute",
            left: -130,
            top: -heightPx - (heightPx < 310 ? 30 : 36) + pose.pelvisY * scaleFactor,
            width: 260,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: heightPx < 310 ? "3px 11px" : "4px 14px",
              borderRadius: 999,
              background: "rgba(18, 16, 22, 0.88)",
              border: `2.5px solid ${speakerBadgeColor}`,
              color: "#fffdf5",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: heightPx < 310 ? 15 : 17,
              letterSpacing: 0.4,
              whiteSpace: "nowrap",
              boxShadow: "0 6px 14px rgba(0,0,0,0.45)",
            }}
          >
            {charDef.name}
          </div>
        </div>
      )}
    </div>
  );
};
