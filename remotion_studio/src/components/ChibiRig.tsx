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
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Remotion spring entrance & natural speech micro-reaction
  const armSpring = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });

  const skin = charDef.skin || "#c59d84";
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

  const torsoBot = outfitStyle === "shroud_robe" ? 268 : outfitStyle === "coat_scarf" ? 246 : 226;
  const breathY = Math.sin(t * 2.2 + phase) * 3.0;
  const speakBob = mouthOpen > 0.12 ? -mouthOpen * 3.5 : 0;

  let walkBob = 0;
  let tiltDeg = 0;
  let shakeX = 0;
  if (action === "walk") {
    walkBob = Math.abs(Math.sin(t * 6.4)) * -8.5;
    tiltDeg = Math.sin(t * 3.2) * 1.8;
  } else if (action === "tremble") {
    shakeX = Math.sin(t * 42.0) * 3.2;
  } else if (action === "lean_in") {
    tiltDeg = 3.2 * (facing === -1 ? -1 : 1);
  } else if (action === "look_around") {
    tiltDeg = Math.sin(t * 1.4) * 2.2;
  }

  const legStepL = action === "walk" ? Math.max(0, Math.sin(t * 6.4)) * -8.0 : 0.0;
  const legStepR = action === "walk" ? Math.max(0, -Math.sin(t * 6.4)) * -8.0 : 0.0;

  const isBlinking = (t + phase * 0.25) % 3.5 > 3.34;
  const closed =
    expression === "sigh_closed" ||
    (isBlinking && expression !== "ghost_stare" && expression !== "terrified" && expression !== "shocked");

  const lookShift = facing === -1 ? -3.0 : 3.0;
  const jitter = expression === "terrified" ? Math.sin(t * 36) * 1.6 : 0;
  const totalScale = (charDef.scale || 1.0) * scale;
  const dir = facing === -1 ? -1 : 1;

  // Arm rotation kinematics (bone pivot at shoulder x=60, y=120)
  const tap = action === "knock" ? Math.pow(Math.max(0, Math.sin(t * 9.5)), 3) : 0;
  const rightArmRot =
    action === "knock"
      ? (-62 - tap * 14) * armSpring
      : action === "reach" || action === "point"
        ? -58 * armSpring + Math.sin(t * 4.5) * 2.5
        : Math.sin(t * 2.2 + phase) * 2.5;
  const leftArmRot =
    action === "walk" ? Math.sin(t * 6.4) * 10 : -Math.sin(t * 2.2 + phase) * 2.0;

  const sway = Math.sin(t * 2.1) * 3.5;

  // Brow angles
  let bLY = -24, bRY = -24, bLA = 0, bRA = 0;
  if (expression === "worried" || expression === "sigh_closed") {
    bLY = -28; bRY = -28; bLA = -16; bRA = 16;
  } else if (expression === "skeptical") {
    bLY = -32; bRY = -20; bLA = -8; bRA = -10;
  } else if (expression === "stern" || expression === "eerie_smile") {
    bLY = -20; bRY = -20; bLA = 17; bRA = -17;
  } else if (expression === "shocked" || expression === "terrified") {
    bLY = -35; bRY = -35; bLA = -13; bRA = 13;
  } else if (expression === "tired") {
    bLY = -21; bRY = -21; bLA = -5; bRA = 5;
  } else if (expression === "relieved") {
    bLY = -29; bRY = -29; bLA = -7; bRA = 7;
  }

  const hOpen =
    expression === "tired"
      ? 0.56
      : expression === "skeptical" || expression === "eerie_smile"
        ? 0.74
        : expression === "shocked" || expression === "terrified"
          ? 1.14
          : 1.0;

  const mOpen = Math.max(0, Math.min(1, mouthOpen));

  return (
    <g
      transform={`translate(${x + shakeX}, ${y + breathY + walkBob + speakBob}) rotate(${tiltDeg}) scale(${totalScale * dir}, ${totalScale})`}
      style={{
        filter: [
          `drop-shadow(${-4.5 * dir}px -2.5px 0px ${rimColor})`,
          dimmed ? "brightness(0.72)" : "",
        ]
          .filter(Boolean)
          .join(" "),
      }}
    >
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

      {/* Ground Shadow + Articulated Legs & Boots */}
      <ellipse cx={0} cy={302} rx={58} ry={12} fill="rgba(6, 10, 16, 0.36)" />
      {[
        { lx: -24, stepY: legStepL, sh: 1.0 },
        { lx: 24, stepY: legStepR, sh: 0.85 },
      ].map(({ lx, stepY, sh }, idx) => (
        <g key={idx}>
          <rect
            x={lx - 13}
            y={214}
            width={26}
            height={76 + stepY}
            rx={8}
            fill={shadeHex(pants, sh)}
            stroke={INK}
            strokeWidth={3.6}
          />
          <ellipse
            cx={lx + 2}
            cy={290 + stepY}
            rx={20}
            ry={12}
            fill={shadeHex(shoe, sh)}
            stroke={INK}
            strokeWidth={3.6}
          />
        </g>
      ))}

      {/* Back Arm Bone (-1) */}
      <g transform={`translate(-60, 120) rotate(${leftArmRot})`}>
        <path
          d="M -2 -6 C -36 6 -42 52 -32 84 Q -18 92 -4 78 C -10 48 -6 26 2 12 Z"
          fill={shadeHex(outer, 0.96)}
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <circle cx={-19} cy={90} r={14} fill={skin} stroke={INK} strokeWidth={3.2} />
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
          <rect x={6} y={118} width={26} height={78} rx={7} fill={shadeHex(accent, 0.92)} stroke={INK} strokeWidth={2.8} />
        </g>
      )}
      {outfitStyle === "open_jacket" && (
        <polygon points={`-26,98 -28,${torsoBot} 28,${torsoBot} 26,98`} fill={inner} stroke={INK} strokeWidth={2.8} />
      )}
      {outfitStyle === "dark_shirt_buttons" && (
        <g>
          <polyline points="-18,98 0,124 18,98" fill="none" stroke={INK} strokeWidth={2.8} />
          <line x1={0} y1={124} x2={0} y2={torsoBot} stroke={shadeHex(outer, 0.55)} strokeWidth={2.6} />
        </g>
      )}
      {outfitStyle === "raincoat" && (
        <polygon points="-42,86 -32,128 32,128 42,86" fill={shadeHex(outer, 0.8)} stroke={INK} strokeWidth={3.2} />
      )}

      {/* Front Arm Bone (+1, spring articulated for knock/reach/point) */}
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
      </g>

      {/* Neck & Head Bone */}
      <rect x={-16} y={76} width={32} height={32} rx={11} fill={shadeHex(skin, 0.86)} stroke={INK} strokeWidth={3.2} />
      <g>
        {[-114, 114].map((ex) => (
          <ellipse key={ex} cx={ex} cy={12} rx={13} ry={19} fill={shadeHex(skin, 0.92)} stroke={INK} strokeWidth={3.6} />
        ))}
        <path
          d="M 0 -96 C 76 -96 114 -52 112 8 C 111 56 82 92 0 96 C -82 92 -111 56 -112 8 C -114 -52 -76 -96 0 -96 Z"
          fill={skin}
          stroke={INK}
          strokeWidth={4.2}
        />
        {/* Face details */}
        {expression !== "ghost_stare" && (
          <>
            <ellipse cx={-64} cy={34} rx={15} ry={8} fill="rgba(218, 112, 102, 0.22)" />
            <ellipse cx={64} cy={34} rx={15} ry={8} fill="rgba(218, 112, 102, 0.22)" />
          </>
        )}
        {feats.has("eyebags") &&
          [-42, 42].map((sx) => (
            <path key={sx} d={`M ${sx - 16} 28 Q ${sx} 36 ${sx + 16} 28`} fill="none" stroke={shadeHex(skin, 0.62)} strokeWidth={2.4} />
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
              <path d="M -18 1 Q 0 -3 18 0" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            </g>
            <g transform={`translate(42, ${bRY}) rotate(${bRA})`}>
              <path d="M -18 1 Q 0 -3 18 0" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            </g>
          </>
        )}

        {/* Glossy Chibi Eyes */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 42}, 4)`}>
            {closed ? (
              <path d="M -14 0 Q 0 11 14 0" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            ) : expression === "relieved" ? (
              <path d="M -14 2 Q 0 -10 14 2" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
            ) : expression === "ghost_stare" ? (
              <>
                <ellipse cx={0} cy={0} rx={17} ry={19} fill="#14161e" stroke={INK} strokeWidth={3.6} />
                <circle cx={0} cy={0} r={5.5} fill="#d8eeff" />
              </>
            ) : (
              <>
                <ellipse cx={0} cy={0} rx={18.5} ry={20.5 * hOpen} fill="#f2f5f8" stroke={INK} strokeWidth={3.5} />
                <circle
                  cx={lookShift + jitter}
                  cy={jitter}
                  r={expression === "shocked" || expression === "terrified" ? 8.2 : 12.8}
                  fill={eyeColor}
                />
                <circle
                  cx={lookShift + jitter}
                  cy={jitter}
                  r={(expression === "shocked" || expression === "terrified" ? 8.2 : 12.8) * 0.55}
                  fill={INK}
                />
                <circle
                  cx={lookShift - 4.5}
                  cy={-5.0}
                  r={expression === "shocked" || expression === "terrified" ? 2.4 : 4.2}
                  fill="#ffffff"
                />
                <circle cx={lookShift + 4.0} cy={5.0} r={1.9} fill="#ffffff" />
              </>
            )}
          </g>
        ))}

        {feats.has("glasses") && (
          <g fill="none" stroke="#1a1d24" strokeWidth={3.2}>
            <rect x={-64} y={-18} width={44} height={42} rx={10} />
            <rect x={20} y={-18} width={44} height={42} rx={10} />
            <line x1={-20} y1={2} x2={20} y2={2} />
          </g>
        )}

        {/* Nose + Mouth (RMS Lip-Sync) */}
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
            <ellipse cx={0} cy={2} rx={6} ry={8} fill="#2b0f13" stroke={INK} strokeWidth={3.0} />
          ) : expression === "eerie_smile" ? (
            <path d="M -24 -1 Q 0 19 24 -1 Q 0 10 -24 -1 Z" fill="#f2efe9" stroke={INK} strokeWidth={3.2} />
          ) : expression === "terrified" ? (
            <ellipse cx={0} cy={4} rx={16} ry={12} fill="#2b0f13" stroke={INK} strokeWidth={3.4} />
          ) : expression === "relieved" ? (
            <path d="M -14 0 Q 0 10 14 0" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          ) : expression === "worried" || expression === "stern" ? (
            <path d="M -13 5 Q 0 -3 13 5" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          ) : (
            <path d="M -11 2 Q 0 5 11 2" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          )}
        </g>

        {/* Cold Sweat Drop */}
        {(expression === "worried" || expression === "shocked" || expression === "terrified") && (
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

      {/* Props */}
      {charDef.prop === "radio" && (
        <g transform="translate(90, 184) rotate(-8)">
          <line x1={10} y1={-36} x2={10} y2={-84} stroke="#1c2028" strokeWidth={5.5} strokeLinecap="round" />
          <rect x={-17} y={-38} width={36} height={68} rx={7} fill="#222730" stroke={INK} strokeWidth={3.2} />
          <rect x={-9} y={-26} width={22} height={16} fill="#363e4a" />
          <circle cx={-8} cy={-32} r={3.2} fill={Math.sin(t * 7.5) > -0.2 ? "#ff4040" : "#551818"} />
        </g>
      )}
      {charDef.prop === "lantern" && (
        <g transform={`translate(-82, 206) rotate(${Math.sin(t * 2.4) * 4.5})`}>
          <circle cx={0} cy={40} r={92} fill="rgba(255, 200, 95, 0.25)" />
          <rect x={-14} y={18} width={28} height={38} rx={7} fill="#ffcb6b" stroke={INK} strokeWidth={3.0} />
          <rect x={-18} y={12} width={36} height={7} rx={3} fill="#3a3128" stroke={INK} strokeWidth={2.6} />
          <rect x={-18} y={53} width={36} height={7} rx={3} fill="#3a3128" stroke={INK} strokeWidth={2.6} />
        </g>
      )}
      {charDef.prop === "umbrella" && (
        <g transform="translate(88, 204) rotate(8)">
          <polygon points="-8,-50 8,-50 5,92 -5,92" fill="#263242" stroke={INK} strokeWidth={3.2} />
          <path d="M -17 -52 A 10 10 0 0 1 3 -52" fill="none" stroke="#5c3d28" strokeWidth={5} />
        </g>
      )}
      {charDef.prop === "flashlight" && (
        <g transform="translate(86, 208) rotate(-15)">
          <polygon points="12,-8 220,-62 220,62 12,8" fill="rgba(255, 244, 195, 0.26)" />
          <rect x={-28} y={-8} width={40} height={15} rx={5} fill="#262d36" stroke={INK} strokeWidth={2.8} />
        </g>
      )}
      {charDef.prop === "notebook" && (
        <rect
          x={-18}
          y={-22}
          width={36}
          height={44}
          rx={4}
          transform="translate(-82, 204) rotate(-7)"
          fill="#4d3528"
          stroke={INK}
          strokeWidth={3.0}
        />
      )}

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
