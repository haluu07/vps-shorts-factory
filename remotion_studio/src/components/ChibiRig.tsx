import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CharacterDef } from "../types";

export const CHIBI_FOOT_Y = 302;
const INK = "#12141c";

function shadeHex(hex: string | undefined, factor: number): string {
  const clean = (hex || "#888888").replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const num = parseInt(full, 16) || 0;
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export interface ChibiRigProps {
  charDef: CharacterDef;
  x: number;
  y: number;
  scale: number;
  facing: number;
  expression: string;
  action: string;
  mouthOpen: number;
  dimmed: boolean;
  wet: boolean;
  rimColor: string;
  phase: number;
  sceneFrame: number;
  propOverride?: string | null;
  rigUid?: string;
}

export const ChibiRig: React.FC<ChibiRigProps> = ({
  charDef,
  x,
  y,
  scale,
  facing,
  expression,
  action,
  mouthOpen,
  dimmed,
  wet,
  rimColor,
  phase,
  sceneFrame,
  propOverride,
  rigUid,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Unique SVG gradient prefix per actor instance (prevents defs collisions across multi-actor scenes)
  const uid = (rigUid || `r${Math.round(phase * 100)}`).replace(/[^a-zA-Z0-9_-]/g, "");

  // Smooth spring entrance for poses & prop gestures
  const armSpring = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.78 },
  });

  const skinBase = charDef.skin || "#c59d84";
  const isZombieExpr = expression === "zombie" || action === "zombie_shamble";
  const skin = isZombieExpr ? "#9ca894" : skinBase;
  const eyeColor = charDef.eye_color || "#2a201b";
  const hair = charDef.hair_color || "#181b22";
  const hairStyle = charDef.hair_style || "spiky_wind";
  const outfitStyle = charDef.outfit_style || "ranger_jacket";
  const outer = charDef.outfit_color || "#2a3b30";
  const inner = charDef.inner_color || "#c2bdb2";
  const accent = charDef.accent_color || "#18211c";
  const pants = charDef.pants_color || "#1b2029";
  const shoe = charDef.shoe_color || "#13151b";
  const feats = new Set(charDef.face_features || []);
  const activeProp = propOverride !== undefined ? propOverride : charDef.prop;

  const torsoBot = outfitStyle === "shroud_robe" ? 268 : outfitStyle === "coat_scarf" ? 246 : 226;

  // Breathing & dialogue micro-motion (eerie stillness for ghosts)
  const isEerieStill = action === "stare_eerie" || expression === "ghost_stare";
  const breathAmp = isEerieStill ? 0.65 : 3.0;
  const breathY = Math.sin(t * 2.2 + phase) * breathAmp;
  const mOpen = Math.max(0, Math.min(1, mouthOpen));
  const speakBob = mOpen > 0.14 ? -mOpen * 3.4 : 0;

  // Articulated locomotion & posture solver
  let walkBob = 0;
  let crouchY = 0;
  let tiltDeg = 0;
  let headTilt = 0;
  let shakeX = 0;
  let shakeY = 0;
  let legRotL = 0;
  let legRotR = 0;
  let legLiftL = 0;
  let legLiftR = 0;
  let strideWave = 0;

  if (action === "walk") {
    const cyc = t * 7.2 + phase;
    strideWave = Math.sin(cyc);
    walkBob = Math.abs(strideWave) * -9.5;
    tiltDeg = 2.8 + Math.sin(cyc * 0.5) * 1.6;
    legRotL = strideWave * 21;
    legRotR = -strideWave * 21;
    legLiftL = Math.max(0, strideWave) * -10;
    legLiftR = Math.max(0, -strideWave) * -10;
  } else if (action === "run") {
    const cyc = t * 13.4 + phase;
    strideWave = Math.sin(cyc);
    walkBob = Math.abs(strideWave) * -15.0;
    tiltDeg = 9.5 + Math.sin(cyc) * 2.2;
    headTilt = -4.0;
    legRotL = strideWave * 36;
    legRotR = -strideWave * 36;
    legLiftL = Math.max(0, strideWave) * -16;
    legLiftR = Math.max(0, -strideWave) * -16;
  } else if (action === "creep") {
    const cyc = t * 3.8 + phase;
    strideWave = Math.sin(cyc);
    crouchY = 14;
    walkBob = Math.abs(strideWave) * -4.5;
    tiltDeg = 6.5;
    headTilt = -3.5;
    legRotL = strideWave * 13;
    legRotR = -strideWave * 13;
    legLiftL = Math.max(0, strideWave) * -6;
    legLiftR = Math.max(0, -strideWave) * -6;
  } else if (action === "step_back") {
    const cyc = t * 6.0 + phase;
    strideWave = Math.sin(cyc);
    walkBob = Math.abs(strideWave) * -6.0;
    tiltDeg = -6.2;
    headTilt = 3.5;
    legRotL = -strideWave * 17;
    legRotR = strideWave * 17;
    legLiftL = Math.max(0, -strideWave) * -8;
    legLiftR = Math.max(0, strideWave) * -8;
  } else if (action === "stumble") {
    const cyc = t * 7.8 + phase;
    strideWave = Math.sin(cyc);
    walkBob = Math.abs(strideWave) * -10.5;
    tiltDeg = -4.5 + Math.sin(t * 6.4) * 7.5;
    headTilt = Math.cos(t * 6.4) * 7.0;
    legRotL = strideWave * 24;
    legRotR = -strideWave * 18;
    legLiftL = Math.max(0, strideWave) * -12;
  } else if (action === "zombie_shamble") {
    const cyc = t * 3.5 + phase;
    strideWave = Math.sin(cyc);
    walkBob = Math.max(0, strideWave) * -7.0;
    tiltDeg = 10.5 + Math.sin(cyc * 0.5) * 3.5;
    headTilt = 14.0 + Math.sin(t * 1.9 + phase) * 5.0;
    legRotL = strideWave * 17;
    legRotR = -strideWave * 10;
    legLiftL = Math.max(0, strideWave) * -6;
  } else if (action === "crouch") {
    crouchY = 26;
    tiltDeg = 5.5;
    shakeX = Math.sin(t * 28) * 1.4;
    legRotL = -16;
    legRotR = 16;
  } else if (action === "tremble") {
    shakeX = Math.sin(t * 42.0) * 3.2;
    headTilt = Math.sin(t * 26.0) * 1.8;
  } else if (action === "panic_shake") {
    shakeX = Math.sin(t * 46.0) * 4.6;
    shakeY = Math.cos(t * 38.0) * 2.2;
    tiltDeg = -3.0 + Math.sin(t * 22.0) * 2.5;
  } else if (action === "lean_in") {
    tiltDeg = 4.2;
    headTilt = 3.0;
  } else if (action === "look_around") {
    tiltDeg = Math.sin(t * 1.45) * 2.4;
    headTilt = Math.sin(t * 1.85) * 5.5;
  } else if (action === "stare_eerie") {
    headTilt = -12.5 + Math.sin(t * 0.9) * 1.8;
  }

  // Subtle head nod when character is actually speaking (never fires for narrator)
  if (mOpen > 0.14) {
    headTilt += Math.sin(t * 10.5) * mOpen * 2.8;
  }

  const isBlinking = (t + phase * 0.25) % 3.5 > 3.34;
  const noBlinkExpr =
    expression === "ghost_stare" ||
    expression === "terrified" ||
    expression === "panic" ||
    expression === "shocked" ||
    expression === "zombie";
  const closed = expression === "sigh_closed" || (isBlinking && !noBlinkExpr);

  const lookBase = action === "look_around" ? Math.sin(t * 2.1) * 6.5 : 3.2;
  const lookShift = expression === "suspicious" || expression === "skeptical" ? 5.2 : lookBase;
  const jitter =
    expression === "terrified" || expression === "panic" || expression === "crying"
      ? Math.sin(t * 36) * 1.7
      : 0;

  const totalScale = (charDef.scale || 1.0) * scale;
  const dir = facing === -1 ? -1 : 1;

  // Front (right) & Back (left) arm kinematics anchored to shoulder bones
  const tap = action === "knock" ? Math.pow(Math.max(0, Math.sin(t * 9.5)), 3) : 0;
  const hasFlashlight = activeProp === "flashlight" || activeProp === "camera_rig";
  const hasPhone = activeProp === "smartphone";
  const hasRadio = activeProp === "radio";
  const hasLeftLight = activeProp === "lantern" || activeProp === "oil_lamp";

  let rightArmRot = Math.sin(t * 2.2 + phase) * 2.6;
  let leftArmRot = -Math.sin(t * 2.2 + phase) * 2.2;

  if (action === "knock") {
    rightArmRot = (-74 - tap * 18) * armSpring;
  } else if (action === "point_flashlight") {
    rightArmRot = (-84 + Math.sin(t * 1.9) * 6.5) * armSpring;
  } else if (action === "reach" || action === "point" || action === "warn_point") {
    rightArmRot = -68 * armSpring + Math.sin(t * 4.2) * 3.0;
  } else if (action === "talk_radio") {
    rightArmRot = -114 * armSpring + Math.sin(t * 5.0) * 2.0;
  } else if (action === "hold_phone") {
    rightArmRot = -86 * armSpring + Math.sin(t * 2.6) * 2.5;
  } else if (action === "panic_shake") {
    rightArmRot = (-122 + Math.sin(t * 28) * 6) * armSpring;
    leftArmRot = (120 + Math.cos(t * 28) * 6) * armSpring;
  } else if (action === "step_back") {
    rightArmRot = -54 * armSpring + strideWave * 6;
    leftArmRot = 42 * armSpring - strideWave * 6;
  } else if (action === "zombie_shamble") {
    rightArmRot = -76 + Math.sin(t * 2.6 + phase) * 7;
    leftArmRot = 62 + Math.cos(t * 2.4 + phase) * 6;
  } else if (action === "run") {
    rightArmRot = hasFlashlight ? -68 + strideWave * 12 : -strideWave * 32;
    leftArmRot = hasLeftLight ? 42 - strideWave * 10 : strideWave * 32;
  } else if (action === "walk" || action === "creep" || action === "stumble") {
    const armSwing = action === "creep" ? 10 : 19;
    rightArmRot = hasFlashlight
      ? -62 + strideWave * 6
      : hasPhone
        ? -78 + strideWave * 4
        : -strideWave * armSwing;
    leftArmRot = hasLeftLight ? 36 - strideWave * 6 : strideWave * armSwing;
  } else if (action === "look_around" && hasFlashlight) {
    rightArmRot = -76 + Math.sin(t * 2.1) * 14;
  } else {
    // Natural pose defaults when holding practical props during idle/dialogue
    if (hasFlashlight) rightArmRot = -58 * armSpring + Math.sin(t * 1.8 + phase) * 3.0;
    else if (hasPhone) rightArmRot = -78 * armSpring + Math.sin(t * 2.0 + phase) * 2.0;
    else if (hasRadio) rightArmRot = (mOpen > 0.14 ? -102 : -46) * armSpring + Math.sin(t * 2.2) * 2.5;
    else if (activeProp === "crowbar" || activeProp === "talisman" || activeProp === "incense") {
      rightArmRot = -44 * armSpring + Math.sin(t * 2.1) * 2.8;
    }
    if (hasLeftLight) leftArmRot = 36 * armSpring + Math.sin(t * 1.9 + phase) * 3.5;
  }

  // Secondary hair & scarf follow-through
  const moveBoost = action === "run" ? 2.4 : action === "walk" ? 1.5 : 1.0;
  const sway = Math.sin(t * 2.2 * moveBoost + phase) * (3.5 * moveBoost);

  // Expressive brow & eyelid geometry
  let bLY = -24, bRY = -24, bLA = 0, bRA = 0;
  if (expression === "worried" || expression === "sigh_closed" || expression === "sad" || expression === "crying") {
    bLY = -28; bRY = -28; bLA = -18; bRA = 18;
  } else if (expression === "skeptical" || expression === "suspicious") {
    bLY = -32; bRY = -20; bLA = -8; bRA = -12;
  } else if (expression === "stern" || expression === "eerie_smile" || expression === "creepy_smile") {
    bLY = -20; bRY = -20; bLA = 17; bRA = -17;
  } else if (expression === "angry") {
    bLY = -17; bRY = -17; bLA = 26; bRA = -26;
  } else if (expression === "shocked" || expression === "terrified" || expression === "panic") {
    bLY = -36; bRY = -36; bLA = -14; bRA = 14;
  } else if (expression === "tired" || expression === "zombie") {
    bLY = -21; bRY = -21; bLA = -6; bRA = 6;
  } else if (expression === "relieved" || expression === "warm_smile") {
    bLY = -30; bRY = -30; bLA = -8; bRA = 8;
  }

  const hOpen =
    expression === "tired" || expression === "zombie"
      ? 0.58
      : expression === "skeptical" || expression === "suspicious"
        ? 0.64
        : expression === "angry"
          ? 0.78
          : expression === "eerie_smile" || expression === "creepy_smile"
            ? 0.74
            : expression === "shocked" || expression === "terrified" || expression === "panic"
              ? 1.16
              : 1.0;

  // Dynamic light flicker for live flame / nervous flashlight
  const lanternFlicker = 0.88 + 0.12 * Math.sin(t * 14.3 + phase) * Math.cos(t * 9.7);
  const flashFlicker =
    action === "tremble" || action === "panic_shake"
      ? Math.sin(t * 31) > -0.78
        ? 1.0
        : 0.35
      : 1.0;
  const pendulumDeg = -leftArmRot + Math.sin(t * 3.1 + phase) * (action === "run" ? 13 : 5.5) - tiltDeg;

  const isDreadFace =
    expression === "terrified" ||
    expression === "panic" ||
    expression === "creepy_smile" ||
    expression === "eerie_smile";
  const isTinyPupil = expression === "shocked" || expression === "terrified" || expression === "panic";

  return (
    <g
      transform={`translate(${x + shakeX}, ${y + breathY + walkBob + speakBob + crouchY + shakeY}) rotate(${tiltDeg * dir}) scale(${totalScale * dir}, ${totalScale})`}
      style={{
        filter: [
          `drop-shadow(${-4.5 * dir}px -2.5px 0px ${rimColor})`,
          dimmed ? "brightness(0.72)" : "",
        ]
          .filter(Boolean)
          .join(" "),
      }}
    >
      <defs>
        <linearGradient id={`${uid}-flCore`} x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#fffce0" stopOpacity="0.62" />
          <stop offset="35%" stopColor="#fff3b8" stopOpacity="0.30" />
          <stop offset="78%" stopColor="#ffe89e" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#ffe89e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-flWide`} x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#fff5cc" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#ffe49c" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffe49c" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-flSpot`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="0.44" />
          <stop offset="55%" stopColor="#ffecad" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ffecad" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-lanPool`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd77a" stopOpacity="0.56" />
          <stop offset="38%" stopColor="#ffae42" stopOpacity="0.24" />
          <stop offset="76%" stopColor="#ff8826" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#ff8826" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-phoneCone`} x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#9edcff" stopOpacity="0.46" />
          <stop offset="60%" stopColor="#72c2ff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#72c2ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-dread`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0e142e" stopOpacity="0.66" />
          <stop offset="52%" stopColor="#121836" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#121836" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Backpack silhouette behind torso (when prop === 'backpack') */}
      {activeProp === "backpack" && (
        <g transform={`translate(-56, ${116 + Math.abs(strideWave) * 2})`}>
          <rect x={-36} y={0} width={54} height={96} rx={18} fill="#3f4d3b" stroke={INK} strokeWidth={3.8} />
          <rect x={-30} y={14} width={40} height={28} rx={9} fill="#2e382b" stroke={INK} strokeWidth={2.6} />
          <rect x={-26} y={54} width={34} height={26} rx={7} fill="#4d5c48" stroke={INK} strokeWidth={2.4} />
        </g>
      )}

      {/* Back Hair Layer */}
      {hairStyle === "bob_wavy" && (
        <path
          d={`M -114 -18 C -132 26 ${-130 + sway} 98 ${-104 + sway} 126 Q -68 122 -48 106 L 48 106 Q 68 122 ${104 + sway} 126 C ${130 + sway} 98 132 26 114 -18 A 114 114 0 0 0 -114 -18 Z`}
          fill={hair}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      )}
      {hairStyle === "long_ghost" && (
        <path
          d={`M -114 -18 C -136 48 ${-138 + sway * 1.6} 168 ${-118 + sway * 1.6} 260 L -64 232 L 0 264 L 64 232 L ${118 + sway * 1.6} 260 C ${138 + sway * 1.6} 168 136 48 114 -18 Z`}
          fill={hair}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      )}
      {hairStyle === "bun_pin" && (
        <g>
          <circle cx={-6} cy={-112} r={32} fill={hair} stroke={INK} strokeWidth={3.8} />
          <line x1={-48} y1={-98} x2={40} y2={-128} stroke="#754628" strokeWidth={6.5} strokeLinecap="round" />
        </g>
      )}
      {hairStyle === "hoodie_up" && (
        <path
          d="M -124 114 C -144 -10 -122 -134 0 -138 C 122 -134 144 -10 124 114 Z"
          fill={charDef.outfit_color || "#161920"}
          stroke={INK}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
      )}

      {/* Ground Contact Shadow + Hip-Pivoted Articulated Legs & Boots */}
      <ellipse
        cx={0}
        cy={302 - walkBob * 0.55 - crouchY * 0.4}
        rx={58 + Math.abs(legRotL) * 0.35}
        ry={12}
        fill="rgba(6, 10, 16, 0.38)"
      />
      {[
        { lx: -24, rot: legRotL, lift: legLiftL, sh: 0.94 },
        { lx: 24, rot: legRotR, lift: legLiftR, sh: 0.84 },
      ].map(({ lx, rot, lift, sh }, idx) => (
        <g key={idx} transform={`translate(${lx}, ${214 + lift * 0.35}) rotate(${rot})`}>
          <rect
            x={-13}
            y={0}
            width={26}
            height={76 + lift * 0.35}
            rx={8}
            fill={shadeHex(pants, sh)}
            stroke={INK}
            strokeWidth={3.6}
          />
          <ellipse
            cx={3}
            cy={76 + lift * 0.35}
            rx={21}
            ry={12}
            fill={shadeHex(shoe, sh)}
            stroke={INK}
            strokeWidth={3.6}
          />
        </g>
      ))}
      {action === "run" && (
        <g opacity="0.45" stroke="#d9e6f2" strokeWidth={3} strokeLinecap="round">
          <line x1={-76} y1={266} x2={-114} y2={266} />
          <line x1={-66} y1={284} x2={-124} y2={284} />
        </g>
      )}

      {/* Back Arm Bone (-1) + Hand-Anchored Left Props (lantern / oil_lamp / medical_bag / notebook) */}
      <g transform={`translate(-60, 120) rotate(${leftArmRot})`}>
        <path
          d="M -2 -6 C -36 6 -42 52 -32 84 Q -18 92 -4 78 C -10 48 -6 26 2 12 Z"
          fill={shadeHex(outer, 0.96)}
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <circle cx={-19} cy={90} r={14} fill={skin} stroke={INK} strokeWidth={3.2} />

        {/* Hanging Storm Lantern / Traditional Oil Lamp (gravity-balanced pendulum + real lighting pool) */}
        {(activeProp === "lantern" || activeProp === "oil_lamp") && (
          <g transform={`translate(-19, 96) rotate(${pendulumDeg})`}>
            {/* Real warm ambient illumination pool */}
            <circle
              cx={0}
              cy={42}
              r={260 * lanternFlicker}
              fill={`url(#${uid}-lanPool)`}
              style={{ mixBlendMode: "screen" }}
            />
            <circle
              cx={0}
              cy={40}
              r={104 * lanternFlicker}
              fill="rgba(255, 224, 132, 0.30)"
              style={{ mixBlendMode: "screen" }}
            />
            {/* Wire handle hooked cleanly into hand */}
            <path d="M -12 14 C -14 -4 14 -4 12 14" fill="none" stroke="#2c241e" strokeWidth={3.6} />
            {activeProp === "oil_lamp" ? (
              <g>
                {/* Vietnamese traditional glass chimney oil lamp (đèn dầu) */}
                <path
                  d="M -11 16 C -16 30 -16 42 -9 50 L 9 50 C 16 42 16 30 11 16 Z"
                  fill="rgba(255, 228, 152, 0.78)"
                  stroke={INK}
                  strokeWidth={2.8}
                />
                <ellipse cx={0} cy={35} rx={5.5 * lanternFlicker} ry={10 * lanternFlicker} fill="#fff7c2" />
                <ellipse cx={0} cy={38} rx={3} ry={5.5} fill="#ff9824" />
                <ellipse cx={0} cy={55} rx={18} ry={9} fill="#6e3a20" stroke={INK} strokeWidth={3.0} />
              </g>
            ) : (
              <g>
                <rect x={-15} y={18} width={30} height={40} rx={7} fill="#ffcf70" stroke={INK} strokeWidth={3.0} />
                <ellipse cx={0} cy={38} rx={6 * lanternFlicker} ry={11 * lanternFlicker} fill="#fff9d6" />
                <line x1={-6} y1={18} x2={-6} y2={58} stroke="#2a221c" strokeWidth={2.2} />
                <line x1={6} y1={18} x2={6} y2={58} stroke="#2a221c" strokeWidth={2.2} />
                <rect x={-19} y={12} width={38} height={8} rx={3} fill="#3a3128" stroke={INK} strokeWidth={2.6} />
                <rect x={-19} y={56} width={38} height={8} rx={3} fill="#3a3128" stroke={INK} strokeWidth={2.6} />
              </g>
            )}
          </g>
        )}

        {/* First-Aid Medical Bag */}
        {activeProp === "medical_bag" && (
          <g transform={`translate(-19, 98) rotate(${pendulumDeg * 0.6})`}>
            <path d="M -12 8 C -12 -5 12 -5 12 8" fill="none" stroke="#222730" strokeWidth={4.0} />
            <rect x={-26} y={8} width={52} height={38} rx={7} fill="#dfe6ea" stroke={INK} strokeWidth={3.2} />
            <rect x={-5} y={17} width={10} height={20} rx={2} fill="#c83232" />
            <rect x={-10} y={22} width={20} height={10} rx={2} fill="#c83232" />
          </g>
        )}

        {/* Leather Notebook / Diary */}
        {activeProp === "notebook" && (
          <g transform="translate(-20, 88) rotate(-14)">
            <rect x={-18} y={-22} width={36} height={46} rx={4} fill="#523729" stroke={INK} strokeWidth={3.0} />
            <line x1={-10} y1={-20} x2={-10} y2={22} stroke="#2a1a12" strokeWidth={2.5} />
            <rect x={-4} y={-10} width={16} height={8} rx={2} fill="#e8dcc4" opacity="0.85" />
          </g>
        )}
      </g>

      {/* Torso Group */}
      <path
        d={`M -64 114 Q -36 98 0 98 Q 36 98 64 114 C 74 152 74 ${torsoBot - 22} 72 ${torsoBot} Q 0 ${torsoBot + 10} -72 ${torsoBot} C -74 ${torsoBot - 22} -74 152 -64 114 Z`}
        fill={outer}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {outfitStyle === "ranger_jacket" && (
        <g>
          <polygon points="-20,98 0,142 20,98" fill={inner} stroke={INK} strokeWidth={2.8} />
          <line x1={0} y1={142} x2={0} y2={torsoBot} stroke={shadeHex(outer, 0.55)} strokeWidth={2.8} />
          {[-48, 14].map((px) => (
            <g key={px}>
              <rect x={px} y={162} width={34} height={34} rx={5} fill={shadeHex(outer, 0.86)} stroke={INK} strokeWidth={2.4} />
              <polyline points={`${px},173 ${px + 17},180 ${px + 34},173`} fill="none" stroke={INK} strokeWidth={2.2} />
            </g>
          ))}
        </g>
      )}
      {outfitStyle === "flannel_vest" && (
        <g>
          <polygon points={`-28,98 -26,${torsoBot} 26,${torsoBot} 28,98`} fill={inner} stroke={INK} strokeWidth={2.8} />
          <polygon points="-20,98 -36,126 -12,130" fill={shadeHex(inner, 0.88)} stroke={INK} strokeWidth={2.4} />
          <polygon points="20,98 36,126 12,130" fill={shadeHex(inner, 0.88)} stroke={INK} strokeWidth={2.4} />
        </g>
      )}
      {outfitStyle === "coat_scarf" && (
        <g>
          <polygon points={`-16,148 -11,${torsoBot} 11,${torsoBot} 16,148`} fill={shadeHex(outer, 0.72)} stroke={INK} strokeWidth={2.6} />
          <rect x={-40} y={96} width={80} height={34} rx={15} fill={accent} stroke={INK} strokeWidth={3.2} />
          <rect
            x={6}
            y={118}
            width={26}
            height={78}
            rx={7}
            transform={`rotate(${(sway * 0.7).toFixed(2)}, 19, 118)`}
            fill={shadeHex(accent, 0.92)}
            stroke={INK}
            strokeWidth={2.8}
          />
        </g>
      )}
      {outfitStyle === "open_jacket" && (
        <polygon points={`-26,98 -28,${torsoBot} 28,${torsoBot} 26,98`} fill={inner} stroke={INK} strokeWidth={2.8} />
      )}
      {outfitStyle === "dark_shirt_buttons" && (
        <g>
          <polyline points="-18,98 0,124 18,98" fill="none" stroke={INK} strokeWidth={2.8} />
          <line x1={0} y1={124} x2={0} y2={torsoBot} stroke={shadeHex(outer, 0.55)} strokeWidth={2.6} />
          <circle cx={0} cy={148} r={3.2} fill={accent} />
          <circle cx={0} cy={176} r={3.2} fill={accent} />
          <circle cx={0} cy={204} r={3.2} fill={accent} />
        </g>
      )}
      {outfitStyle === "ao_ba_ba" && (
        <g>
          <line x1={0} y1={104} x2={0} y2={torsoBot} stroke={shadeHex(outer, 0.52)} strokeWidth={2.8} />
          {[132, 160, 188].map((by) => (
            <circle key={by} cx={0} cy={by} r={3.4} fill={inner} stroke={INK} strokeWidth={1.6} />
          ))}
          <rect x={-48} y={170} width={30} height={32} rx={6} fill={shadeHex(outer, 0.88)} stroke={INK} strokeWidth={2.4} />
          <rect x={18} y={170} width={30} height={32} rx={6} fill={shadeHex(outer, 0.88)} stroke={INK} strokeWidth={2.4} />
        </g>
      )}
      {outfitStyle === "raincoat" && (
        <polygon points="-42,86 -32,128 32,128 42,86" fill={shadeHex(outer, 0.8)} stroke={INK} strokeWidth={3.2} />
      )}
      {activeProp === "backpack" && (
        <g fill="none" stroke="#2b3328" strokeWidth={8} strokeLinecap="round">
          <path d="M -42 106 C -48 144 -48 180 -44 216" />
          <path d="M 42 106 C 48 144 48 180 44 216" />
        </g>
      )}

      {/* Neck & Articulated Head Bone */}
      <rect x={-16} y={76} width={32} height={32} rx={11} fill={shadeHex(skin, 0.86)} stroke={INK} strokeWidth={3.2} />
      <g transform={`rotate(${headTilt}, 0, 90)`}>
        {[-114, 114].map((ex) => (
          <ellipse key={ex} cx={ex} cy={12} rx={13} ry={19} fill={shadeHex(skin, 0.92)} stroke={INK} strokeWidth={3.6} />
        ))}
        <path
          d="M 0 -96 C 76 -96 114 -52 112 8 C 111 56 82 92 0 96 C -82 92 -111 56 -112 8 C -114 -52 -76 -96 0 -96 Z"
          fill={skin}
          stroke={INK}
          strokeWidth={4.2}
        />

        {/* Anime Forehead Dread Shadow for terrified / panic / creepy_smile */}
        {isDreadFace && (
          <path
            d="M 0 -94 C 72 -94 108 -52 108 6 L -108 6 C -108 -52 -72 -94 0 -94 Z"
            fill={`url(#${uid}-dread)`}
          />
        )}

        {/* Face details */}
        {expression !== "ghost_stare" && !isZombieExpr && (
          <>
            <ellipse cx={-64} cy={34} rx={15} ry={8} fill={expression === "warm_smile" || expression === "relieved" ? "rgba(235, 110, 108, 0.34)" : "rgba(218, 112, 102, 0.22)"} />
            <ellipse cx={64} cy={34} rx={15} ry={8} fill={expression === "warm_smile" || expression === "relieved" ? "rgba(235, 110, 108, 0.34)" : "rgba(218, 112, 102, 0.22)"} />
          </>
        )}
        {isZombieExpr && (
          <g fill="none" stroke="#424e3d" strokeWidth={2.4} opacity="0.72">
            <path d="M -78 24 Q -62 34 -48 28" />
            <path d="M 52 24 Q 68 38 82 26" />
            <path d="M -28 -36 L -14 -24 L -24 -12" />
          </g>
        )}
        {(feats.has("eyebags") || isZombieExpr) &&
          [-42, 42].map((sx) => (
            <path key={sx} d={`M ${sx - 16} 28 Q ${sx} 36 ${sx + 16} 28`} fill="none" stroke={shadeHex(skin, 0.58)} strokeWidth={2.5} />
          ))}
        {feats.has("wrinkles") && (
          <g fill="none" stroke={shadeHex(skin, 0.66)} strokeWidth={2.0}>
            <path d="M -26 -34 Q 0 -38 26 -34" />
            <path d="M -16 -44 Q 0 -47 16 -44" />
          </g>
        )}
        {feats.has("mustache_goatee") && (
          <g fill={charDef.hair_color || "#585d66"}>
            <path d="M -22 46 Q 0 38 22 46 Q 0 49 -22 46 Z" />
            <ellipse cx={0} cy={74} rx={9} ry={12} />
          </g>
        )}

        {/* Brows */}
        {expression !== "ghost_stare" && (
          <>
            <g transform={`translate(-42, ${bLY}) rotate(${bLA})`}>
              <path d="M -18 1 Q 0 -3 18 0" fill="none" stroke={INK} strokeWidth={expression === "angry" ? 5.2 : 4.4} strokeLinecap="round" />
            </g>
            <g transform={`translate(42, ${bRY}) rotate(${bRA})`}>
              <path d="M -18 1 Q 0 -3 18 0" fill="none" stroke={INK} strokeWidth={expression === "angry" ? 5.2 : 4.4} strokeLinecap="round" />
            </g>
          </>
        )}

        {/* Glossy Chibi Eyes (19 expressive moods) */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 42}, 4)`}>
            {closed ? (
              <path d="M -14 0 Q 0 11 14 0" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            ) : expression === "relieved" || expression === "warm_smile" ? (
              <path d="M -14 2 Q 0 -11 14 2" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            ) : expression === "ghost_stare" ? (
              <>
                <ellipse cx={0} cy={0} rx={17} ry={19} fill="#14161e" stroke={INK} strokeWidth={3.6} />
                <circle cx={0} cy={0} r={5.5} fill="#d8eeff" />
              </>
            ) : isZombieExpr ? (
              <>
                <ellipse cx={0} cy={0} rx={18} ry={14} fill="#ced8c4" stroke={INK} strokeWidth={3.6} />
                <circle cx={lookShift * 0.5} cy={1} r={9.5} fill="#8a9660" />
                <circle cx={lookShift * 0.5} cy={1} r={3.2} fill="#1b1f14" />
              </>
            ) : (
              <>
                <ellipse cx={0} cy={0} rx={18.5} ry={20.5 * hOpen} fill="#f4f7fa" stroke={INK} strokeWidth={3.5} />
                <circle
                  cx={lookShift + jitter}
                  cy={jitter}
                  r={isTinyPupil ? 7.2 : 12.8}
                  fill={eyeColor}
                />
                <circle
                  cx={lookShift + jitter}
                  cy={jitter}
                  r={(isTinyPupil ? 7.2 : 12.8) * 0.54}
                  fill={INK}
                />
                <circle
                  cx={lookShift - 4.5}
                  cy={-5.0}
                  r={isTinyPupil ? 2.2 : 4.2}
                  fill="#ffffff"
                />
                <circle cx={lookShift + 4.0} cy={5.0} r={1.9} fill="#ffffff" />
                {/* Glistening tear rim for sad / crying */}
                {(expression === "crying" || expression === "sad") && (
                  <path
                    d="M -14 13 Q 0 21 14 13"
                    fill="none"
                    stroke="#a4dcff"
                    strokeWidth={4.2}
                    strokeLinecap="round"
                    opacity="0.92"
                  />
                )}
              </>
            )}
          </g>
        ))}

        {/* Animated Falling Tears for Crying */}
        {expression === "crying" &&
          [-42, 42].map((tx, idx) => {
            const cyc = (t * 1.15 + idx * 0.45) % 1.0;
            const ty = 24 + cyc * 44;
            const ta = Math.sin(cyc * Math.PI) * 0.92;
            return (
              <path
                key={tx}
                d={`M ${tx} ${ty - 8} Q ${tx + 5.5} ${ty + 2} ${tx} ${ty + 8} Q ${tx - 5.5} ${ty + 2} ${tx} ${ty - 8} Z`}
                fill={`rgba(162, 224, 255, ${ta.toFixed(2)})`}
                stroke={`rgba(18, 28, 44, ${(ta * 0.7).toFixed(2)})`}
                strokeWidth={1.8}
              />
            );
          })}

        {/* Anime Shock Sparks (!) & Angry Cross-Mark */}
        {expression === "shocked" && (
          <g stroke="#ffe38a" strokeWidth={3.6} strokeLinecap="round" opacity={(0.7 + 0.3 * Math.sin(t * 24)).toFixed(2)}>
            <line x1={-124} y1={-44} x2={-106} y2={-32} />
            <line x1={-128} y1={-22} x2={-108} y2={-22} />
            <line x1={124} y1={-44} x2={106} y2={-32} />
            <line x1={128} y1={-22} x2={108} y2={-22} />
          </g>
        )}
        {expression === "angry" && (
          <g transform="translate(76, -34)" stroke="#d93b3b" strokeWidth={3.4} strokeLinecap="round" fill="none">
            <path d="M -8 -2 L -2 -2 L -2 -8" />
            <path d="M 8 -2 L 2 -2 L 2 -8" />
            <path d="M -8 4 L -2 4 L -2 10" />
            <path d="M 8 4 L 2 4 L 2 10" />
          </g>
        )}

        {feats.has("glasses") && (
          <g fill="none" stroke="#1a1d24" strokeWidth={3.2}>
            <rect x={-64} y={-18} width={44} height={42} rx={10} />
            <rect x={20} y={-18} width={44} height={42} rx={10} />
            <line x1={-20} y1={2} x2={20} y2={2} />
          </g>
        )}

        {/* Nose + Mouth (Strict RMS Lip-Sync ONLY when character itself speaks!) */}
        <path d="M -3 30 Q 0 33 3 30" fill="none" stroke={shadeHex(skin, 0.56)} strokeWidth={2.8} strokeLinecap="round" />
        <g transform="translate(0, 56)">
          {mOpen > 0.14 ? (
            <>
              <ellipse cx={0} cy={2} rx={9 + mOpen * 9} ry={4 + mOpen * 11} fill="#2b0f13" stroke={INK} strokeWidth={3.2} />
              {mOpen > 0.42 && (
                <rect
                  x={-(9 + mOpen * 9) * 0.58}
                  y={2 - (4 + mOpen * 11) * 0.72}
                  width={(9 + mOpen * 9) * 1.16}
                  height={3.5}
                  fill="#f2efe9"
                />
              )}
            </>
          ) : expression === "sigh_closed" || expression === "shocked" ? (
            <ellipse cx={0} cy={2} rx={6.5} ry={8.5} fill="#2b0f13" stroke={INK} strokeWidth={3.0} />
          ) : expression === "eerie_smile" || expression === "creepy_smile" ? (
            <path d="M -28 -2 Q 0 22 28 -2 Q 0 11 -28 -2 Z" fill="#f2efe9" stroke={INK} strokeWidth={3.2} />
          ) : expression === "terrified" || expression === "panic" ? (
            <path
              d="M -16 6 Q -8 -4 0 5 Q 8 -4 16 6 Q 8 15 0 12 Q -8 15 -16 6 Z"
              fill="#2b0f13"
              stroke={INK}
              strokeWidth={3.2}
            />
          ) : expression === "angry" ? (
            <rect x={-16} y={-2} width={32} height={10} rx={4} fill="#f2efe9" stroke={INK} strokeWidth={3.2} />
          ) : isZombieExpr ? (
            <g>
              <ellipse cx={0} cy={5} rx={17} ry={13} fill="#1f0c0e" stroke={INK} strokeWidth={3.2} />
              <polygon points="-10,-5 -6,1 -2,-5" fill="#d8d4b8" />
              <polygon points="2,-5 6,2 10,-5" fill="#d8d4b8" />
            </g>
          ) : expression === "relieved" || expression === "warm_smile" ? (
            <path d="M -15 0 Q 0 12 15 0" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          ) : expression === "worried" || expression === "stern" || expression === "sad" || expression === "crying" ? (
            <path d="M -14 6 Q 0 -4 14 6" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          ) : expression === "suspicious" || expression === "skeptical" ? (
            <line x1={-13} y1={3} x2={13} y2={1} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          ) : (
            <path d="M -11 2 Q 0 5 11 2" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          )}
        </g>

        {/* Cold Sweat Drop */}
        {(expression === "worried" || expression === "shocked" || expression === "terrified" || expression === "panic") && (
          <path
            d="M 0 -10 Q 7 2 0 10 Q -7 2 0 -10 Z"
            transform={`translate(82, ${-20 + ((t * 18) % 24) * 0.4})`}
            fill="#a6dbfa"
            stroke={INK}
            strokeWidth={2.2}
          />
        )}

        {/* Front Hair Styles */}
        {hairStyle === "spiky_wind" && (
          <path
            d="M -114 -4 C -122 -68 -76 -118 -10 -120 L 14 -136 L 32 -114 L 68 -128 C 116 -98 122 -52 114 -4 Q 96 -42 68 -50 L 38 -36 L 18 -58 L -18 -34 L -42 -56 Q -88 -42 -114 -4 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        )}
        {hairStyle === "swept_mature" && (
          <g>
            <path
              d="M -112 -4 C -118 -68 -72 -108 0 -110 C 72 -108 118 -68 112 -4 Q 92 -48 52 -58 Q 0 -68 -52 -58 Q -92 -48 -112 -4 Z"
              fill={hair}
              stroke={INK}
              strokeWidth={4}
            />
            <line x1={-86} y1={-46} x2={-54} y2={-76} stroke={shadeHex(hair, 1.55)} strokeWidth={2.6} />
            <line x1={56} y1={-68} x2={90} y2={-38} stroke={shadeHex(hair, 1.55)} strokeWidth={2.6} />
          </g>
        )}
        {hairStyle === "bob_wavy" && (
          <path
            d="M -112 4 C -120 -66 -70 -108 0 -108 C 70 -108 120 -66 112 4 Q 96 -42 58 -54 Q 22 -42 0 -58 Q -24 -42 -60 -54 Q -96 -42 -112 4 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={4}
          />
        )}
        {hairStyle === "parted_youth" && (
          <path
            d="M -112 -2 C -118 -68 -70 -110 0 -108 C 70 -108 118 -68 112 -2 Q 84 -48 52 -50 L 18 -36 L 6 -58 Q -60 -46 -112 -2 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={4}
          />
        )}
        {hairStyle === "hoodie_up" && (
          <path
            d="M -110 42 C -122 -46 -78 -110 0 -112 C 78 -110 122 -46 110 42 C 86 -32 46 -68 0 -68 C -46 -68 -86 -32 -110 42 Z"
            fill={shadeHex(outer, 0.65)}
            stroke={INK}
            strokeWidth={4}
          />
        )}
        {(hairStyle === "bun_pin" || hairStyle === "slick_short" || hairStyle === "buzz_grey") && (
          <path
            d="M -111 -6 C -114 -66 -68 -104 0 -104 C 68 -104 114 -66 111 -6 Q 68 -52 0 -56 Q -68 -52 -111 -6 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={4}
          />
        )}
        {hairStyle === "long_ghost" && (
          <path
            d="M -112 8 C -118 -66 -66 -106 0 -106 C 66 -106 118 -66 112 8 Q 72 -48 30 -20 Q 6 -56 -14 -18 Q -56 -54 -80 -20 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={4}
          />
        )}
        {hairStyle === "conical_hat" && (
          <path d="M -162 -26 L 0 -142 L 162 -26 Q 0 -10 -162 -26 Z" fill="#8a7148" stroke={INK} strokeWidth={4.2} />
        )}
        {hairStyle === "curly_puff" && (
          <path
            d="M -112 -10 C -136 -62 -92 -126 0 -128 C 92 -126 136 -62 112 -10 Q 64 -52 0 -56 Q -64 -52 -112 -10 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={4}
          />
        )}
      </g>

      {/* Front Arm Bone (+1) + Hand-Anchored Practical Props with REAL Lighting Physics */}
      <g transform={`translate(60, 120) rotate(${rightArmRot})`}>
        <path
          d="M 2 -6 C 36 6 42 52 32 84 Q 18 92 4 78 C 10 48 6 26 -2 12 Z"
          fill={shadeHex(outer, 0.86)}
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <circle cx={19} cy={90} r={14} fill={skin} stroke={INK} strokeWidth={3.2} />

        {action === "knock" && (
          <g opacity={(0.4 + tap * 0.6).toFixed(2)}>
            <path d="M 34 78 Q 44 90 34 102" fill="none" stroke="#ffe096" strokeWidth={3.0} strokeLinecap="round" />
            <path d="M 42 72 Q 55 90 42 108" fill="none" stroke="#ffe096" strokeWidth={2.6} strokeLinecap="round" />
          </g>
        )}

        {/* Flashlight anchored in fist -> casts volumetric cone + bright illuminated hotspot! */}
        {activeProp === "flashlight" && (
          <g transform="translate(22, 92) rotate(82)">
            <g opacity={flashFlicker} style={{ mixBlendMode: "screen" }}>
              {/* Wide soft scatter beam */}
              <polygon points="22,-10 690,-188 690,188 22,10" fill={`url(#${uid}-flWide)`} />
              {/* Bright core volumetric beam */}
              <polygon points="22,-7 610,-118 610,118 22,7" fill={`url(#${uid}-flCore)`} />
              {/* Illuminated area hotspot where beam hits scene */}
              <ellipse cx={455} cy={0} rx={185} ry={112} fill={`url(#${uid}-flSpot)`} />
              {/* Bright lens flare glow */}
              <circle cx={24} cy={0} r={14} fill="rgba(255, 252, 224, 0.72)" />
            </g>
            {/* Flashlight body gripped cleanly in hand */}
            <rect x={-26} y={-9} width={42} height={18} rx={5} fill="#252c36" stroke={INK} strokeWidth={3.0} />
            <polygon points="14,-11 26,-14 26,14 14,11" fill="#3a4452" stroke={INK} strokeWidth={2.8} />
            <rect x={23} y={-10} width={4} height={20} rx={2} fill="#fffbe0" />
          </g>
        )}

        {/* Camcorder / Livestream Camera Rig anchored in fist -> REC LED + video spotlight */}
        {activeProp === "camera_rig" && (
          <g transform="translate(22, 92) rotate(82)">
            <g opacity={flashFlicker} style={{ mixBlendMode: "screen" }}>
              <polygon points="26,-9 540,-138 540,138 26,9" fill={`url(#${uid}-flCore)`} />
              <ellipse cx={395} cy={0} rx={155} ry={96} fill={`url(#${uid}-flSpot)`} />
            </g>
            <rect x={-22} y={-16} width={42} height={28} rx={6} fill="#1d222b" stroke={INK} strokeWidth={3.0} />
            <polygon points="18,-10 30,-14 30,8 18,4" fill="#2c3442" stroke={INK} strokeWidth={2.6} />
            <circle cx={-6} cy={-8} r={4} fill={Math.sin(t * 6.5) > 0 ? "#ff2e3b" : "#5e151a"} />
            <rect x={-16} y={-24} width={22} height={7} rx={3} fill="#e8f3ff" stroke={INK} strokeWidth={2.0} />
          </g>
        )}

        {/* Smartphone anchored in fist -> glowing screen light cone */}
        {activeProp === "smartphone" && (
          <g transform="translate(22, 90) rotate(84)">
            <polygon
              points="10,-12 220,-78 220,78 10,12"
              fill={`url(#${uid}-phoneCone)`}
              style={{ mixBlendMode: "screen" }}
            />
            <rect x={-12} y={-20} width={22} height={38} rx={4} fill="#161b24" stroke={INK} strokeWidth={2.8} />
            <rect x={-9} y={-15} width={16} height={28} rx={2} fill="#88d4ff" />
          </g>
        )}

        {/* Walkie-Talkie Radio anchored in fist + live TX radio wave arcs */}
        {activeProp === "radio" && (
          <g transform="translate(20, 88) rotate(82)">
            <line x1={12} y1={-28} x2={12} y2={-72} stroke="#1c2028" strokeWidth={5.0} strokeLinecap="round" />
            <rect x={-14} y={-30} width={34} height={58} rx={7} fill="#222730" stroke={INK} strokeWidth={3.0} />
            <rect x={-7} y={-20} width={20} height={15} fill="#363e4a" />
            <circle cx={-6} cy={-24} r={3.5} fill={Math.sin(t * 7.5) > -0.2 ? "#ff4040" : "#551818"} />
            {(action === "talk_radio" || mOpen > 0.14) && (
              <g fill="none" stroke="#8ff0a8" strokeWidth={2.6} opacity={(0.45 + 0.5 * Math.abs(Math.sin(t * 9))).toFixed(2)}>
                <path d="M 22 -58 Q 34 -46 22 -34" />
                <path d="M 30 -66 Q 48 -46 30 -26" />
              </g>
            )}
          </g>
        )}

        {/* Steel Crowbar (Zombie Survival weapon/tool) */}
        {activeProp === "crowbar" && (
          <g transform="translate(22, 90) rotate(52)">
            <path
              d="M -28 0 L 66 0 C 80 0 84 -16 72 -22"
              fill="none"
              stroke="#9a2b2b"
              strokeWidth={10}
              strokeLinecap="round"
            />
            <path
              d="M -28 0 L 66 0 C 80 0 84 -16 72 -22"
              fill="none"
              stroke={INK}
              strokeWidth={3.0}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Yellow Folklore Talisman (bùa chú) */}
        {activeProp === "talisman" && (
          <g transform={`translate(22, 90) rotate(${82 + Math.sin(t * 5.2) * 8})`}>
            <circle cx={14} cy={0} r={38} fill="rgba(255, 212, 90, 0.24)" style={{ mixBlendMode: "screen" }} />
            <rect x={-12} y={-34} width={26} height={64} rx={3} fill="#e8be4a" stroke={INK} strokeWidth={2.8} />
            <path d="M -4 -22 L 6 -22 M 1 -26 L 1 20 M -6 -8 L 8 -4 M -5 8 L 7 12" stroke="#b82222" strokeWidth={2.8} strokeLinecap="round" />
          </g>
        )}

        {/* Lit Incense Sticks with Rising Smoke */}
        {activeProp === "incense" && (
          <g transform="translate(20, 88) rotate(68)">
            {[-4, 0, 4].map((ix) => (
              <g key={ix}>
                <line x1={ix} y1={14} x2={ix} y2={-48} stroke="#6e4b30" strokeWidth={2.6} />
                <circle cx={ix} cy={-49} r={2.6} fill="#ff682e" />
              </g>
            ))}
            <path
              d={`M 0 -52 C ${-14 + sway} -78 ${14 - sway} -104 ${-6 + sway} -132`}
              fill="none"
              stroke="rgba(210, 224, 236, 0.48)"
              strokeWidth={4.0}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Umbrella / Cane / Shovel anchored to hand */}
        {activeProp === "umbrella" && (
          <g transform="translate(20, 92) rotate(12)">
            <polygon points="-8,-44 8,-44 5,86 -5,86" fill="#263242" stroke={INK} strokeWidth={3.2} />
            <path d="M -16 -46 A 10 10 0 0 1 4 -46" fill="none" stroke="#5c3d28" strokeWidth={5} />
          </g>
        )}
        {activeProp === "cane" && (
          <g transform={`translate(20, 92) rotate(${-rightArmRot * 0.7})`}>
            <line x1={0} y1={-4} x2={0} y2={106} stroke="#5a3b24" strokeWidth={7.5} strokeLinecap="round" />
            <path d="M -14 -4 A 10 10 0 0 1 4 -4" fill="none" stroke="#5a3b24" strokeWidth={7.5} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "shovel" && (
          <g transform="translate(22, 90) rotate(36)">
            <line x1={-34} y1={0} x2={68} y2={0} stroke="#6b4b32" strokeWidth={7} strokeLinecap="round" />
            <path d="M 62 -16 L 94 -12 L 98 0 L 94 12 L 62 16 Z" fill="#5e6874" stroke={INK} strokeWidth={3.0} />
          </g>
        )}
      </g>

      {/* Wet Soaked Sheens & Animated Water Droplets */}
      {wet && (
        <g>
          <path d="M -92 -42 A 102 102 0 0 1 -20 -100" fill="none" stroke="rgba(182, 224, 255, 0.42)" strokeWidth={3.2} strokeLinecap="round" />
          {[
            [-82, 216, 0.0],
            [-48, 240, 0.34],
            [-16, 244, 0.68],
            [18, 242, 0.22],
            [52, 238, 0.56],
            [82, 214, 0.84],
          ].map(([dx, baseY, offset], idx) => {
            const cyc = (t * 0.95 + offset) % 1.0;
            const dy = baseY + cyc * (304 - baseY);
            const a = Math.sin(cyc * Math.PI) * 0.85;
            return (
              <path
                key={idx}
                d={`M ${dx} ${dy - 7} Q ${dx + 4.5} ${dy + 2} ${dx} ${dy + 7} Q ${dx - 4.5} ${dy + 2} ${dx} ${dy - 7} Z`}
                fill={`rgba(170, 222, 255, ${a.toFixed(2)})`}
                stroke={`rgba(18, 26, 38, ${(a * 0.7).toFixed(2)})`}
                strokeWidth={1.6}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};
