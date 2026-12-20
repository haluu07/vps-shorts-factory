import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneSpec } from "../types";

const INK = "#241914";

export interface UrbanLayout {
  env: string;
  footY: number;
  bgColor: string;
  topBg: string;
  botBg: string;
  isTitleCard?: boolean;
}

export function getUrbanLayout(scene: SceneSpec, W: number, H: number): UrbanLayout {
  const env = scene.environment || "vn_sidewalk_trada";
  if (env === "vn_courthouse_exterior") {
    return { env, footY: H * 0.855, bgColor: "#8ecae6", topBg: "#4aa8f0", botBg: "#d6cfc2" };
  }
  if (env === "vn_courtroom") {
    return { env, footY: H * 0.855, bgColor: "#3b2316", topBg: "#2c1910", botBg: "#b8946c" };
  }
  if (env === "vn_shark_hq_exterior") {
    return { env, footY: H * 0.855, bgColor: "#8ecae6", topBg: "#58b9ff", botBg: "#cfc8bc" };
  }
  if (env === "vn_shark_hq_lobby") {
    return { env, footY: H * 0.855, bgColor: "#14213d", topBg: "#101a32", botBg: "#e9e2d2" };
  }
  if (env === "vn_shark_stage") {
    return { env, footY: H * 0.838, bgColor: "#0c1428", topBg: "#0a1122", botBg: "#0b1224" };
  }
  if (env === "vn_apax_center_closed") {
    return { env, footY: H * 0.845, bgColor: "#e6b89c", topBg: "#4a6fa5", botBg: "#8d8a86" };
  }
  if (env === "vn_title_card_urban") {
    return { env, footY: H * 0.85, bgColor: "#f7c948", topBg: "#f7c948", botBg: "#1e1613", isTitleCard: true };
  }
  if (env === "vn_ngatu_chieu") {
    return { env, footY: H * 0.85, bgColor: "#78c8ff", topBg: "#64b5f6", botBg: "#5d6570" };
  }
  if (env === "vn_cong_dai_hoc") {
    return { env, footY: H * 0.84, bgColor: "#fce3a4", topBg: "#74c7ff", botBg: "#dfd0b4" };
  }
  if (env === "vn_cafe_hoithao") {
    return { env, footY: H * 0.84, bgColor: "#f5e6cc", topBg: "#d8b48c", botBg: "#9e734e" };
  }
  if (env === "vn_street_ride") {
    return { env, footY: H * 0.84, bgColor: "#7cc8ff", topBg: "#6ec6ff", botBg: "#6e7680" };
  }
  if (env === "vn_sep_k_office") {
    return { env, footY: H * 0.84, bgColor: "#141828", topBg: "#0d1120", botBg: "#121626" };
  }
  if (env === "vn_phong_tro_scam") {
    return { env, footY: H * 0.815, bgColor: "#b8e2d8", topBg: "#b8e2d8", botBg: "#efe7d3" };
  }
  if (env === "vn_xuong_lua_ga") {
    return { env, footY: H * 0.835, bgColor: "#b87d4b", topBg: "#a36b3d", botBg: "#c49a6c" };
  }
  if (env === "vn_alley_camdo_night") {
    return { env, footY: H * 0.835, bgColor: "#2b1e4a", topBg: "#2b1e4a", botBg: "#3b334f" };
  }
  return { env, footY: H * 0.855, bgColor: "#fce7b2", topBg: "#6ec6ff", botBg: "#e7d6b8" };
}

/**
 * Two-layer Hero Vietnamese Motorbike (Wave/Vision style) so riders sit PHYSICALLY INSIDE the scooter!
 * Back layer: shadow, wheels, rear rack, long 2-person saddle, chassis spine, far handlebar.
 * Front layer (rendered in UrbanForegroundLayer IN FRONT of riders' legs!): green front leg-shield (yếm xe),
 * footboard floor, front fender, headlight cowl, near handlebar grip & mirror.
 */
const HeroMotorbikeBack: React.FC<{ x: number; y: number; color: string; wheelSpin?: number }> = ({
  x,
  y,
  color,
  wheelSpin = 0,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Ground shadow */}
    <ellipse cx={10} cy={136} rx={245} ry={24} fill="rgba(26, 20, 16, 0.3)" />
    {/* Exhaust muffler pipe */}
    <path d="M -215 88 L -75 74 L -70 94 L -210 110 Z" fill="#495057" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={-214} cy={99} rx={8} ry={11} fill="#212529" stroke={INK} strokeWidth={4} />
    {/* Rear Wheel (x = -168, y = 78) */}
    <g transform={`translate(-168, 78) rotate(${wheelSpin})`}>
      <circle cx={0} cy={0} r={58} fill="#252930" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={0} r={34} fill="#ced4da" stroke={INK} strokeWidth={4.5} />
      {[0, 60, 120].map((a) => (
        <line key={a} x1={-32} y1={0} x2={32} y2={0} stroke="#6c757d" strokeWidth={4} transform={`rotate(${a})`} />
      ))}
      <circle cx={0} cy={0} r={11} fill="#252930" />
    </g>
    {/* Front Wheel (x = 186, y = 78) */}
    <g transform={`translate(186, 78) rotate(${wheelSpin})`}>
      <circle cx={0} cy={0} r={58} fill="#252930" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={0} r={34} fill="#ced4da" stroke={INK} strokeWidth={4.5} />
      {[0, 60, 120].map((a) => (
        <line key={a} x1={-32} y1={0} x2={32} y2={0} stroke="#6c757d" strokeWidth={4} transform={`rotate(${a})`} />
      ))}
      <circle cx={0} cy={0} r={11} fill="#252930" />
    </g>
    {/* Rear Metal Grab Rail & Tail Light */}
    <path d="M -236 -18 L -184 -24 L -176 -6 L -226 4 Z" fill="#adb5bd" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-230} y={-2} width={22} height={24} rx={5} fill="#e63946" stroke={INK} strokeWidth={4} />
    {/* Main Rear Body & Long 2-Seater Saddle (covers x = -215 to +45!) */}
    <path
      d="M -218 4 C -210 -22 -120 -26 48 -18 L 116 -12 L 106 78 L -186 78 Z"
      fill={color}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* Long Black Leather 2-Person Seat Cushion (Nam sits around x = -115, Hùng sits around x = +15) */}
    <path
      d="M -212 -14 C -165 -38 -65 -36 52 -16 C 58 -4 50 12 36 14 L -196 14 C -212 12 -218 -2 -212 -14 Z"
      fill="#2b2e38"
      stroke={INK}
      strokeWidth={5.5}
    />
    {/* Rear Footpeg for passenger */}
    <rect x={-105} y={76} width={38} height={14} rx={6} fill="#343a40" stroke={INK} strokeWidth={4} />
    {/* Far Handlebar Stem */}
    <line x1={142} y1={-95} x2={122} y2={-152} stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={116} cy={-158} rx={22} ry={14} fill="#adb5bd" stroke={INK} strokeWidth={4.5} />
  </g>
);

const HeroMotorbikeFront: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Footboard Side Lip (wraps in front of Hùng's shoes!) */}
    <path
      d="M 12 72 L 136 68 L 146 92 L 6 96 Z"
      fill="#2b2e38"
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    {/* Iconic Curved Front Leg-Shield (Yếm Xe — wraps cleanly IN FRONT of Hùng's shins & knees!) */}
    <path
      d="M 108 82 C 122 18 134 -42 152 -104 L 194 -96 C 212 -32 214 30 194 74 L 144 82 Z"
      fill={color}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* Crisp White Sport Stripe on Leg-Shield */}
    <path d="M 148 -74 L 174 -68 L 166 56 L 138 56 Z" fill="#ffffff" opacity={0.9} />
    {/* Front Fender over Front Wheel */}
    <path d="M 134 46 C 156 12 222 12 246 50 L 228 60 C 208 32 164 32 146 58 Z" fill={color} stroke={INK} strokeWidth={5} />
    {/* Headlight Cowl + Glowing Yellow Headlight */}
    <path
      d="M 122 -128 C 140 -144 196 -140 212 -112 C 216 -92 198 -80 150 -86 L 122 -96 Z"
      fill={color}
      stroke={INK}
      strokeWidth={5.5}
      strokeLinejoin="round"
    />
    <ellipse cx={202} cy={-110} rx={16} ry={20} fill="#fff7cc" stroke={INK} strokeWidth={4.5} />
    {/* Near Handlebar Grip (right where Hùng's hands reach!) */}
    <rect x={100} y={-116} width={38} height={18} rx={8} fill="#232730" stroke={INK} strokeWidth={4.5} />
  </g>
);

const ChibiScooter: React.FC<{ x: number; y: number; color: string; flip?: boolean }> = ({ x, y, color, flip }) => (
  <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`}>
    {/* Ground shadow */}
    <ellipse cx={0} cy={62} rx={94} ry={14} fill="rgba(36, 25, 20, 0.24)" />
    {/* Back & Front wheels */}
    {[-62, 66].map((wx) => (
      <g key={wx} transform={`translate(${wx}, 34)`}>
        <circle cx={0} cy={0} r={28} fill="#2d3138" stroke={INK} strokeWidth={4.5} />
        <circle cx={0} cy={0} r={14} fill="#ced4da" stroke={INK} strokeWidth={3.5} />
        <circle cx={0} cy={0} r={5} fill={INK} />
      </g>
    ))}
    {/* Scooter body */}
    <path
      d="M -78 24 C -84 -16 -36 -28 -6 -16 L 26 -14 L 44 -58 L 62 -56 L 78 16 C 64 28 36 28 24 22 L -46 28 Z"
      fill={color}
      stroke={INK}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    {/* Seat */}
    <path d="M -72 -18 Q -32 -32 4 -16 L -4 -4 L -68 -4 Z" fill="#2b2d38" stroke={INK} strokeWidth={4} />
    {/* Headlight + Handlebar */}
    <ellipse cx={58} cy={-56} rx={15} ry={12} fill="#fff7cc" stroke={INK} strokeWidth={4} />
    <line x1={40} y1={-60} x2={26} y2={-86} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    <ellipse cx={22} cy={-88} rx={12} ry={8} fill="#98a2b3" stroke={INK} strokeWidth={3.5} />
    {/* Footboard */}
    <rect x={-16} y={14} width={44} height={10} rx={4} fill="#2b2d38" stroke={INK} strokeWidth={3} />
  </g>
);

const PlasticStool: React.FC<{ x: number; y: number; color: string; w?: number; h?: number }> = ({
  x,
  y,
  color,
  w = 78,
  h = 68,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={h + 4} rx={w * 0.56} ry={10} fill="rgba(34,24,18,0.22)" />
    <path
      d={`M ${-w * 0.44} 10 L ${-w * 0.52} ${h} L ${-w * 0.34} ${h} L ${-w * 0.28} 22 L ${w * 0.28} 22 L ${w * 0.34} ${h} L ${w * 0.52} ${h} L ${w * 0.44} 10 Z`}
      fill={color}
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <rect x={-w * 0.5} y={-4} width={w} height={18} rx={7} fill={color} stroke={INK} strokeWidth={4} />
    <line x1={-w * 0.32} y1={3} x2={w * 0.32} y2={3} stroke="rgba(255,255,255,0.45)" strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

export const UrbanBackdropLayer: React.FC<{
  scene: SceneSpec;
  W: number;
  H: number;
  camX: number;
  stageSlide?: string;
}> = ({
  scene,
  W,
  H,
  camX,
  stageSlide,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = scene.environment || "vn_sidewalk_trada";

  if (env === "vn_courthouse_exterior") {
    const cloudDrift = ((t * 14) % 1400) - 200;
    return (
      <g>
        <defs>
          <linearGradient id="courtSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3ca4f2" />
            <stop offset="56%" stopColor="#a8e0ff" />
            <stop offset="100%" stopColor="#fff2cf" />
          </linearGradient>
        </defs>

        {/* Full-height bright morning sky */}
        <rect x={-400} y={-450} width={W + 800} height={1230} fill="url(#courtSky)" />
        <g transform={`translate(${cloudDrift}, 0)`} fill="#ffffff" opacity={0.86}>
          <g transform="translate(560, -130)">
            <ellipse cx={0} cy={0} rx={88} ry={28} />
            <ellipse cx={-34} cy={-16} rx={42} ry={24} />
            <ellipse cx={28} cy={-18} rx={48} ry={28} />
          </g>
          <g transform="translate(1160, -55)">
            <ellipse cx={0} cy={0} rx={96} ry={30} />
            <ellipse cx={-38} cy={-18} rx={46} ry={26} />
            <ellipse cx={34} cy={-20} rx={52} ry={28} />
          </g>
        </g>

        {/* Classical Cream Limestone Vietnamese Courthouse Facade */}
        <rect x={468} y={145} width={984} height={620} fill="#f2ead9" stroke={INK} strokeWidth={5} />
        {/* Classical triangular pediment roof */}
        <polygon points="444,152 960,26 1476,152" fill="#e6dcc6" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        <polygon points="498,144 960,48 1422,144" fill="#d9cbb0" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {/* Red-and-gold national star emblem centered cleanly in pediment */}
        <circle cx={960} cy={104} r={30} fill="#c1121f" stroke="#ffd166" strokeWidth={5} />
        <circle cx={960} cy={104} r={30} fill="none" stroke={INK} strokeWidth={2.5} />
        <polygon
          points="960,84 966,99 982,99 969,108 974,123 960,114 946,123 951,108 938,99 954,99"
          fill="#ffd166"
        />

        {/* 4 Fluted Neoclassical White Columns */}
        {[520, 628, 1292, 1400].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 158)`}>
            <rect x={-26} y={0} width={52} height={18} rx={4} fill="#fffdf7" stroke={INK} strokeWidth={3.5} />
            <rect x={-20} y={18} width={40} height={572} fill="#f8f4ea" stroke={INK} strokeWidth={4} />
            <line x1={-8} y1={24} x2={-8} y2={582} stroke="#dfd6c3" strokeWidth={3} />
            <line x1={8} y1={24} x2={8} y2={582} stroke="#dfd6c3" strokeWidth={3} />
            <rect x={-28} y={584} width={56} height={22} rx={4} fill="#e6dcc6" stroke={INK} strokeWidth={3.5} />
          </g>
        ))}

        {/* Bold Crimson-and-Gold Courthouse Banner */}
        <g transform="translate(505, 184)">
          <rect x={0} y={0} width={910} height={114} rx={12} fill="#9e1b24" stroke="#ffd166" strokeWidth={6} />
          <text x={455} y={60} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={49} letterSpacing={2.2}>
            TÒA ÁN NHÂN DÂN
          </text>
          <text x={455} y={96} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={21} letterSpacing={1.4}>
            PHIÊN XÉT XỬ SƠ THẨM • VỤ ÁN 8.459 TỶ
          </text>
        </g>

        {/* Grand Double Mahogany Entrance Doors */}
        <g transform="translate(770, 456)">
          <rect x={0} y={0} width={380} height={290} fill="#3d2214" stroke={INK} strokeWidth={5} />
          <rect x={16} y={18} width={166} height={262} fill="#6b3d24" stroke={INK} strokeWidth={3.5} />
          <rect x={198} y={18} width={166} height={262} fill="#6b3d24" stroke={INK} strokeWidth={3.5} />
          <rect x={34} y={40} width={130} height={106} rx={6} fill="#542e1a" stroke="#ffd166" strokeWidth={2.5} opacity={0.85} />
          <rect x={216} y={40} width={130} height={106} rx={6} fill="#542e1a" stroke="#ffd166" strokeWidth={2.5} opacity={0.85} />
          <rect x={164} y={142} width={10} height={46} rx={4} fill="#ffd166" stroke={INK} strokeWidth={2.2} />
          <rect x={206} y={142} width={10} height={46} rx={4} fill="#ffd166" stroke={INK} strokeWidth={2.2} />
        </g>

        {/* Concerned Victim Silhouettes with Raised Signs Clearly ABOVE Helmets! */}
        {[
          { x: 545, label: "#9.009", bg: "#fff8dc", rot: -5 },
          { x: 745, label: "10.123 BỊ HẠI", bg: "#e63946", rot: 4 },
          { x: 1175, label: "TRẢ GỐC!", bg: "#e63946", rot: -4 },
          { x: 1375, label: "XỬ NGHIÊM!", bg: "#fff8dc", rot: 5 },
        ].map((p, idx) => (
          <g key={idx} transform={`translate(${p.x}, 735)`}>
            <line x1={0} y1={-40} x2={0} y2={-282} stroke="#3d352e" strokeWidth={5} />
            <g transform={`translate(0, -300) rotate(${p.rot})`}>
              <rect x={-64} y={-25} width={128} height={48} rx={7} fill={p.bg} stroke={INK} strokeWidth={3.2} />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fill={p.bg === "#e63946" ? "#ffffff" : "#1e1613"}
                fontFamily='"Segoe UI", sans-serif'
                fontWeight={900}
                fontSize={p.label.length > 10 ? 14 : 16}
              >
                {p.label}
              </text>
            </g>
            <circle cx={0} cy={-38} r={22} fill="#334155" stroke={INK} strokeWidth={3} />
            <rect x={-26} y={-14} width={52} height={48} rx={12} fill="#475569" stroke={INK} strokeWidth={3} />
          </g>
        ))}

        {/* 3 Granite Entrance Steps & Paved Stone Courtyard extending seamlessly to y=1686 */}
        <rect x={680} y={740} width={560} height={18} rx={3} fill="#d8d1c5" stroke={INK} strokeWidth={3.5} />
        <rect x={640} y={758} width={640} height={18} rx={3} fill="#cfc7b9" stroke={INK} strokeWidth={3.5} />
        <rect x={-400} y={774} width={W + 800} height={930} fill="#d6cfc2" stroke={INK} strokeWidth={4.5} />
        {[840, 925, 1025, 1145, 1285].map((ty) => (
          <line key={ty} x1={-350} y1={ty} x2={W + 350} y2={ty} stroke="#b9b0a1" strokeWidth={3} />
        ))}
        {[520, 740, 960, 1180, 1400].map((tx) => (
          <line key={tx} x1={tx} y1={774} x2={tx + (tx - 960) * 0.25} y2={1640} stroke="#b9b0a1" strokeWidth={2.6} opacity={0.8} />
        ))}
        <g transform="translate(468, 764) scale(0.62)">
          <ChibiScooter x={0} y={0} color="#00b14f" />
        </g>
        <g transform="translate(1452, 764) scale(0.62)">
          <ChibiScooter x={0} y={0} color="#00c4b4" flip />
        </g>
      </g>
    );
  }

  if (env === "vn_courtroom") {
    const activeSlide = stageSlide || scene.stage_slide || "court_404_hook";
    const pulse = 0.82 + Math.sin(t * 6.5) * 0.18;
    const spinDeg = (t * 210) % 360;
    return (
      <g>
        <defs>
          <linearGradient id="courtWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c1910" />
            <stop offset="55%" stopColor="#4a2c1c" />
            <stop offset="100%" stopColor="#351f13" />
          </linearGradient>
          <linearGradient id="parquetFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c7a074" />
            <stop offset="55%" stopColor="#b3895d" />
            <stop offset="100%" stopColor="#8d6842" />
          </linearGradient>
        </defs>

        {/* Rich warm mahogany wood-paneled courtroom wall */}
        <rect x={-400} y={-450} width={W + 800} height={1220} fill="url(#courtWall)" />
        {[450, 560, 670, 780, 890, 1000, 1110, 1220, 1330, 1440].map((px) => (
          <line key={px} x1={px} y1={-400} x2={px} y2={760} stroke="#2a160c" strokeWidth={4} opacity={0.55} />
        ))}
        {/* Gold side trim columns */}
        {[472, 1448].map((px) => (
          <rect key={px} x={px} y={-400} width={8} height={1160} fill="#ffd166" opacity={0.42} />
        ))}
        {/* Recessed ceiling golden light cones */}
        {[620, 845, 1075, 1300].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 22)`}>
            <ellipse cx={0} cy={0} rx={36} ry={10} fill="#fff3c4" opacity={0.7} />
            <polygon points="-24,6 24,6 88,430 -88,430" fill="#ffe89c" opacity={0.07} />
          </g>
        ))}

        {/* Small red-and-gold official court crest centered above evidence screen */}
        <g transform="translate(960, 28)">
          <circle cx={0} cy={0} r={24} fill="#c1121f" stroke="#ffd166" strokeWidth={4.5} />
          <polygon points="0,-14 4,-4 15,-4 6,2 9,13 0,6 -9,13 -6,2 -15,-4 -4,-4" fill="#ffd166" />
        </g>

        {/* Warm polished parquet courtroom floor */}
        <rect x={-400} y={760} width={W + 800} height={940} fill="url(#parquetFloor)" stroke="#5c3a21" strokeWidth={5} />
        <rect x={-400} y={744} width={W + 800} height={18} fill="#d9a441" stroke={INK} strokeWidth={3} />
        {[830, 920, 1025, 1150, 1295].map((ty) => (
          <line key={ty} x1={-350} y1={ty} x2={W + 350} y2={ty} stroke="#9c754d" strokeWidth={2.8} />
        ))}
        {[520, 740, 960, 1180, 1400].map((tx) => (
          <line key={tx} x1={tx} y1={760} x2={tx + (tx - 960) * 0.25} y2={1620} stroke="#9c754d" strokeWidth={2.4} opacity={0.8} />
        ))}

        {/* Giant Gold-Framed Courtroom Evidence Screen cleanly ABOVE all heads (y=72..490)! */}
        <g transform="translate(510, 72)">
          <rect x={-10} y={-10} width={920} height={438} rx={24} fill="rgba(255, 209, 102, 0.14)" />
          <rect x={0} y={0} width={900} height={418} rx={18} fill="#0c1528" stroke="#ffd166" strokeWidth={9} />
          <rect x={14} y={14} width={872} height={390} rx={12} fill="#101d36" stroke="#334a78" strokeWidth={2.5} />

          {activeSlide === "court_404_hook" && (
            <g>
              <rect x={18} y={18} width={864} height={66} rx={8} fill="#c1121f" />
              <text x={450} y={61} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={32} letterSpacing={1.4}>
                PHÒNG XỬ ÁN • CHỨNG CỨ SỐ 01
              </text>
              <text x={450} y={186} textAnchor="middle" fill="#ff4d5a" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={68} opacity={pulse}>
                BẢNG CÂN ĐỐI: 404?!
              </text>
              <text x={450} y={248} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={31}>
                8.459 TỶ TIỀN THẬT ĐANG Ở ĐÂU?
              </text>
              <rect x={165} y={272} width={570} height={44} rx={12} fill="#24101d" stroke="#ff4d5a" strokeWidth={2.5} />
              <text x={450} y={302} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={23}>
                SERVER GỐC: KHÔNG TỒN TẠI!
              </text>
              <g transform={`translate(450, 360) rotate(${spinDeg})`}>
                <circle cx={0} cy={0} r={21} fill="none" stroke="#334a78" strokeWidth={6} />
                <path d="M 0 -21 A 21 21 0 0 1 21 0" fill="none" stroke="#ff4d5a" strokeWidth={6} strokeLinecap="round" />
              </g>
            </g>
          )}

          {activeSlide === "court_audit_32_962" && (
            <g>
              <rect x={18} y={18} width={864} height={64} rx={8} fill="#1d3557" />
              <text x={450} y={60} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={31} letterSpacing={1.2}>
                HỒ SƠ KIỂM TOÁN • VỐN ĐIỀU LỆ ẢO
              </text>
              <line x1={96} y1={322} x2={804} y2={322} stroke="#94a3b8" strokeWidth={4} />
              {/* Left Bar: VỐN THẬT 32 TỶ */}
              <rect x={136} y={276} width={164} height={46} rx={8} fill="#3a86ff" stroke="#1e1613" strokeWidth={3.5} />
              <text x={218} y={258} textAnchor="middle" fill="#e2e8f0" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={25}>
                VỐN THẬT: 32 TỶ
              </text>
              {/* Right Bar: GIẤY TỜ 962 TỶ */}
              <rect x={574} y={136} width={186} height={186} rx={10} fill="#ef476f" stroke="#1e1613" strokeWidth={3.5} />
              <text x={667} y={120} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={25}>
                GIẤY TỜ: 962 TỶ
              </text>
              {/* Rotated Red Stamp cleanly positioned in open dark navy space above left bar! */}
              <g transform="translate(362, 162) rotate(-5)">
                <rect x={-130} y={-25} width={260} height={50} rx={10} fill="#c1121f" stroke="#ffd166" strokeWidth={4} />
                <text x={0} y={8} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={21}>
                  KHỐNG 930 TỶ (x30)!
                </text>
              </g>
              <rect x={110} y={342} width={680} height={46} rx={23} fill="#e63946" opacity={pulse} />
              <text x={450} y={373} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={21}>
                VÒNG LẶP LẤY NGƯỜI SAU ĐẮP NGƯỜI TRƯỚC
              </text>
            </g>
          )}

          {activeSlide === "court_evidence_9009" && (
            <g>
              <rect x={18} y={18} width={864} height={64} rx={8} fill="#9e1b24" />
              <text x={450} y={60} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28} letterSpacing={1}>
                HỒ SƠ BỊ HẠI • HỢP ĐỒNG #9.009 (CÔ MAI)
              </text>
              {/* Left card: Tiền gửi thật */}
              <g transform="translate(52, 108)">
                <rect x={0} y={0} width={376} height={206} rx={16} fill="#16294d" stroke="#06d6a0" strokeWidth={4.5} />
                <rect x={24} y={18} width={328} height={42} rx={10} fill="#06d6a0" />
                <text x={188} y={47} textAnchor="middle" fill="#1e1613" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
                  TIỀN GỬI TIẾT KIỆM
                </text>
                <text x={188} y={118} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={42}>
                  150 TRIỆU
                </text>
                <text x={188} y={168} textAnchor="middle" fill="#e2e8f0" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={20}>
                  + 2 NĂM HỌC PHÍ CHÁU BI
                </text>
              </g>
              {/* Arrow */}
              <path d="M 434 210 L 466 210" stroke="#ffd166" strokeWidth={7} strokeLinecap="round" />
              <polygon points="472,210 456,198 456,222" fill="#ffd166" />
              {/* Right card: Bếp từ ép đổi */}
              <g transform="translate(474, 108)">
                <rect x={0} y={0} width={374} height={206} rx={16} fill="#16294d" stroke="#ef476f" strokeWidth={4.5} />
                <rect x={24} y={18} width={326} height={42} rx={10} fill="#ef476f" />
                <text x={187} y={47} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
                  ÉP ĐỔI BẾP TỪ VIP
                </text>
                <text x={187} y={114} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={42}>
                  45 TRIỆU
                </text>
                <rect x={68} y={140} width={238} height={42} rx={21} fill="#c1121f" />
                <text x={187} y={168} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={21}>
                  GIÁ CHỢ: 2 TRIỆU
                </text>
              </g>
              <rect x={140} y={338} width={620} height={48} rx={24} fill="#e63946" opacity={pulse} />
              <text x={450} y={370} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={23}>
                BLIND BOX TÁI CẤU TRÚC ĐỔI NỢ!
              </text>
            </g>
          )}

          {activeSlide === "court_balance_exposed" && (
            <g>
              <rect x={18} y={18} width={864} height={64} rx={8} fill="#1d3557" />
              <text x={450} y={60} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28} letterSpacing={1}>
                GIẢI MÃ BẢNG CÂN ĐỐI 404 • SAO KÊ THẬT
              </text>
              {[
                { x: 46, title: "THU VÀO", val: "8.459 TỶ", col: "#3a86ff", fg: "#ffffff" },
                { x: 326, title: "BỊ HẠI", val: "10.123", sub: "NGƯỜI DÂN", col: "#ffbe0b", fg: "#1e1613" },
                { x: 606, title: "LỢI NHUẬN THẬT", val: "0 ĐỒNG!", col: "#e63946", fg: "#ffffff" },
              ].map((c, i) => (
                <g key={c.title} transform={`translate(${c.x}, 108)`}>
                  <rect x={0} y={0} width={248} height={206} rx={16} fill="#16294d" stroke={c.col} strokeWidth={5} />
                  <rect x={18} y={18} width={212} height={44} rx={10} fill={c.col} />
                  <text x={124} y={48} textAnchor="middle" fill={c.fg} fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={i === 2 ? 19 : 22}>
                    {c.title}
                  </text>
                  <text x={124} y={c.sub ? 126 : 138} textAnchor="middle" fill={i === 2 ? "#ff595e" : "#ffd166"} fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={39} opacity={i === 2 ? pulse : 1}>
                    {c.val}
                  </text>
                  {c.sub && (
                    <text x={124} y={166} textAnchor="middle" fill="#e2e8f0" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={20}>
                      {c.sub}
                    </text>
                  )}
                </g>
              ))}
              <rect x={110} y={338} width={680} height={48} rx={24} fill="#c1121f" opacity={pulse} />
              <text x={450} y={370} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={23}>
                TRỐNG RỖNG TRÊN SAO KÊ NGÂN HÀNG!
              </text>
            </g>
          )}

          {activeSlide === "court_verdict" && (
            <g>
              <rect x={18} y={18} width={864} height={66} rx={8} fill="#9e1b24" />
              <text x={450} y={61} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={31} letterSpacing={1.3}>
                HỘI ĐỒNG XÉT XỬ • TUYÊN ÁN SƠ THẨM
              </text>
              <rect x={54} y={108} width={792} height={192} rx={18} fill="#211417" stroke="#ffd166" strokeWidth={5.5} />
              <text x={450} y={176} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={40} letterSpacing={1}>
                KÊ BIÊN TÀI SẢN • BỒI HOÀN BỊ HẠI
              </text>
              <text x={450} y={242} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28}>
                XỬ NGHIÊM TỘI LỪA ĐẢO CHIẾM ĐOẠT
              </text>
              <rect x={92} y={326} width={716} height={54} rx={27} fill="#06a77d" stroke="#fff8dc" strokeWidth={3} />
              <text x={450} y={361} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
                ĐÃ GHI NHẬN HỢP ĐỒNG #9.009 • 10.123 BỊ HẠI
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  if (env === "vn_shark_hq_exterior") {
    const cloudDrift = ((t * 14) % 1400) - 200;
    return (
      <g>
        <defs>
          <linearGradient id="hqSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4db6ff" />
            <stop offset="56%" stopColor="#b9e6ff" />
            <stop offset="100%" stopColor="#fff1d0" />
          </linearGradient>
          <linearGradient id="hqGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#77c4e8" />
            <stop offset="48%" stopColor="#4895b8" />
            <stop offset="100%" stopColor="#2c698d" />
          </linearGradient>
        </defs>

        {/* Full-height bright morning sky */}
        <rect x={-400} y={-450} width={W + 800} height={1230} fill="url(#hqSky)" />
        <g transform={`translate(${cloudDrift}, 0)`} fill="#ffffff" opacity={0.86}>
          <g transform="translate(560, -130)">
            <ellipse cx={0} cy={0} rx={88} ry={28} />
            <ellipse cx={-34} cy={-16} rx={42} ry={24} />
            <ellipse cx={28} cy={-18} rx={48} ry={28} />
          </g>
          <g transform="translate(1160, -60)">
            <ellipse cx={0} cy={0} rx={96} ry={30} />
            <ellipse cx={-38} cy={-18} rx={46} ry={26} />
            <ellipse cx={34} cy={-20} rx={52} ry={28} />
          </g>
        </g>

        {/* Sleek Corporate Glass Tower Facade */}
        <rect x={480} y={36} width={960} height={730} fill="url(#hqGlass)" stroke={INK} strokeWidth={5} />
        {[640, 800, 960, 1120, 1280].map((mx) => (
          <line key={mx} x1={mx} y1={36} x2={mx} y2={766} stroke="#1d3557" strokeWidth={5} opacity={0.7} />
        ))}
        {[120, 340, 440, 540, 640].map((my) => (
          <line key={my} x1={480} y1={my} x2={1440} y2={my} stroke="#1d3557" strokeWidth={4} opacity={0.62} />
        ))}
        <polygon points="560,36 740,36 560,540 480,540" fill="#ffffff" opacity={0.14} />
        <polygon points="1020,36 1160,36 880,620 750,620" fill="#ffffff" opacity={0.10} />
        <rect x={460} y={16} width={1000} height={30} rx={6} fill="#102542" stroke={INK} strokeWidth={4.5} />

        {/* Bold Navy-Gold Fascia Signboard: TẬP ĐOÀN CÁ MẬP */}
        <g transform="translate(500, 138)">
          <rect x={0} y={0} width={920} height={154} rx={14} fill="#0e2240" stroke="#ffd166" strokeWidth={7} />
          <path d="M 52 114 C 66 68 92 34 122 24 C 112 62 122 98 138 114 Z" fill="#4cc9f0" stroke="#ffffff" strokeWidth={3.5} strokeLinejoin="round" />
          <text x={516} y={76} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={52} letterSpacing={2}>
            TẬP ĐOÀN CÁ MẬP
          </text>
          <text x={516} y={118} textAnchor="middle" fill="#cbd5e1" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={22} letterSpacing={2.2}>
            HỆ SINH THÁI NGHÌN TỶ
          </text>
        </g>

        {/* Double Glass Entrance Doors */}
        <g transform="translate(760, 488)">
          <rect x={0} y={0} width={400} height={278} fill="#162945" stroke={INK} strokeWidth={5} />
          <rect x={16} y={18} width={174} height={252} fill="#8ecae6" opacity={0.78} stroke={INK} strokeWidth={3.5} />
          <rect x={210} y={18} width={174} height={252} fill="#8ecae6" opacity={0.78} stroke={INK} strokeWidth={3.5} />
          <rect x={168} y={118} width={10} height={58} rx={4} fill="#ffd166" stroke={INK} strokeWidth={2.5} />
          <rect x={222} y={118} width={10} height={58} rx={4} fill="#ffd166" stroke={INK} strokeWidth={2.5} />
        </g>

        {/* Concerned Investor Silhouettes with Protest Signs clearly visible ABOVE helmets! */}
        {[
          { x: 545, label: "TRẢ TIỀN!", bg: "#e63946", rot: -5 },
          { x: 745, label: "#4012", bg: "#fff8dc", rot: 4 },
          { x: 1175, label: "GỐC 150TR?", bg: "#fff8dc", rot: -4 },
          { x: 1375, label: "MINH BẠCH!", bg: "#e63946", rot: 5 },
        ].map((p, idx) => (
          <g key={idx} transform={`translate(${p.x}, 735)`}>
            <line x1={0} y1={-40} x2={0} y2={-280} stroke="#3d352e" strokeWidth={5} />
            <g transform={`translate(0, -298) rotate(${p.rot})`}>
              <rect x={-58} y={-25} width={116} height={48} rx={7} fill={p.bg} stroke={INK} strokeWidth={3.2} />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                fill={p.bg === "#e63946" ? "#ffffff" : "#1e1613"}
                fontFamily='"Segoe UI", sans-serif'
                fontWeight={900}
                fontSize={16}
              >
                {p.label}
              </text>
            </g>
            <circle cx={0} cy={-38} r={22} fill="#334155" stroke={INK} strokeWidth={3} />
            <rect x={-26} y={-14} width={52} height={48} rx={12} fill="#475569" stroke={INK} strokeWidth={3} />
          </g>
        ))}

        {/* Granite Plaza Floor extending seamlessly to y=1686 */}
        <rect x={-400} y={764} width={W + 800} height={940} fill="#d8d1c5" stroke={INK} strokeWidth={4.5} />
        {[830, 915, 1015, 1135, 1275].map((ty) => (
          <line key={ty} x1={-350} y1={ty} x2={W + 350} y2={ty} stroke="#b9b0a1" strokeWidth={3} />
        ))}
        {[520, 740, 960, 1180, 1400].map((tx) => (
          <line key={tx} x1={tx} y1={764} x2={tx + (tx - 960) * 0.25} y2={1620} stroke="#b9b0a1" strokeWidth={2.6} opacity={0.8} />
        ))}
        <g transform="translate(475, 760) scale(0.68)">
          <ChibiScooter x={0} y={0} color="#00b14f" />
        </g>
        <g transform="translate(1445, 760) scale(0.68)">
          <ChibiScooter x={0} y={0} color="#00c4b4" flip />
        </g>
      </g>
    );
  }

  if (env === "vn_shark_hq_lobby") {
    const activeSlide = stageSlide || scene.stage_slide || "restructure_appliances";
    const pulse = 0.8 + Math.sin(t * 6.5) * 0.2;
    const spinDeg = (t * 230) % 360;
    const sirenRed = Math.sin(t * 10) > 0 ? 0.34 : 0.05;
    const sirenBlue = Math.sin(t * 10) <= 0 ? 0.34 : 0.05;
    return (
      <g>
        <defs>
          <linearGradient id="lobbyWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1b33" />
            <stop offset="55%" stopColor="#192c50" />
            <stop offset="100%" stopColor="#12213d" />
          </linearGradient>
          <linearGradient id="marbleFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ece6d8" />
            <stop offset="55%" stopColor="#dfd7c6" />
            <stop offset="100%" stopColor="#c5bba8" />
          </linearGradient>
        </defs>

        <rect x={-400} y={-450} width={W + 800} height={1220} fill="url(#lobbyWall)" />
        {(activeSlide === "signal_lost" || activeSlide === "police_warrant") && (
          <g pointerEvents="none">
            <rect x={360} y={-450} width={600} height={820} fill="#ff3b4d" opacity={sirenRed} />
            <rect x={960} y={-450} width={600} height={820} fill="#3a86ff" opacity={sirenBlue} />
          </g>
        )}
        {[475, 1445].map((px) => (
          <rect key={px} x={px} y={-400} width={8} height={1160} fill="#ffd166" opacity={0.45} />
        ))}
        {[620, 845, 1075, 1300].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 26)`}>
            <ellipse cx={0} cy={0} rx={36} ry={10} fill="#fff3c4" opacity={0.7} />
            <polygon points="-24,6 24,6 88,420 -88,420" fill="#ffe89c" opacity={0.08} />
          </g>
        ))}

        <rect x={-400} y={760} width={W + 800} height={940} fill="url(#marbleFloor)" stroke="#b3a68e" strokeWidth={5} />
        <rect x={-400} y={744} width={W + 800} height={18} fill="#d9a441" stroke={INK} strokeWidth={3} />
        {[830, 920, 1025, 1150, 1295].map((ty) => (
          <line key={ty} x1={-350} y1={ty} x2={W + 350} y2={ty} stroke="#cfc5b2" strokeWidth={2.8} />
        ))}
        {[520, 740, 960, 1180, 1400].map((tx) => (
          <line key={tx} x1={tx} y1={760} x2={tx + (tx - 960) * 0.25} y2={1620} stroke="#cfc5b2" strokeWidth={2.4} opacity={0.8} />
        ))}

        {/* Giant Gold-Bezel Lobby Video Wall */}
        <g transform="translate(510, 75)">
          <rect x={-10} y={-10} width={920} height={445} rx={24} fill="rgba(255, 209, 102, 0.14)" />
          <rect x={0} y={0} width={900} height={425} rx={18} fill="#0c1528" stroke="#ffd166" strokeWidth={9} />
          <rect x={14} y={14} width={872} height={397} rx={12} fill="#101d36" stroke="#334a78" strokeWidth={2.5} />

          {activeSlide === "restructure_appliances" && (
            <g>
              <text x={356} y={66} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={32} letterSpacing={1.0}>
                GÓI TÁI CẤU TRÚC ĐẶC BIỆT
              </text>
              <g transform="translate(768, 52) rotate(6)">
                <rect x={-110} y={-20} width={220} height={38} rx={19} fill="#ffd166" stroke={INK} strokeWidth={3} />
                <text x={0} y={6} textAnchor="middle" fill="#c1121f" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={17}>
                  BLIND BOX SÍT RỊT!
                </text>
              </g>
              {[
                { x: 46, title: "BẾP TỪ VIP", price: "45 TRIỆU", sub: "giá chợ: 2tr", col: "#ef476f" },
                { x: 326, title: "MÁY LỌC NƯỚC", price: "55 TRIỆU", sub: "giá chợ: 3tr", col: "#3a86ff" },
                { x: 606, title: "NỒI CHIÊN AI", price: "50 TRIỆU", sub: "giá chợ: 1.5tr", col: "#06d6a0" },
              ].map((card) => (
                <g key={card.title} transform={`translate(${card.x}, 98)`}>
                  <rect x={0} y={0} width={248} height={224} rx={16} fill="#16294d" stroke={card.col} strokeWidth={4.5} />
                  <rect x={18} y={20} width={212} height={46} rx={10} fill={card.col} />
                  <text x={124} y={52} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={23}>
                    {card.title}
                  </text>
                  <text x={124} y={128} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={34}>
                    {card.price}
                  </text>
                  <rect x={28} y={156} width={192} height={40} rx={20} fill="#e63946" opacity={0.9} />
                  <text x={124} y={183} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={20}>
                    {card.sub}
                  </text>
                </g>
              ))}
              <rect x={170} y={346} width={560} height={48} rx={24} fill="#e63946" opacity={pulse} />
              <text x={450} y={379} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={24}>
                = TRỪ HẾT 150 TRIỆU NỢ!
              </text>
            </g>
          )}

          {activeSlide === "ponzi_loop" && (
            <g>
              <text x={450} y={70} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={34} letterSpacing={1.2}>
                VÒNG LẶP LẤY SAU ĐẮP TRƯỚC
              </text>
              {[
                { x: 46, line1: "NGƯỜI MỚI", line2: "ĐÓNG TIỀN", col: "#3a86ff" },
                { x: 326, line1: "TRẢ LÃI", line2: "NGƯỜI CŨ", col: "#ffbe0b" },
                { x: 606, line1: "HẾT KHÁCH", line2: "TẮT ĐÈN!", col: "#e63946" },
              ].map((b, i) => (
                <g key={b.line1} transform={`translate(${b.x}, 118)`}>
                  <rect x={0} y={0} width={248} height={192} rx={18} fill="#16294d" stroke={b.col} strokeWidth={5} />
                  <text x={124} y={84} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28}>
                    {b.line1}
                  </text>
                  <text x={124} y={132} textAnchor="middle" fill={i === 1 ? "#ffd166" : i === 2 ? "#ff6b6b" : "#72efdd"} fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28}>
                    {b.line2}
                  </text>
                </g>
              ))}
              <path d="M 298 214 L 320 214" stroke="#ffd166" strokeWidth={7} strokeLinecap="round" />
              <polygon points="325,214 310,202 310,226" fill="#ffd166" />
              <path d="M 578 214 L 600 214" stroke="#ffd166" strokeWidth={7} strokeLinecap="round" />
              <polygon points="605,214 590,202 590,226" fill="#ffd166" />
              <rect x={150} y={338} width={600} height={48} rx={24} fill="#e63946" opacity={pulse} />
              <text x={450} y={371} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={23}>
                KHÔNG TẠO RA LỢI NHUẬN THẬT!
              </text>
            </g>
          )}

          {activeSlide === "shark_livestream" && (
            <g>
              <rect x={22} y={22} width={856} height={381} rx={10} fill="#141e36" />
              <rect x={44} y={38} width={140} height={42} rx={10} fill="#e63946" />
              <circle cx={70} cy={59} r={8} fill="#ffffff" opacity={Math.sin(t * 9) > 0 ? 1 : 0.3} />
              <text x={118} y={67} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={24}>
                LIVE
              </text>
              <g transform="translate(450, 212)">
                <path d="M -52 10 C -92 4 -128 24 -140 44 C -126 10 -98 -28 -60 -36 Z" fill="#4a7c9b" stroke={INK} strokeWidth={4} />
                <path d="M -88 122 C -86 58 -52 44 0 44 C 52 44 86 58 88 122 Z" fill="#222733" stroke={INK} strokeWidth={4.5} />
                <polygon points="-24,44 0,104 24,44" fill="#ffffff" />
                <polygon points="-8,46 8,46 11,96 0,112 -11,96" fill="#1d63dc" />
                <path d="M 0 -106 C 58 -106 84 -86 82 -34 C 84 4 68 22 0 22 C -68 22 -84 4 -82 -34 C -84 -86 -58 -106 0 -106 Z" fill="#ffd4b2" stroke={INK} strokeWidth={4.5} />
                <path d="M -82 -44 C -86 -98 -52 -124 4 -122 C 60 -120 88 -96 82 -44 Q 64 -76 28 -84 Q -22 -90 -82 -44 Z" fill="#1e222b" stroke={INK} strokeWidth={4} />
                <rect x={-52} y={-48} width={42} height={28} rx={5} fill="rgba(220,240,255,0.22)" stroke={INK} strokeWidth={3} />
                <rect x={10} y={-48} width={42} height={28} rx={5} fill="rgba(220,240,255,0.22)" stroke={INK} strokeWidth={3} />
                <line x1={-10} y1={-36} x2={10} y2={-36} stroke={INK} strokeWidth={3} />
                <circle cx={-30} cy={-34} r={6} fill={INK} />
                <circle cx={32} cy={-34} r={6} fill={INK} />
                <path d="M -18 -2 Q 4 12 24 -4" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              </g>
              {[0, 1, 2, 3, 4].map((bi) => {
                const bh = 18 + Math.abs(Math.sin(t * 10 + bi * 1.1)) * 46;
                return (
                  <g key={bi}>
                    <rect x={70 + bi * 22} y={240 - bh * 0.5} width={12} height={bh} rx={6} fill="#06d6a0" />
                    <rect x={730 + bi * 22} y={240 - bh * 0.5} width={12} height={bh} rx={6} fill="#ffd166" />
                  </g>
                );
              })}
              <rect x={22} y={338} width={856} height={65} fill="#0e2240" />
              <text x={450} y={380} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={27} letterSpacing={1.2}>
                CHỦ TỊCH CÁ MẬP • PHÁT BIỂU TRỰC TIẾP
              </text>
            </g>
          )}

          {activeSlide === "signal_lost" && (
            <g>
              <rect x={18} y={18} width={864} height={389} rx={10} fill="#120912" />
              {[68, 128, 188, 248, 308, 368].map((sy) => (
                <line key={sy} x1={22} y1={sy} x2={878} y2={sy} stroke="#ffffff" strokeWidth={2} opacity={0.07} />
              ))}
              <text x={450} y={174} textAnchor="middle" fill="#ff4d5a" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={76} opacity={pulse}>
                MẤT TÍN HIỆU!
              </text>
              <text x={450} y={236} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={28}>
                LIVESTREAM ĐÃ BỊ NGẮT KẾT NỐI...
              </text>
              <rect x={175} y={258} width={550} height={42} rx={10} fill="#26101e" stroke="#ffd166" strokeWidth={2} />
              <text x={450} y={286} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
                TRẠNG THÁI: ĐÃ HƯỚNG NỘI HẾT ĐỜI...
              </text>
              <g transform={`translate(450, 352) rotate(${spinDeg})`}>
                <circle cx={0} cy={0} r={22} fill="none" stroke="#3b1d2a" strokeWidth={6} />
                <path d="M 0 -22 A 22 22 0 0 1 22 0" fill="none" stroke="#ff4d5a" strokeWidth={6} strokeLinecap="round" />
              </g>
            </g>
          )}

          {activeSlide === "police_warrant" && (
            <g>
              <rect x={18} y={18} width={864} height={68} rx={8} fill="#c1121f" />
              <text x={450} y={62} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={32} letterSpacing={1.4}>
                CƠ QUAN ĐIỀU TRA • THÔNG BÁO KHẨN
              </text>
              <rect x={68} y={114} width={764} height={184} rx={16} fill="#182a4d" stroke="#ffd166" strokeWidth={5} />
              <text x={450} y={178} textAnchor="middle" fill="#ff595e" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={54} letterSpacing={1.2}>
                NIÊM PHONG HỒ SƠ
              </text>
              <text x={450} y={228} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={29}>
                TẬP ĐOÀN CÁ MẬP • 8.459 TỶ
              </text>
              <rect x={150} y={244} width={600} height={40} rx={20} fill="#c1121f" />
              <text x={450} y={271} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={20}>
                XÁC MINH 10.123 BỊ HẠI &amp; HỢP ĐỒNG #9.009
              </text>
              <rect x={80} y={328} width={740} height={54} rx={12} fill="#101828" stroke={Math.sin(t * 10) > 0 ? "#ff4d5a" : "#3a86ff"} strokeWidth={4} />
              <circle cx={126} cy={355} r={11} fill="#ff4d5a" opacity={Math.sin(t * 10) > 0 ? 1 : 0.3} />
              <circle cx={774} cy={355} r={11} fill="#3a86ff" opacity={Math.sin(t * 10) <= 0 ? 1 : 0.3} />
              <text x={450} y={363} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
                TRẠNG THÁI: CÁN BỘ ĐÃ CÓ MẶT TẠI ĐẠI SẢNH
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  if (env === "vn_shark_stage") {
    const activeSlide = stageSlide || scene.stage_slide || "magic_32_962";
    const beamSway1 = Math.sin(t * 0.85) * 9;
    const beamSway2 = Math.cos(t * 0.72) * 8;
    const chartGrow = Math.min(1, Math.max(0.2, (frame % Math.max(90, fps * 4)) / Math.max(24, fps * 0.9) + 0.35));
    const displayGrow = activeSlide === "magic_32_962" ? Math.min(1, chartGrow) : 1;
    const spinDeg = (t * 220) % 360;
    const pulse = 0.82 + Math.sin(t * 6.5) * 0.18;
    const bar962H = 246 * displayGrow;
    return (
      <g>
        <defs>
          <linearGradient id="sharkWallBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#091022" />
            <stop offset="52%" stopColor="#122142" />
            <stop offset="100%" stopColor="#0c152b" />
          </linearGradient>
          <linearGradient id="spotGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe18d" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#ffe18d" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="spotCyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64dfdf" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#64dfdf" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="stagePool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd166" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#4cc9f0" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#0c1428" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="goldBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe169" />
            <stop offset="48%" stopColor="#06d6a0" />
            <stop offset="100%" stopColor="#00a878" />
          </linearGradient>
        </defs>

        {/* Full-height Deep Auditorium Backdrop (extends edge-to-edge on 9:16!) */}
        <rect x={-400} y={-450} width={W + 800} height={2100} fill="url(#sharkWallBg)" />

        {/* Subtle Acoustic Wall Panels */}
        {[460, 620, 780, 940, 1100, 1260, 1420].map((px) => (
          <line key={px} x1={px} y1={-400} x2={px} y2={780} stroke="#1d325c" strokeWidth={2} opacity={0.55} />
        ))}

        {/* Flanking Stage Velvet Curtains */}
        <path d="M 380 -450 L 520 -450 L 495 810 L 380 810 Z" fill="#0d1730" stroke="#080e1f" strokeWidth={4} />
        <path d="M 1400 -450 L 1540 -450 L 1540 810 L 1425 810 Z" fill="#0d1730" stroke="#080e1f" strokeWidth={4} />
        {[415, 455, 488, 1435, 1475, 1510].map((cx) => (
          <line key={cx} x1={cx} y1={-420} x2={cx} y2={805} stroke="#192a52" strokeWidth={3} opacity={0.7} />
        ))}

        {/* Overhead Steel Lighting Truss */}
        <g transform="translate(0, 6)">
          <rect x={360} y={-28} width={1200} height={18} rx={4} fill="#1b263b" stroke="#0a0f1c" strokeWidth={3.5} />
          <rect x={360} y={8} width={1200} height={12} rx={3} fill="#1b263b" stroke="#0a0f1c" strokeWidth={3} />
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={400 + i * 64} y1={-16} x2={432 + i * 64} y2={12} stroke="#334155" strokeWidth={3} />
          ))}
        </g>

        {/* Sweeping Volumetric Stage Spotlights */}
        <g pointerEvents="none">
          <g transform={`translate(560, 18) rotate(${-14 + beamSway1})`}>
            <polygon points="-24,0 24,0 210,980 -180,980" fill="url(#spotGold)" />
          </g>
          <g transform={`translate(1360, 18) rotate(${14 - beamSway1})`}>
            <polygon points="-24,0 24,0 180,980 -210,980" fill="url(#spotGold)" />
          </g>
          <g transform={`translate(760, 18) rotate(${-6 + beamSway2})`}>
            <polygon points="-18,0 18,0 150,940 -140,940" fill="url(#spotCyan)" />
          </g>
          <g transform={`translate(1160, 18) rotate(${6 - beamSway2})`}>
            <polygon points="-18,0 18,0 140,940 -150,940" fill="url(#spotCyan)" />
          </g>
        </g>

        {/* Truss Lamp Housings */}
        {[560, 760, 960, 1160, 1360].map((lx, idx) => (
          <g key={lx} transform={`translate(${lx}, 24)`}>
            <rect x={-18} y={-8} width={36} height={24} rx={5} fill="#0f172a" stroke="#475569" strokeWidth={2.8} />
            <ellipse cx={0} cy={16} rx={13} ry={5} fill={idx % 2 === 0 ? "#ffe18d" : "#64dfdf"} />
          </g>
        ))}

        {/* Curved Illuminated Stage Deck extending seamlessly to bottom */}
        <path d="M -400 760 Q 960 695 2320 760 L 2320 1650 L -400 1650 Z" fill="#17233f" stroke="#2c3e66" strokeWidth={4} />
        <path d="M 420 965 Q 960 1005 1500 965" fill="none" stroke="#ffd166" strokeWidth={4} opacity={0.48} />
        <ellipse cx={960} cy={900} rx={360} ry={66} fill="url(#stagePool)" />
        {/* Dark foreground auditorium pit floor beneath stage */}
        <rect x={-400} y={1020} width={W + 800} height={660} fill="#0a0f1f" />
        <line x1={-400} y1={1020} x2={W + 400} y2={1020} stroke="#334a78" strokeWidth={4} opacity={0.5} />

        {/* Giant Gold-Bezel LED Presentation Screen raised cleanly ABOVE Cá Mập's head (y=75..505)! */}
        <g transform="translate(510, 75)">
          {/* Screen Glow */}
          <rect x={-10} y={-10} width={920} height={450} rx={24} fill="rgba(255, 209, 102, 0.14)" />
          {/* Outer Metallic Gold Frame */}
          <rect x={0} y={0} width={900} height={430} rx={18} fill="#0c1528" stroke="#ffd166" strokeWidth={9} />
          <rect x={14} y={14} width={872} height={402} rx={12} fill="#101d36" stroke="#334a78" strokeWidth={2.5} />

          {/* Subtle grid lines on screen */}
          {[95, 175, 255, 335].map((gy) => (
            <line key={gy} x1={48} y1={gy} x2={852} y2={gy} stroke="#1f345e" strokeWidth={2} opacity={0.6} />
          ))}

          {activeSlide === "intro" && (
            <g>
              <text x={450} y={84} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={36} letterSpacing={1.5}>
                BÀI HỌC KHỞI NGHIỆP 3 PHÚT
              </text>
              <rect x={165} y={120} width={570} height={116} rx={20} fill="#192f59" stroke="#06d6a0" strokeWidth={5} />
              <text x={450} y={194} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={44}>
                ZERO ➔ NGHÌN TỶ
              </text>
              <text x={450} y={310} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={32}>
                “CHỈ CẦN MỘT CÚ GÕ BÀN PHÍM!”
              </text>
              <circle cx={108} cy={178} r={22} fill="#ffd166" opacity={pulse} />
              <circle cx={792} cy={178} r={22} fill="#ffd166" opacity={pulse} />
            </g>
          )}

          {activeSlide === "ecosystem" && (
            <g>
              <text x={450} y={76} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={38} letterSpacing={1.5}>
                HỆ SINH THÁI GIÁO DỤC
              </text>
              {[
                { x: 58, title: "ANH NGỮ", sub: "Thu trước 2 năm", col: "#3a86ff" },
                { x: 332, title: "MẦM NON", sub: "Sáng loáng phố lớn", col: "#06d6a0" },
                { x: 606, title: "GÓI ĐẦU TƯ", sub: "Lãi 15% / năm", col: "#ffbe0b" },
              ].map((card, i) => (
                <g key={card.title} transform={`translate(${card.x}, 126)`}>
                  <rect x={0} y={0} width={236} height={198} rx={18} fill="#16294d" stroke={card.col} strokeWidth={5} />
                  <rect x={28} y={24} width={180} height={48} rx={10} fill={card.col} />
                  <text x={118} y={58} textAnchor="middle" fill={i === 2 ? "#1e1613" : "#ffffff"} fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={27}>
                    {card.title}
                  </text>
                  <text x={118} y={128} textAnchor="middle" fill="#f1f5f9" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={23}>
                    {card.sub}
                  </text>
                  <circle cx={118} cy={166} r={10} fill={card.col} opacity={pulse} />
                </g>
              ))}
              {/* Connecting golden arrows */}
              <path d="M 298 225 L 326 225" stroke="#ffd166" strokeWidth={7} strokeLinecap="round" />
              <polygon points="330,225 316,214 316,236" fill="#ffd166" />
              <path d="M 572 225 L 600 225" stroke="#ffd166" strokeWidth={7} strokeLinecap="round" />
              <polygon points="604,225 590,214 590,236" fill="#ffd166" />
              <rect x={190} y={348} width={520} height={48} rx={24} fill="#e63946" opacity={pulse} />
              <text x={450} y={381} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={24}>
                LẤY NGƯỜI SAU ĐẮP LÃI NGƯỜI TRƯỚC?
              </text>
            </g>
          )}

          {activeSlide === "balance_404" && (
            <g>
              <rect x={18} y={18} width={864} height={68} rx={8} fill="#e63946" />
              <text x={450} y={64} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={36} letterSpacing={2}>
                BẢNG CÂN ĐỐI KẾ TOÁN
              </text>
              <text x={450} y={202} textAnchor="middle" fill="#ff4d5a" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={100} opacity={pulse}>
                ERROR 404
              </text>
              <text x={450} y={260} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={32}>
                KHÔNG TÌM THẤY DÒNG TIỀN!
              </text>
              <rect x={160} y={280} width={580} height={42} rx={10} fill="#1f1126" stroke="#ff4d5a" strokeWidth={2.5} />
              <text x={450} y={308} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
                DỮ LIỆU KHÔNG KHỚP SERVER GỐC!
              </text>
              {/* Spinning Loading Ring */}
              <g transform={`translate(450, 368) rotate(${spinDeg})`}>
                <circle cx={0} cy={0} r={22} fill="none" stroke="#334a78" strokeWidth={6} />
                <path d="M 0 -22 A 22 22 0 0 1 22 0" fill="none" stroke="#ff4d5a" strokeWidth={6} strokeLinecap="round" />
              </g>
            </g>
          )}

          {activeSlide !== "intro" && activeSlide !== "ecosystem" && activeSlide !== "balance_404" && (
            <g>
              <text x={450} y={70} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={34} letterSpacing={1}>
                BÀI HỌC KHỞI NGHIỆP <tspan fill="#ffd166">3 PHÚT</tspan>
              </text>
              {/* Axes */}
              <line x1={96} y1={374} x2={804} y2={374} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />
              <line x1={96} y1={108} x2={96} y2={374} stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />

              {/* Left Small Blue Bar: 32 TỶ */}
              <rect x={156} y={322} width={150} height={52} rx={8} fill="#3a86ff" stroke="#1e1613" strokeWidth={4} />
              <text x={231} y={300} textAnchor="middle" fill="#e2e8f0" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={34}>
                32 TỶ
              </text>

              {/* Right Tall Glowing Bar: 962 TỶ (never collides with header!) */}
              <rect x={575} y={374 - Math.min(204, bar962H * 0.83)} width={170} height={Math.min(204, bar962H * 0.83)} rx={10} fill="url(#goldBarGrad)" stroke="#1e1613" strokeWidth={4} />
              <text x={660} y={374 - Math.min(204, bar962H * 0.83) - 18} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={40}>
                962 TỶ
              </text>

              {/* Sweeping Golden Upward Arrow */}
              <polyline points="260,256 385,204 426,232 548,162" fill="none" stroke="#ffd166" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
              <polygon points="568,148 520,152 550,192" fill="#ffd166" />

              {/* Pulsing x30 Multiplier Badge */}
              <g transform={`translate(435, 314) scale(${0.95 + pulse * 0.06})`}>
                <rect x={-94} y={-26} width={188} height={48} rx={24} fill="#e63946" stroke="#fff3b0" strokeWidth={3.5} />
                <text x={0} y={7} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={25}>
                  x30 LẦN!
                </text>
              </g>
              <text x={450} y={402} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={17}>
                ★ TĂNG TRƯỞNG VƯỢT MỨC PICKLEBALL • TRUST ME BRO ★
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  if (env === "vn_apax_center_closed") {
    const cloudDrift = ((t * 14) % 1200) - 200;
    const signFlicker = Math.sin(t * 11) > -0.78 ? 1 : 0.72;
    return (
      <g>
        <defs>
          <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#355070" />
            <stop offset="48%" stopColor="#847996" />
            <stop offset="100%" stopColor="#f2b880" />
          </linearGradient>
          <radialGradient id="duskLamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe18d" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffe18d" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm Dusk Sky extending full 9:16 height */}
        <rect x={-400} y={-450} width={W + 800} height={1300} fill="url(#duskSky)" />

        {/* Soft Drifting Dusk Clouds */}
        <g transform={`translate(${cloudDrift}, 0)`} opacity={0.35} fill="#fce4d6">
          <ellipse cx={680} cy={-30} rx={110} ry={34} />
          <ellipse cx={745} cy={-44} rx={72} ry={28} />
          <ellipse cx={1160} cy={35} rx={130} ry={36} />
          <ellipse cx={1230} cy={18} rx={84} ry={28} />
        </g>

        {/* Flanking Dusk Streetlamp */}
        <g transform="translate(505, 85)">
          <circle cx={68} cy={18} r={160} fill="url(#duskLamp)" />
          <rect x={-8} y={0} width={16} height={700} fill="#3d405b" stroke={INK} strokeWidth={3.5} />
          <path d="M 0 36 Q 36 -8 74 16" fill="none" stroke="#3d405b" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={70} cy={22} rx={18} ry={8} fill="#fff3b0" stroke={INK} strokeWidth={3} />
        </g>

        {/* Modern Center Building Facade (x=540..1380) */}
        <rect x={540} y={130} width={840} height={640} fill="#d8dbe2" stroke={INK} strokeWidth={5} />
        {/* Rooftop trim */}
        <rect x={520} y={108} width={880} height={28} rx={6} fill="#1b263b" stroke={INK} strokeWidth={4.5} />
        {/* Side Columns */}
        <rect x={540} y={295} width={64} height={475} fill="#b8c0cc" stroke={INK} strokeWidth={4} />
        <rect x={1316} y={295} width={64} height={475} fill="#b8c0cc" stroke={INK} strokeWidth={4} />

        {/* Fascia Signboard: ANH NGỮ CÁ MẬP */}
        <g transform="translate(520, 148)" opacity={signFlicker}>
          <rect x={0} y={0} width={880} height={152} rx={12} fill="#102542" stroke="#ffd166" strokeWidth={7} />
          {/* Stylized shark fin badge on left */}
          <path d="M 60 112 C 74 68 98 34 128 24 C 118 62 128 96 144 112 Z" fill="#4cc9f0" stroke="#ffffff" strokeWidth={3.5} strokeLinejoin="round" />
          <text x={492} y={78} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={54} letterSpacing={2}>
            ANH NGỮ CÁ MẬP
          </text>
          <text x={492} y={120} textAnchor="middle" fill="#cbd5e1" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={22} letterSpacing={2.5}>
            HỆ SINH THÁI GIÁO DỤC QUỐC TẾ
          </text>
        </g>

        {/* Heavy Corrugated Metal Roller Shutter PULLED COMPLETELY SHUT */}
        <g transform="translate(604, 304)">
          <rect x={0} y={0} width={712} height={466} fill="#8d99ae" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 14 }).map((_, i) => (
            <g key={i}>
              <line x1={0} y1={32 + i * 32} x2={712} y2={32 + i * 32} stroke="#5c677d" strokeWidth={4} />
              <line x1={0} y1={36 + i * 32} x2={712} y2={36 + i * 32} stroke="#b8c1d1" strokeWidth={1.8} opacity={0.65} />
            </g>
          ))}
          {/* Shutter Lock Handle & Chunky Brass Padlock at bottom center */}
          <rect x={324} y={404} width={64} height={42} rx={6} fill="#495057" stroke={INK} strokeWidth={3.5} />
          <path d="M 342 428 L 342 414 A 14 14 0 0 1 370 414 L 370 428" fill="none" stroke="#ced4da" strokeWidth={6} />
          <rect x={334} y={426} width={44} height={36} rx={7} fill="#f4b942" stroke={INK} strokeWidth={3.8} />
          <circle cx={356} cy={444} r={5} fill={INK} />

          {/* Crookedly Taped White Closure Notice Paper */}
          <g transform="translate(356, 108) rotate(-3)">
            <rect x={-196} y={-82} width={392} height={164} rx={6} fill="#fffdf7" stroke={INK} strokeWidth={4} />
            {/* Yellow Masking Tape corners */}
            <rect x={-188} y={-96} width={68} height={24} rx={3} fill="#ffe599" opacity={0.9} transform="rotate(-16 -154 -84)" stroke={INK} strokeWidth={2} />
            <rect x={120} y={-96} width={68} height={24} rx={3} fill="#ffe599" opacity={0.9} transform="rotate(14 154 -84)" stroke={INK} strokeWidth={2} />
            <rect x={-174} y={-60} width={348} height={42} rx={6} fill="#e63946" />
            <text x={0} y={-30} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28} letterSpacing={2}>
              THÔNG BÁO
            </text>
            <text x={0} y={18} textAnchor="middle" fill="#1e1613" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={26}>
              TẠM NGỪNG HOẠT ĐỘNG
            </text>
            <text x={0} y={56} textAnchor="middle" fill="#c1121f" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={22}>
              ĐỂ “TÁI CẤU TRÚC”
            </text>
          </g>
        </g>

        {/* Tiled Dusk Sidewalk extending full height to bottom */}
        <rect x={-400} y={766} width={W + 800} height={890} fill="#9e9892" stroke={INK} strokeWidth={4.5} />
        {[830, 915, 1015, 1135, 1275].map((ty) => (
          <line key={ty} x1={-350} y1={ty} x2={W + 350} y2={ty} stroke="#7f7a74" strokeWidth={3} />
        ))}
        {[520, 740, 960, 1180, 1400].map((tx) => (
          <line key={tx} x1={tx} y1={766} x2={tx + (tx - 960) * 0.25} y2={1600} stroke="#7f7a74" strokeWidth={2.8} opacity={0.75} />
        ))}
        {/* Scattered fallen English flyers on pavement */}
        <rect x={630} y={962} width={52} height={32} rx={3} fill="#fff3c4" stroke={INK} strokeWidth={2.5} transform="rotate(14 656 978)" />
        <rect x={1225} y={982} width={48} height={30} rx={3} fill="#caf0f8" stroke={INK} strokeWidth={2.5} transform="rotate(-18 1249 997)" />

        {/* Parked Scooters tucked cleanly on outer curb clear of 3 actors */}
        <g transform="translate(495, 760) scale(0.72)">
          <ChibiScooter x={0} y={0} color="#00b14f" />
        </g>
        <g transform="translate(1425, 760) scale(0.72)">
          <ChibiScooter x={0} y={0} color="#00c4b4" flip />
        </g>
      </g>
    );
  }

  if (env === "vn_ngatu_chieu") {
    const countdown = Math.max(12, 29 - Math.floor(t));
    const distantX = ((t * 170) % (W + 500)) - 250;
    return (
      <g>
        <defs>
          <linearGradient id="ngaTuSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5eb8ff" />
            <stop offset="55%" stopColor="#ffe19c" />
            <stop offset="100%" stopColor="#ffba6b" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-350} width={W + 600} height={H + 700} fill="url(#ngaTuSky)" />
        {/* Warm Vietnamese City Skyline at Rush Hour */}
        {[120, 310, 520, 740, 1080, 1290, 1510, 1710].map((bx, i) => (
          <g key={bx}>
            <rect x={bx} y={240 + (i % 3) * 55} width={175} height={470} fill={i % 2 === 0 ? "#f4cc8c" : "#eab472"} stroke={INK} strokeWidth={3.5} />
            <rect x={bx + 26} y={290 + (i % 3) * 55} width={44} height={54} rx={4} fill="#5e8c78" opacity={0.8} />
            <rect x={bx + 98} y={290 + (i % 3) * 55} width={44} height={54} rx={4} fill="#5e8c78" opacity={0.8} />
          </g>
        ))}
        {/* Sidewalk + Intersection Asphalt + Crosswalk Stripes */}
        <rect x={-300} y={685} width={W + 600} height={70} fill="#e5d5b5" stroke={INK} strokeWidth={4} />
        <rect x={-300} y={755} width={W + 600} height={H - 420} fill="#5e6670" stroke={INK} strokeWidth={4.5} />
        {/* Zebra Crosswalk */}
        {[785, 845, 905, 965].map((zy) => (
          <rect key={zy} x={680} y={zy} width={560} height={32} rx={6} fill="#f4f6f8" opacity={0.82} />
        ))}
        {/* Passing distant red bike behind intersection */}
        <g transform={`translate(${distantX}, 730) scale(0.55)`} opacity={0.75}>
          <ChibiScooter x={0} y={0} color="#ef476f" />
        </g>
        {/* Classic Vietnamese Traffic Light Pole with Red Light + Countdown */}
        <g transform="translate(1250, 140)">
          <rect x={-14} y={0} width={28} height={560} fill="#4a5568" stroke={INK} strokeWidth={4.5} />
          <rect x={-48} y={20} width={96} height={224} rx={18} fill="#232931" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={68} r={26} fill="#ff3b4d" stroke={INK} strokeWidth={3.5} />
          <circle cx={0} cy={68} r={42} fill="rgba(255,59,77,0.32)" />
          <circle cx={0} cy={132} r={24} fill="#4a3f28" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={196} r={24} fill="#1f3b2c" stroke={INK} strokeWidth={3} />
          {/* Digital Countdown Box */}
          <rect x={-42} y={-52} width={84} height={60} rx={10} fill="#141820" stroke={INK} strokeWidth={4} />
          <text x={0} y={-8} textAnchor="middle" fill="#ff4d5a" fontFamily='"Segoe UI", monospace' fontWeight={900} fontSize={42}>
            {countdown}
          </text>
        </g>
        {/* Blue Vietnamese Street Name Sign */}
        <g transform="translate(650, 290)">
          <rect x={-10} y={0} width={20} height={405} fill="#6c757d" stroke={INK} strokeWidth={4} />
          <rect x={-130} y={-20} width={260} height={68} rx={10} fill="#0077b6" stroke="#ffffff" strokeWidth={5} />
          <text x={0} y={25} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28}>
            NGÃ TƯ SỐ 9
          </text>
        </g>
        {/* Hero 2-Seater Motorbike BACK Layer (front leg-shield renders in UrbanForegroundLayer!) */}
        <HeroMotorbikeBack x={945} y={815} color="#00b14f" />
      </g>
    );
  }

  if (env === "vn_cong_dai_hoc") {
    return (
      <g>
        <defs>
          <linearGradient id="congSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ec6ff" />
            <stop offset="100%" stopColor="#ffebc2" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-350} width={W + 600} height={H + 700} fill="url(#congSky)" />
        {/* Warm Yellow Vietnamese Boarding-Alley / University Gate */}
        <rect x={280} y={320} width={1360} height={410} fill="#f4d078" stroke={INK} strokeWidth={5} />
        {/* Tall Gate Pillars + Overhead Arch */}
        <rect x={540} y={145} width={840} height={108} rx={14} fill="#0077b6" stroke={INK} strokeWidth={5} />
        <text x={960} y={214} textAnchor="middle" fill="#fff8dc" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={44} letterSpacing={2}>
          KHU TRỌ SINH VIÊN • NGÕ 9
        </text>
        <rect x={560} y={250} width={110} height={490} fill="#e8b85a" stroke={INK} strokeWidth={5} />
        <rect x={1250} y={250} width={110} height={490} fill="#e8b85a" stroke={INK} strokeWidth={5} />
        {/* Open Alleyway Interior receding between gate pillars */}
        <rect x={670} y={253} width={580} height={487} fill="#fbe7ba" stroke={INK} strokeWidth={4} />
        {/* Interior Boarding House Balconies & Hanging Clothes */}
        <rect x={710} y={340} width={220} height={390} fill="#c8e6d8" stroke={INK} strokeWidth={4} />
        <rect x={990} y={380} width={220} height={350} fill="#f7c89c" stroke={INK} strokeWidth={4} />
        <line x1={720} y1={420} x2={1200} y2={420} stroke={INK} strokeWidth={3.5} />
        <rect x={780} y={420} width={56} height={68} rx={6} fill="#ef476f" stroke={INK} strokeWidth={3} />
        <rect x={870} y={420} width={52} height={62} rx={6} fill="#06d6a0" stroke={INK} strokeWidth={3} />
        <rect x={1040} y={420} width={58} height={64} rx={6} fill="#ffd166" stroke={INK} strokeWidth={3} />
        {/* Sidewalk Ground */}
        <rect x={-300} y={735} width={W + 600} height={580} fill="#dfd0b4" stroke={INK} strokeWidth={5} />
        {[815, 905, 1005].map((gy) => (
          <line key={gy} x1={-200} y1={gy} x2={W + 200} y2={gy} stroke="#c3b293" strokeWidth={3} />
        ))}
        {/* Notice Board on Left Gate Pillar */}
        <rect x={578} y={430} width={74} height={96} rx={6} fill="#fff3b0" stroke={INK} strokeWidth={3.5} />
        <rect x={588} y={445} width={54} height={14} fill="#e63946" />
        <line x1={588} y1={474} x2={640} y2={474} stroke={INK} strokeWidth={3} />
        <line x1={588} y1={492} x2={632} y2={492} stroke={INK} strokeWidth={3} />
      </g>
    );
  }

  if (env === "vn_cafe_hoithao") {
    const glow = 0.78 + Math.sin(t * 5) * 0.22;
    return (
      <g>
        {/* Warm Trendy Cafe / "Financial Freedom" Seminar Room */}
        <rect x={-300} y={-350} width={W + 600} height={H + 700} fill="#f2dfc4" />
        {/* Wooden Decorative Slats on Wall */}
        {Array.from({ length: 18 }).map((_, i) => (
          <rect key={i} x={i * 120 - 60} y={-200} width={34} height={940} fill="#d6b285" opacity={0.45} />
        ))}
        {/* Warm Hanging Pendant Lamps */}
        {[640, 1280].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 95)`}>
            <line x1={0} y1={-320} x2={0} y2={0} stroke={INK} strokeWidth={4} />
            <path d="M -42 36 Q 0 -10 42 36 Z" fill="#2b2d42" stroke={INK} strokeWidth={4} />
            <ellipse cx={0} cy={62} rx={95} ry={48} fill="rgba(255, 224, 130, 0.36)" />
          </g>
        ))}
        {/* Giant Flashy Projector Screen: "HỘI THẢO TỰ DO TÀI CHÍNH" */}
        <g transform="translate(560, 165)">
          <rect x={0} y={0} width={800} height={390} rx={16} fill="#14213d" stroke="#fca311" strokeWidth={8} />
          <text x={400} y={76} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={40} letterSpacing={1.5}>
            HỘI THẢO TỰ DO TÀI CHÍNH
          </text>
          {/* Rising Green Rocket Profit Chart */}
          <polyline
            points="90,320 220,285 350,245 470,180 680,105"
            fill="none"
            stroke="#06d6a0"
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="695,98 648,96 672,138" fill="#06d6a0" />
          <rect x={440} y={248} width={290} height={82} rx={14} fill="#00b14f" opacity={glow} stroke="#ffffff" strokeWidth={4} />
          <text x={585} y={302} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={42}>
            +1.500.000Đ
          </text>
        </g>
        {/* Warm Wooden Floor */}
        <rect x={-300} y={735} width={W + 600} height={580} fill="#a67c52" stroke={INK} strokeWidth={5} />
      </g>
    );
  }

  if (env === "vn_title_card_urban") {
    const pulse = 1 + Math.sin(t * 6) * 0.02;
    return (
      <g>
        <defs>
          <linearGradient id="urbanPosterBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd166" />
            <stop offset="55%" stopColor="#f4a261" />
            <stop offset="100%" stopColor="#e76f51" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-400} width={W + 600} height={H + 800} fill="url(#urbanPosterBg)" />
        {/* Sunburst comic rays */}
        <g transform={`translate(${W * 0.5}, ${H * 0.48})`} opacity={0.18}>
          {Array.from({ length: 12 }).map((_, i) => (
            <polygon key={i} points="0,0 -110,-1200 110,-1200" fill="#fff8d6" transform={`rotate(${i * 30 + t * 8})`} />
          ))}
        </g>
        {/* Vietnamese street skyline silhouette extending seamlessly to 9:16 bottom edge */}
        <g fill="#231914" opacity={0.95}>
          <rect x={-300} y={760} width={W + 600} height={1100} />
          {[140, 320, 480, 690, 880, 1080, 1260, 1460, 1650].map((bx, i) => (
            <rect key={bx} x={bx} y={640 - (i % 3) * 48} width={130} height={180 + (i % 3) * 48} />
          ))}
        </g>
        {/* Bold Street Comic Title Banner */}
        <g transform={`translate(${W * 0.5}, ${H * 0.44}) scale(${pulse})`}>
          <rect x={-420} y={-230} width={840} height={410} rx={28} fill="#1e1613" transform="translate(14, 14)" />
          <rect x={-420} y={-230} width={840} height={410} rx={28} fill="#fff8e7" stroke="#1e1613" strokeWidth={10} />
          {/* Top Emerald-to-Cyan Gradient Strip (clean unbroken header!) */}
          <defs>
            <linearGradient id="greenCyanRibbon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00b14f" />
              <stop offset="50%" stopColor="#00ba88" />
              <stop offset="100%" stopColor="#00c4b4" />
            </linearGradient>
          </defs>
          <rect x={-390} y={-200} width={780} height={58} rx={12} fill="url(#greenCyanRibbon)" stroke="#1e1613" strokeWidth={5} />
          <text x={0} y={-161} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={32} letterSpacing={2}>
            {scene.title_eyebrow || "NGÕ HẺM 24/7 • TẬP 1"}
          </text>
          <text
            x={0}
            y={-40}
            textAnchor="middle"
            fill="#c1121f"
            fontFamily='"Segoe UI", sans-serif'
            fontWeight={900}
            fontSize={(scene.title_main || "CUỐC XE 0 ĐỒNG").length > 16 ? 54 : 74}
          >
            {scene.title_main || "CUỐC XE 0 ĐỒNG"}
          </text>
          <rect x={-350} y={24} width={700} height={68} rx={14} fill="#ffd166" stroke="#1e1613" strokeWidth={5} />
          <text x={0} y={69} textAnchor="middle" fill="#1e1613" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={32}>
            {scene.title_sub || "◀ 18 TIẾNG TRƯỚC..."}
          </text>
        </g>
      </g>
    );
  }

  if (env === "vn_street_ride") {
    const scrollFar = (t * 210) % 720;
    const scrollRoad = (t * 680) % 240;
    const cloudDrift = ((t * 22) % 1400) - 200;
    const bounce = Math.sin(t * 22) * 3.5;
    return (
      <g>
        <defs>
          <linearGradient id="rideSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5ab8ff" />
            <stop offset="58%" stopColor="#ffe5a3" />
            <stop offset="100%" stopColor="#ffb703" />
          </linearGradient>
        </defs>
        {/* Full-height 9:16 sky (seamless top edge!) */}
        <rect x={-400} y={-450} width={W + 800} height={1250} fill="url(#rideSky)" />
        {/* Soft drifting clouds in upper sky */}
        <g transform={`translate(${cloudDrift}, 0)`} fill="#ffffff" opacity={0.82}>
          <g transform="translate(620, -110)">
            <ellipse cx={0} cy={0} rx={92} ry={28} />
            <ellipse cx={-38} cy={-16} rx={46} ry={26} />
            <ellipse cx={30} cy={-20} rx={54} ry={30} />
          </g>
          <g transform="translate(1160, -40)">
            <ellipse cx={0} cy={0} rx={84} ry={26} />
            <ellipse cx={-34} cy={-14} rx={42} ry={24} />
            <ellipse cx={28} cy={-16} rx={48} ry={26} />
          </g>
        </g>
        {/* Scrolling Vietnamese Shophouses Parallax */}
        <g transform={`translate(${-scrollFar}, 0)`}>
          {Array.from({ length: 10 }).map((_, i) => {
            const bx = i * 280 - 120;
            const bh = 380 + (i % 3) * 75;
            const col = ["#f4d19b", "#f8e2b8", "#e8b878", "#f3c677"][i % 4];
            return (
              <g key={i}>
                <rect x={bx} y={700 - bh} width={250} height={bh} fill={col} stroke={INK} strokeWidth={4} />
                <rect x={bx + 26} y={700 - bh + 50} width={66} height={74} rx={5} fill="#4b8564" stroke={INK} strokeWidth={3} />
                <rect x={bx + 148} y={700 - bh + 50} width={66} height={74} rx={5} fill="#4b8564" stroke={INK} strokeWidth={3} />
                <rect x={bx + 22} y={560} width={206} height={58} rx={6} fill={i % 2 === 0 ? "#e63946" : "#00a896"} stroke={INK} strokeWidth={3.5} />
              </g>
            );
          })}
        </g>
        {/* Sidewalk + Full-height Fast-Moving Asphalt Road (seamless bottom edge!) */}
        <rect x={-400} y={690} width={W + 800} height={76} fill="#e7d6b8" stroke={INK} strokeWidth={4} />
        <rect x={-400} y={766} width={W + 800} height={940} fill="#6c757d" stroke={INK} strokeWidth={4.5} />
        {/* Dashed white road stripes rushing past */}
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={i * 240 - scrollRoad - 120} y={910} width={120} height={18} rx={6} fill="#ffffff" opacity={0.85} />
        ))}
        {/* Speed lines */}
        {[340, 480, 620].map((sy, idx) => (
          <line
            key={sy}
            x1={((t * 1100 + idx * 520) % (W + 400)) - 200}
            y1={sy}
            x2={((t * 1100 + idx * 520) % (W + 400)) - 40}
            y2={sy}
            stroke="#ffffff"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.42}
          />
        ))}
        {/* Hero 2-Seater Motorbike BACK Layer with spinning wheels (front yếm xe renders in UrbanForegroundLayer!) */}
        <HeroMotorbikeBack x={965} y={815 + bounce} color="#00b14f" wheelSpin={(frame * 32) % 360} />
      </g>
    );
  }

  if (env === "vn_sep_k_office") {
    const cityPulse = 0.78 + Math.sin(t * 3.5) * 0.22;
    return (
      <g>
        <defs>
          <linearGradient id="sepKSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090c18" />
            <stop offset="65%" stopColor="#161f38" />
            <stop offset="100%" stopColor="#262c4a" />
          </linearGradient>
        </defs>
        {/* Floor-to-ceiling Penthouse Night Skyline */}
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#sepKSky)" />
        {/* Distant Saigon/Hanoi Night Skyline Silhouette */}
        {[80, 240, 410, 560, 740, 960, 1140, 1340, 1520, 1700].map((bx, i) => (
          <g key={bx}>
            <rect x={bx} y={240 + (i % 4) * 65} width={128} height={540} fill="#101528" stroke="#243054" strokeWidth={2.5} />
            <rect x={bx + 20} y={280 + (i % 4) * 65} width={22} height={18} fill="#ffd166" opacity={cityPulse * 0.7} />
            <rect x={bx + 68} y={325 + (i % 4) * 65} width={22} height={18} fill="#00e5d4" opacity={0.55} />
            <rect x={bx + 36} y={390 + (i % 4) * 65} width={30} height={18} fill="#ff4d6d" opacity={0.6} />
          </g>
        ))}
        {/* Penthouse Window Mullions */}
        {[460, 960, 1460].map((mx) => (
          <rect key={mx} x={mx} y={-200} width={16} height={1020} fill="#0b0e18" />
        ))}
        {/* Polished Dark Marble Floor */}
        <rect x={-300} y={755} width={W + 600} height={560} fill="#161b2c" stroke="#2b3552" strokeWidth={4} />

        {/* Giant Wall Surveillance Monitor Showing Hùng & Tuấn's Faces! */}
        <g transform="translate(610, 170)">
          <rect x={-14} y={-14} width={728} height={358} rx={18} fill="#0b0e18" stroke="#e63946" strokeWidth={5} />
          <rect x={0} y={0} width={700} height={330} rx={10} fill="#111b2e" />
          {/* Left Camera Box: Green Helmet Portrait */}
          <rect x={28} y={48} width={306} height={240} rx={8} fill="#192842" stroke="#00b14f" strokeWidth={3} />
          <circle cx={181} cy={166} r={54} fill="#ffd2ae" stroke={INK} strokeWidth={3.5} />
          <circle cx={162} cy={168} r={7} fill={INK} />
          <circle cx={200} cy={168} r={7} fill={INK} />
          <line x1={152} y1={154} x2={172} y2={158} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={190} y1={158} x2={210} y2={154} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M 168 192 Q 181 200 194 192" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 122 142 C 122 94 240 94 240 142 Z" fill="#00b14f" stroke={INK} strokeWidth={3.5} />
          <rect x={172} y={106} width={18} height={34} fill="#ffffff" />
          <text x={181} y={268} textAnchor="middle" fill="#7dffb3" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
            MỤC TIÊU #1: XANH LÁ
          </text>
          {/* Right Camera Box: Cyan Helmet Portrait */}
          <rect x={366} y={48} width={306} height={240} rx={8} fill="#192842" stroke="#00c4b4" strokeWidth={3} />
          <circle cx={519} cy={166} r={54} fill="#f7c49e" stroke={INK} strokeWidth={3.5} />
          <circle cx={500} cy={168} r={7} fill={INK} />
          <circle cx={538} cy={168} r={7} fill={INK} />
          <line x1={490} y1={156} x2={510} y2={156} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={528} y1={156} x2={548} y2={156} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M 508 192 Q 520 198 532 190" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 460 142 C 460 94 578 94 578 142 Z" fill="#00c4b4" stroke={INK} strokeWidth={3.5} />
          <rect x={510} y={106} width={18} height={34} fill="#ffffff" />
          <text x={519} y={268} textAnchor="middle" fill="#72efdd" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
            MỤC TIÊU #2: XANH NGỌC
          </text>
          {/* Red REC Header */}
          <circle cx={34} cy={24} r={7} fill="#ff4d6d" opacity={Math.sin(t * 7) > 0 ? 1 : 0.25} />
          <text x={52} y={31} fill="#ff8fa3" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={20} letterSpacing={2}>
            CAM AN NINH • HẺM CẦM ĐỒ 24/7
          </text>
        </g>

        {/* Executive Desk & Leather Boss Chair */}
        <g transform="translate(810, 725)">
          <rect x={-110} y={36} width={520} height={150} rx={12} fill="#1f2538" stroke="#090c14" strokeWidth={5} />
          <rect x={-130} y={16} width={560} height={26} rx={6} fill="#313b59" stroke="#090c14" strokeWidth={4} />
        </g>
      </g>
    );
  }

  if (env === "vn_sidewalk_trada") {
    const leafSway = Math.sin(t * 1.8) * 6;
    const cloudDrift = ((t * 16) % 1400) - 200;
    const distantBikeX = ((t * 145) % (W + 460)) - 230;
    const megaphonePulse = Math.sin(t * 5) > 0.25 ? 0.55 : 0.0;
    return (
      <g>
        <defs>
          <linearGradient id="vnSunnySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#58b9ff" />
            <stop offset="48%" stopColor="#bfe6ff" />
            <stop offset="82%" stopColor="#ffe8b3" />
            <stop offset="100%" stopColor="#ffd180" />
          </linearGradient>
          <linearGradient id="vnSunRay" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Full-Height Sunny Vietnamese Afternoon Sky */}
        <rect x={-400} y={-450} width={W + 800} height={1160} fill="url(#vnSunnySky)" />

        {/* Stylized Drifting Fluffy Vector Clouds */}
        <g transform={`translate(${cloudDrift}, 0)`} fill="#ffffff" opacity={0.82}>
          <g transform="translate(520, -140)">
            <ellipse cx={0} cy={0} rx={82} ry={28} />
            <ellipse cx={-34} cy={-16} rx={44} ry={26} />
            <ellipse cx={28} cy={-20} rx={52} ry={30} />
          </g>
          <g transform="translate(1060, -60)">
            <ellipse cx={0} cy={0} rx={96} ry={30} />
            <ellipse cx={-40} cy={-18} rx={48} ry={28} />
            <ellipse cx={36} cy={-22} rx={56} ry={32} />
          </g>
          <g transform="translate(1480, -170)">
            <ellipse cx={0} cy={0} rx={70} ry={24} />
            <ellipse cx={16} cy={-14} rx={40} ry={22} />
          </g>
        </g>

        {/* Soft Low-Contrast Distant Hanoi Tube Houses (Nhà Ống) */}
        <g transform={`translate(${-camX * 0.1}, 0)`}>
          {[
            { x: 1080, y: 210, w: 165, h: 480, c: "#f1cfa0" },
            { x: 1245, y: 145, w: 185, h: 545, c: "#f6dfba" },
            { x: 1430, y: 245, w: 160, h: 445, c: "#ebbc85" },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} stroke="#c89e72" strokeWidth={2.5} />
              <rect x={b.x + 26} y={b.y + 46} width={42} height={60} rx={4} fill="#88b09a" opacity={0.55} />
              <rect x={b.x + 92} y={b.y + 46} width={42} height={60} rx={4} fill="#88b09a" opacity={0.55} />
              <rect x={b.x + 26} y={b.y + 146} width={108} height={42} rx={4} fill="#e89a84" opacity={0.35} />
            </g>
          ))}
        </g>

        {/* Asphalt Road & Moving Distant Scooter */}
        <rect x={-400} y={655} width={W + 800} height={85} fill="#8e97a1" />
        <g transform={`translate(${distantBikeX}, 675) scale(0.45)`} opacity={0.78}>
          <ChibiScooter x={0} y={0} color="#ef476f" />
        </g>

        {/* Sidewalk slab extending seamlessly down to y=1650 */}
        <polygon points={`-400,720 ${W + 400},720 ${W + 400},1650 -400,1650`} fill="#e9d8ba" stroke={INK} strokeWidth={4} />
        {/* Sidewalk Curb Lip */}
        <line x1={-400} y1={720} x2={W + 400} y2={720} stroke="#bfaa86" strokeWidth={12} />
        <line x1={-400} y1={720} x2={W + 400} y2={720} stroke={INK} strokeWidth={3.5} />
        {/* Sidewalk Tile Grid */}
        {[785, 865, 955, 1060, 1185, 1330].map((ty) => (
          <line key={ty} x1={-350} y1={ty} x2={W + 350} y2={ty} stroke="#ccb694" strokeWidth={2.8} />
        ))}
        {[240, 440, 640, 840, 1040, 1240, 1440, 1640].map((tx) => (
          <line key={tx} x1={tx} y1={720} x2={tx + (tx - 960) * 0.28} y2={1600} stroke="#ccb694" strokeWidth={2.5} opacity={0.8} />
        ))}

        {/* Iconic Weathered Ochre Yellow Colonial Vietnamese Wall */}
        <g transform={`translate(${-camX * 0.22}, 0)`}>
          <rect x={280} y={70} width={880} height={650} fill="#f2c96b" stroke={INK} strokeWidth={5} />
          {/* Plaster wear patches */}
          <path d="M 330 560 Q 370 530 415 568 Q 395 608 340 598 Z" fill="#d9a84e" opacity={0.55} />
          <path d="M 1010 420 Q 1060 398 1098 448 Q 1052 472 1002 456 Z" fill="#d9a84e" opacity={0.52} />
          {/* Roof cornice & subtle top awning */}
          <rect x={262} y={56} width={916} height={28} rx={6} fill="#c48a3a" stroke={INK} strokeWidth={4.5} />

          {/* Classic Vietnamese Green Louvered Window + Terracotta Flower Box */}
          <g transform="translate(555, 220)">
            <rect x={0} y={0} width={170} height={210} fill="#365c47" stroke={INK} strokeWidth={4.5} />
            <rect x={14} y={14} width={64} height={182} fill="#4b8564" stroke={INK} strokeWidth={3.5} />
            <rect x={92} y={14} width={64} height={182} fill="#4b8564" stroke={INK} strokeWidth={3.5} />
            {[38, 66, 94, 122, 150, 178].map((ly) => (
              <g key={ly} stroke="#2a4a38" strokeWidth={3}>
                <line x1={22} y1={ly} x2={70} y2={ly} />
                <line x1={100} y1={ly} x2={148} y2={ly} />
              </g>
            ))}
            <rect x={-14} y={-20} width={198} height={22} rx={4} fill="#d9a84e" stroke={INK} strokeWidth={4} />
            {/* Small terracotta flower box on sill */}
            <rect x={18} y={208} width={134} height={26} rx={5} fill="#c96a4a" stroke={INK} strokeWidth={3.5} />
            <circle cx={48} cy={204} r={14} fill="#4caf50" stroke={INK} strokeWidth={2.5} />
            <circle cx={85} cy={198} r={16} fill="#66bb6a" stroke={INK} strokeWidth={2.5} />
            <circle cx={122} cy={204} r={14} fill="#4caf50" stroke={INK} strokeWidth={2.5} />
            <circle cx={58} cy={198} r={5} fill="#ffd166" />
            <circle cx={102} cy={194} r={5} fill="#ef476f" />
          </g>

          {/* Striped Awning + Bold Red & Cream "TRÀ ĐÁ" Signboard */}
          <g transform="translate(805, 195)">
            <polygon points="-24,-10 326,-10 348,54 -48,54" fill="#00a896" stroke={INK} strokeWidth={4.5} />
            {[-6, 68, 142, 216, 286].map((ax) => (
              <polygon key={ax} points={`${ax},-10 ${ax + 34},-10 ${ax + 44},54 ${ax + 10},54`} fill="#f4f8f7" opacity={0.86} />
            ))}
            <rect x={0} y={76} width={300} height={106} rx={12} fill="#fff4d2" stroke="#c1121f" strokeWidth={7} />
            <text
              x={150}
              y={149}
              textAnchor="middle"
              fill="#c1121f"
              fontFamily='"Segoe UI", "Arial", sans-serif'
              fontWeight={900}
              fontSize={58}
              letterSpacing={2}
            >
              TRÀ ĐÁ
            </text>
            {/* Sidewalk Chalkboard Menu + WiFi Easter Egg (world y=387..441, clear of Cô Mai's bun!) */}
            <rect x={8} y={192} width={284} height={54} rx={7} fill="#1f3a2e" stroke="#8c5a32" strokeWidth={4} />
            <text x={150} y={215} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={14}>
              TRÀ ĐÁ 5K • HƯỚNG DƯƠNG 10K
            </text>
            <text x={150} y={236} textAnchor="middle" fill="#a8f9e0" fontFamily='"Segoe UI", sans-serif' fontWeight={800} fontSize={13}>
              PASS WIFI: PICKLEBALLXOM9
            </text>
          </g>

          {/* Parked Emerald & Cyan Chibi Scooters behind sidewalk line */}
          <g transform="translate(1070, 668) scale(0.86)">
            <ChibiScooter x={0} y={0} color="#00b14f" />
          </g>
          <g transform="translate(1228, 678) scale(0.86)">
            <ChibiScooter x={0} y={0} color="#00c4b4" />
          </g>

          {/* Concrete Utility Pole at x=1285 (cleanly INSIDE 9:16 safe corridor!) + Iconic Dual Loa Phường */}
          <g transform="translate(1285, 50)">
            <rect x={-20} y={0} width={40} height={685} fill="#b8b5ad" stroke={INK} strokeWidth={4.5} />
            <rect x={-44} y={62} width={88} height={14} rx={4} fill="#8d8b84" stroke={INK} strokeWidth={3.5} />
            {/* Iconic Dual Vietnamese Megaphone Loa Phường */}
            <g transform="translate(0, 128)">
              <polygon points="-14,-8 -52,-30 -52,22 -14,6" fill="#e9ecef" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
              <ellipse cx={-52} cy={-4} rx={8} ry={26} fill="#ced4da" stroke={INK} strokeWidth={3} />
              <polygon points="14,-8 52,-30 52,22 14,6" fill="#e9ecef" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
              <ellipse cx={52} cy={-4} rx={8} ry={26} fill="#ced4da" stroke={INK} strokeWidth={3} />
              {/* Subtle pulsing sound arc */}
              <path d="M 66 -18 Q 80 -4 66 10" fill="none" stroke="#ff6b35" strokeWidth={3.5} strokeLinecap="round" opacity={megaphonePulse} />
              <path d="M -66 -18 Q -80 -4 -66 10" fill="none" stroke="#ff6b35" strokeWidth={3.5} strokeLinecap="round" opacity={megaphonePulse} />
            </g>
            {/* Electric meter box */}
            <rect x={-26} y={248} width={52} height={64} rx={6} fill="#ced4da" stroke={INK} strokeWidth={3.5} />
            <rect x={-14} y={260} width={28} height={20} rx={3} fill="#495057" />
            {/* Street Flyers */}
            <g transform="translate(0, 382) rotate(-3)">
              <rect x={-34} y={-26} width={68} height={52} rx={3} fill="#ffe156" stroke={INK} strokeWidth={2.5} />
              <rect x={-32} y={-24} width={64} height={11} fill="#e63946" />
              <text x={0} y={1} textAnchor="middle" fill="#1e1613" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={9.5}>
                PICKLEBALL
              </text>
              <text x={0} y={15} textAnchor="middle" fill="#1e1613" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={9.5}>
                XÓM 9
              </text>
            </g>
            <g transform="translate(0, 444) rotate(3)">
              <rect x={-34} y={-24} width={68} height={48} rx={3} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
              <rect x={-32} y={-22} width={64} height={10} fill="#1d3557" />
              <text x={0} y={2} textAnchor="middle" fill="#1d3557" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={9.5}>
                BỐC SÍT RỊT
              </text>
              <text x={0} y={15} textAnchor="middle" fill="#c1121f" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={9.5}>
                TRÀ ĐÁ 9
              </text>
            </g>
          </g>
          {/* Gracefully Drooping Overhead Power Lines */}
          <g fill="none" stroke={INK} strokeWidth={3.2} opacity={0.86}>
            <path d="M 220 45 Q 760 155 1285 112 Q 1580 148 1960 80" />
            <path d="M 220 82 Q 790 198 1285 130 Q 1590 185 1960 120" />
            <path d="M 220 118 Q 810 175 1285 148 Q 1600 170 1960 152" />
            <circle cx={1276} cy={176} r={19} strokeWidth={2.8} />
            <circle cx={1280} cy={178} r={13} strokeWidth={2.4} />
          </g>
        </g>

        {/* Lush Left Banyan Tree Trunk & Multi-Tone Swaying Canopy */}
        <g transform={`translate(${-camX * 0.28}, 0)`}>
          <path
            d="M 380 730 C 415 560 420 350 405 110 L 535 90 C 520 340 538 560 595 730 Z"
            fill="#8c5a32"
            stroke={INK}
            strokeWidth={5}
          />
          <path d="M 455 240 Q 465 450 448 670" fill="none" stroke="#633c1e" strokeWidth={4.5} strokeLinecap="round" />
          <g transform={`translate(${leafSway}, 0)`}>
            <circle cx={435} cy={35} r={168} fill="#388e3c" stroke={INK} strokeWidth={5} />
            <circle cx={600} cy={-10} r={138} fill="#4caf50" stroke={INK} strokeWidth={5} />
            <circle cx={730} cy={-55} r={108} fill="#66bb6a" stroke={INK} strokeWidth={5} />
            <circle cx={520} cy={100} r={96} fill="#66bb6a" stroke={INK} strokeWidth={4.5} />
          </g>
        </g>

        {/* 4 Gently Drifting Golden Banyan Leaves (kept on left canopy corridor clear of TRÀ ĐÁ chalkboard!) */}
        {[0, 1, 2, 3].map((li) => {
          const lp = ((t * (0.14 + li * 0.03) + li * 0.27) % 1);
          const lx = 480 + li * 82 + Math.sin(t * 2.4 + li * 2) * 28;
          const ly = 40 + lp * 760;
          return (
            <ellipse
              key={li}
              cx={lx}
              cy={ly}
              rx={11}
              ry={5.5}
              fill={li % 2 === 0 ? "#ffd166" : "#a3d977"}
              stroke={INK}
              strokeWidth={1.8}
              opacity={Math.sin(lp * Math.PI) * 0.9}
              transform={`rotate(${(t * 70 + li * 60) % 360} ${lx} ${ly})`}
            />
          );
        })}

        {/* Warm Diagonal Afternoon Sunbeam */}
        <polygon points="1050,-260 1580,-260 920,980 420,980" fill="url(#vnSunRay)" pointerEvents="none" />
      </g>
    );
  }

  if (env === "vn_phong_tro_scam") {
    const fanAngle = (frame * 24) % 360;
    const steam = Math.sin(t * 4) * 5;
    return (
      <g>
        {/* Cracked Mint-Green Boarding Room Walls */}
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#bfe3d7" />
        {/* Back wall perspective corner */}
        <polygon points={`-100,-100 1280,-100 1280,760 -100,760`} fill="#c8ebe0" stroke={INK} strokeWidth={4} />
        <polygon points={`1280,-100 ${W + 100},-100 ${W + 100},880 1280,760`} fill="#a3d1c2" stroke={INK} strokeWidth={4} />

        {/* Retro Vietnamese Floral Tile Floor (Gạch Bông) */}
        <polygon points={`-100,760 1280,760 ${W + 100},880 ${W + 100},${H + 100} -100,${H + 100}`} fill="#efe7d3" stroke={INK} strokeWidth={4.5} />
        {[815, 895, 985].map((fy) => (
          <line key={fy} x1={-100} y1={fy} x2={W + 100} y2={fy} stroke="#c8bda3" strokeWidth={3} />
        ))}
        {[80, 260, 440, 620, 800, 980, 1160, 1340, 1520, 1700].map((fx) => (
          <g key={fx}>
            <line x1={fx} y1={760} x2={fx - 120} y2={H + 80} stroke="#c8bda3" strokeWidth={2.8} />
            <circle cx={fx - 25} cy={855} r={14} fill="none" stroke="#6aa08f" strokeWidth={3} opacity={0.6} />
            <circle cx={fx - 25} cy={855} r={5} fill="#d98a4e" opacity={0.6} />
          </g>
        ))}

        {/* Wall Cracks */}
        <path d="M 160 320 L 210 360 L 195 405 L 240 445" fill="none" stroke="#7da89a" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M 980 260 L 1030 295 L 1015 330" fill="none" stroke="#7da89a" strokeWidth={3.5} strokeLinecap="round" />

        {/* Fluorescent Tube Lamp (Đèn tuýp — clear of top-left scene badge!) */}
        <g transform="translate(620, 128)">
          <ellipse cx={180} cy={30} rx={300} ry={95} fill="rgba(255, 255, 240, 0.42)" />
          <rect x={0} y={0} width={360} height={24} rx={8} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <rect x={-14} y={-4} width={22} height={32} rx={4} fill="#8d99ae" stroke={INK} strokeWidth={3.5} />
          <rect x={352} y={-4} width={22} height={32} rx={4} fill="#8d99ae" stroke={INK} strokeWidth={3.5} />
        </g>

        {/* Vietnamese Red Wall Calendar (Lịch Bloc) */}
        <g transform="translate(420, 250)">
          <rect x={0} y={0} width={92} height={134} rx={8} fill="#d62828" stroke={INK} strokeWidth={4} />
          <rect x={12} y={56} width={68} height={66} rx={4} fill="#fffdf5" stroke={INK} strokeWidth={3} />
          <text x={46} y={38} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={22}>
            TẾT
          </text>
          <text x={46} y={106} textAnchor="middle" fill="#d62828" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={42}>
            19
          </text>
        </g>

        {/* Spinning Vietnamese Wall Fan (Quạt Treo Tường Senko) */}
        <g transform="translate(1110, 250)">
          <rect x={-18} y={65} width={36} height={74} rx={10} fill="#4d7ea8" stroke={INK} strokeWidth={4} />
          <line x1={-6} y1={139} x2={-6} y2={195} stroke={INK} strokeWidth={3} />
          <line x1={8} y1={139} x2={8} y2={182} stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={0} r={88} fill="rgba(220, 242, 250, 0.45)" stroke={INK} strokeWidth={4.5} />
          {/* Spinning 3-blade fan rotor */}
          <g transform={`rotate(${fanAngle})`}>
            {[0, 120, 240].map((a) => (
              <ellipse key={a} cx={0} cy={-44} rx={18} ry={36} fill="#3a86ff" opacity={0.85} transform={`rotate(${a})`} />
            ))}
          </g>
          <circle cx={0} cy={0} r={88} fill="none" stroke="#5c6b73" strokeWidth={3} strokeDasharray="8 8" />
          <circle cx={0} cy={0} r={16} fill="#ffffff" stroke={INK} strokeWidth={3.8} />
        </g>

        {/* Folded Mattress Against Left Wall */}
        <g transform="translate(150, 520)">
          <rect x={0} y={0} width={190} height={260} rx={22} fill="#f4ecd8" stroke={INK} strokeWidth={4.5} />
          <rect x={54} y={0} width={136} height={260} rx={18} fill="#e6dcc3" stroke={INK} strokeWidth={4} />
          <path d="M 18 -10 Q 95 -28 175 -8 L 165 110 L 12 105 Z" fill="#d96c5a" stroke={INK} strokeWidth={4} />
          <line x1={18} y1={35} x2={170} y2={35} stroke="#f4d35e" strokeWidth={5} />
          <line x1={16} y1={72} x2={166} y2={72} stroke="#2a9d8f" strokeWidth={5} />
        </g>

        {/* Low Wooden Desk + Steaming Cup Noodles */}
        <g transform="translate(1240, 740)">
          <rect x={-16} y={40} width={22} height={115} fill="#8d5a34" stroke={INK} strokeWidth={4} />
          <rect x={250} y={40} width={22} height={115} fill="#8d5a34" stroke={INK} strokeWidth={4} />
          <polygon points="-36,12 292,12 270,56 -14,56" fill="#c78b52" stroke={INK} strokeWidth={4.5} />
          {/* Cup Noodles */}
          <g transform="translate(120, -45)">
            <polygon points="-32,0 32,0 24,62 -24,62" fill="#fff3e0" stroke={INK} strokeWidth={4} />
            <polygon points="-30,14 30,14 27,42 -27,42" fill="#e63946" />
            <rect x={-14} y={20} width={28} height={14} rx={4} fill="#ffd166" />
            <line x1={-12} y1={4} x2={-24} y2={-42} stroke="#8d5a34" strokeWidth={5} strokeLinecap="round" />
            <line x1={2} y1={4} x2={-6} y2={-44} stroke="#8d5a34" strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${-8 + steam} -12 Q ${4 - steam} -36 ${-4 + steam} -58`} fill="none" stroke="#ffffff" strokeWidth={4.5} strokeLinecap="round" opacity={0.75} />
          </g>
        </g>

        {/* Floating Red Debt Alert Graphic Icon (Story Context!) */}
        <g transform={`translate(930, ${380 + Math.sin(t * 5) * 10})`}>
          <rect x={-140} y={-44} width={280} height={88} rx={16} fill="#e63946" stroke={INK} strokeWidth={5} />
          <text x={0} y={14} textAnchor="middle" fill="#fff7d6" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={38}>
            NỢ QUÁ HẠN!
          </text>
        </g>
      </g>
    );
  }

  if (env === "vn_xuong_lua_ga") {
    return (
      <g>
        {/* Hot Messy Corrugated Iron Sheet Room (Nhà Xưởng Tôn) */}
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#b87d4b" />
        {Array.from({ length: 28 }).map((_, i) => (
          <rect key={i} x={i * 74 - 40} y={-80} width={38} height={860} fill="#a36b3d" opacity={0.55} />
        ))}
        {/* Concrete workshop floor */}
        <rect x={-100} y={760} width={W + 200} height={H - 660} fill="#c49a6c" stroke={INK} strokeWidth={5} />

        {/* Left & Right Phone-Farm Racks (Dàn hàng chục điện thoại cày view/seeding!) */}
        {[80, 1460].map((rx, rackIdx) => (
          <g key={rackIdx} transform={`translate(${rx}, 180)`}>
            <rect x={0} y={0} width={360} height={580} fill="none" stroke="#363945" strokeWidth={10} />
            {[120, 260, 400, 520].map((sy, rowIdx) => (
              <g key={sy}>
                <line x1={0} y1={sy} x2={360} y2={sy} stroke="#363945" strokeWidth={8} />
                {[30, 108, 186, 264].map((px, colIdx) => {
                  const glow = ((frame + rowIdx * 7 + colIdx * 11 + rackIdx * 5) % 24) < 12;
                  return (
                    <g key={px} transform={`translate(${px}, ${sy - 96})`}>
                      <rect x={0} y={0} width={54} height={90} rx={8} fill="#1f242d" stroke={INK} strokeWidth={3.5} />
                      <rect x={6} y={8} width={42} height={72} rx={4} fill={glow ? "#72efdd" : "#4cc9f0"} />
                      <line x1={12} y1={24} x2={42} y2={24} stroke="#ffffff" strokeWidth={4} />
                      <line x1={12} y1={38} x2={34} y2={38} stroke="#ffffff" strokeWidth={3} />
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        ))}

        {/* Taped-Up Fake Luxury Skyscraper & Supercar Backdrop (Cà khịa "Chủ Tịch") */}
        <g transform="translate(560, 95)">
          {/* Metal frame stand */}
          <line x1={-24} y1={0} x2={824} y2={0} stroke="#2b2d42" strokeWidth={12} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={710} stroke="#2b2d42" strokeWidth={10} />
          <line x1={800} y1={0} x2={800} y2={710} stroke="#2b2d42" strokeWidth={10} />

          {/* Printed Fake Poster Backdrop — drops crumpled onto the floor when scene.backdrop_fallen is true! */}
          {scene.backdrop_fallen ? (
            <g>
              {/* Exposed bare corrugated metal wall behind fallen backdrop! */}
              <text x={400} y={260} textAnchor="middle" fill="#6b3e1b" opacity={0.55} fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={44}>
                XƯỞNG TÔN HẺM 12
              </text>
              {/* Fallen crumpled fake backdrop lying flat on floor */}
              <polygon
                points="30,655 760,645 795,725 -15,725"
                fill="#ffbe76"
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <polygon points="160,670 310,665 325,710 140,710" fill="#e63946" opacity={0.85} />
              <polygon points="480,668 625,662 645,708 465,708" fill="#ffb703" opacity={0.85} />
            </g>
          ) : (
            <g>
              <defs>
                <linearGradient id="fakePosterSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffe5b4" />
                  <stop offset="65%" stopColor="#ffbe76" />
                  <stop offset="100%" stopColor="#f0932b" />
                </linearGradient>
              </defs>
              <rect x={24} y={14} width={752} height={630} fill="url(#fakePosterSky)" stroke={INK} strokeWidth={5} />
              {/* Fake Skyscrapers with crisp window grids */}
              {[
                { x: 75, y: 120, w: 112, h: 380, c: "#546e7a" },
                { x: 205, y: 65, w: 138, h: 435, c: "#455a64" },
                { x: 540, y: 85, w: 145, h: 415, c: "#546e7a" },
                { x: 690, y: 185, w: 72, h: 315, c: "#37474f" },
              ].map((b, bi) => (
                <g key={bi}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} stroke={INK} strokeWidth={3.5} />
                  {[0, 1, 2, 3, 4, 5].map((r) =>
                    [0, 1, 2].map((c) => {
                      const wx = b.x + 14 + c * ((b.w - 28) / 3);
                      const wy = b.y + 22 + r * 52;
                      if (wy > b.y + b.h - 40) return null;
                      return <rect key={`${r}-${c}`} x={wx} y={wy} width={18} height={28} rx={2} fill="#ffe082" opacity={0.85} />;
                    }),
                  )}
                </g>
              ))}
              {/* Fake Luxury Red & Yellow Supercars */}
              <g transform="translate(58, 505)">
                <path d="M 0 60 L 28 24 L 66 2 L 152 2 L 194 26 L 216 60 Z" fill="#e63946" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                <polygon points="72,10 144,10 166,28 52,28" fill="#8ecae6" stroke={INK} strokeWidth={3} />
                <circle cx={48} cy={62} r={22} fill="#222" stroke={INK} strokeWidth={4} />
                <circle cx={48} cy={62} r={10} fill="#dee2e6" />
                <circle cx={166} cy={62} r={22} fill="#222" stroke={INK} strokeWidth={4} />
                <circle cx={166} cy={62} r={10} fill="#dee2e6" />
              </g>
              <g transform="translate(520, 505)">
                <path d="M 0 60 L 24 26 L 66 2 L 152 2 L 188 24 L 216 60 Z" fill="#ffb703" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                <polygon points="70,10 144,10 162,28 50,28" fill="#8ecae6" stroke={INK} strokeWidth={3} />
                <circle cx={48} cy={62} r={22} fill="#222" stroke={INK} strokeWidth={4} />
                <circle cx={48} cy={62} r={10} fill="#dee2e6" />
                <circle cx={166} cy={62} r={22} fill="#222" stroke={INK} strokeWidth={4} />
                <circle cx={166} cy={62} r={10} fill="#dee2e6" />
              </g>
              {/* Paper wrinkle lines on taped backdrop */}
              <path d="M 350 40 Q 370 180 340 310" fill="none" stroke="rgba(120,70,20,0.18)" strokeWidth={4} />
              <path d="M 480 420 Q 510 510 470 610" fill="none" stroke="rgba(120,70,20,0.18)" strokeWidth={4} />

              {/* Masking Tape holding up the fake backdrop! */}
              <rect x={36} y={-8} width={34} height={58} rx={3} fill="#fff3c4" stroke={INK} strokeWidth={3} transform="rotate(-14 53 20)" />
              <rect x={730} y={-8} width={34} height={58} rx={3} fill="#fff3c4" stroke={INK} strokeWidth={3} transform="rotate(12 747 20)" />
            </g>
          )}

          {/* "LIVE" Badge */}
          <g transform="translate(596, 36)">
            <rect x={0} y={0} width={150} height={48} rx={12} fill="#e63946" stroke={INK} strokeWidth={4} />
            <circle cx={28} cy={24} r={9} fill="#ffffff" opacity={Math.sin(t * 8) > 0 ? 1 : 0.35} />
            <text x={88} y={35} textAnchor="middle" fill="#ffffff" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={28}>
              LIVE
            </text>
          </g>
        </g>
      </g>
    );
  }

  // Default / Night: vn_alley_camdo_night (Warm vibrant twilight neon — ZERO horror gloom!)
  const neonPulse = 0.86 + Math.sin(t * 7.5) * 0.14;
  return (
    <g>
      <defs>
        <linearGradient id="vnWarmNightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b1e4a" />
          <stop offset="55%" stopColor="#56346e" />
          <stop offset="100%" stopColor="#a04b6d" />
        </linearGradient>
        <radialGradient id="streetLampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd166" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Warm Twilight Purple Sky */}
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#vnWarmNightSky)" />

      {/* Warm Streetlamp Halo */}
      <circle cx={420} cy={175} r={240} fill="url(#streetLampGlow)" />

      {/* Left & Right Vietnamese Alley Shophouses + Distant Alley Depth */}
      <g transform={`translate(${-camX * 0.2}, 0)`}>
        {/* Distant Hanoi/Saigon Alley Houses for depth */}
        {[
          { x: 430, y: 290, w: 120, h: 450, c: "#493459" },
          { x: 550, y: 220, w: 140, h: 520, c: "#583c63" },
          { x: 690, y: 310, w: 130, h: 430, c: "#4a3357" },
          { x: 810, y: 250, w: 120, h: 490, c: "#5d4166" },
        ].map((h, i) => (
          <g key={i}>
            <rect x={h.x} y={h.y} width={h.w} height={h.h} fill={h.c} stroke={INK} strokeWidth={3} />
            <rect x={h.x + 24} y={h.y + 44} width={34} height={42} rx={3} fill="#ffd166" opacity={0.7} />
            <rect x={h.x + 68} y={h.y + 44} width={28} height={42} rx={3} fill="#00e5d4" opacity={0.45} />
            <rect x={h.x + 20} y={h.y + 240} width={h.w - 40} height={28} rx={4} fill={i % 2 === 0 ? "#ff5c8a" : "#00c4b4"} opacity={0.75} />
          </g>
        ))}

        {/* Left building */}
        <rect x={-40} y={120} width={420} height={630} fill="#5e455c" stroke={INK} strokeWidth={4.5} />
        <rect x={40} y={240} width={160} height={130} rx={6} fill="#ffb703" opacity={0.8} stroke={INK} strokeWidth={4} />
        {/* Rolling metal shutter */}
        <rect x={10} y={440} width={280} height={310} fill="#786878" stroke={INK} strokeWidth={4.5} />
        {[485, 530, 575, 620, 665, 710].map((sy) => (
          <line key={sy} x1={12} y1={sy} x2={288} y2={sy} stroke="#4f4350" strokeWidth={3.5} />
        ))}

        {/* Right Shophouse Block ("CẦM ĐỒ 24/7" + "PHỞ" + "Chuồng Cọp" Balcony) */}
        <rect x={920} y={60} width={1040} height={700} fill="#735362" stroke={INK} strokeWidth={5} />
        {/* Upstairs Warm Glow + Metal Security Cage ("Chuồng Cọp") */}
        <rect x={1040} y={120} width={320} height={190} fill="#ffbe55" stroke={INK} strokeWidth={4.5} />
        <g stroke={INK} strokeWidth={4}>
          {[1080, 1120, 1160, 1200, 1240, 1280, 1320].map((cx) => (
            <line key={cx} x1={cx} y1={120} x2={cx} y2={310} />
          ))}
          {[170, 220, 270].map((cy) => (
            <line key={cy} x1={1040} y1={cy} x2={1360} y2={cy} />
          ))}
        </g>

        {/* Glowing Bold Neon Sign: CẦM ĐỒ 24/7 (positioned cleanly inside 9:16 safe corridor too!) */}
        <g transform="translate(1070, 320)" opacity={neonPulse}>
          <rect x={-16} y={-16} width={540} height={148} rx={22} fill="rgba(255, 59, 92, 0.35)" />
          <rect x={0} y={0} width={508} height={116} rx={16} fill="#e63946" stroke="#fff3b0" strokeWidth={6} />
          <text
            x={254}
            y={79}
            textAnchor="middle"
            fill="#fff8d6"
            fontFamily='"Segoe UI", "Arial", sans-serif'
            fontWeight={900}
            fontSize={58}
            letterSpacing={2}
          >
            CẦM ĐỒ 24/7
          </text>
        </g>

        {/* Pawn Shop Warm Lit Interior Entrance */}
        <rect x={1250} y={475} width={490} height={285} fill="#ffd99a" stroke={INK} strokeWidth={4.5} />
        <rect x={1250} y={475} width={490} height={54} fill="#8d99ae" stroke={INK} strokeWidth={4} />

        {/* Little "PHỞ" Cart Next Door */}
        <g transform="translate(960, 520)">
          <rect x={0} y={0} width={160} height={140} fill="#ffe5a3" stroke={INK} strokeWidth={4} />
          <rect x={0} y={140} width={160} height={100} fill="#e9ecef" stroke={INK} strokeWidth={4} />
          <text x={80} y={208} textAnchor="middle" fill="#c1121f" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={44}>
            PHỞ
          </text>
        </g>

        {/* Streetlamp Pole & Tangled Overhead Wires */}
        <rect x={280} y={110} width={22} height={660} fill="#3c3744" stroke={INK} strokeWidth={4} />
        <path d="M 290 150 Q 350 115 430 175" fill="none" stroke="#3c3744" strokeWidth={12} strokeLinecap="round" />
        <ellipse cx={426} cy={180} rx={22} ry={10} fill="#fff3b0" stroke={INK} strokeWidth={3.5} />
        <g fill="none" stroke={INK} strokeWidth={3.5}>
          <path d="M -80 180 Q 450 260 1040 160 Q 1500 220 2020 140" />
          <path d="M -80 215 Q 520 295 1040 190 Q 1520 260 2020 185" />
        </g>
      </g>

      {/* Wet Neon-Reflective Alley Asphalt & Sidewalk */}
      <rect x={-100} y={740} width={W + 200} height={H - 640} fill="#3b334f" stroke={INK} strokeWidth={4.5} />
      {/* Colorful neon puddle reflections */}
      <ellipse cx={1420} cy={920} rx={240} ry={34} fill="#ff4d6d" opacity={0.38} />
      <ellipse cx={1080} cy={955} rx={170} ry={26} fill="#ffd166" opacity={0.34} />
      <ellipse cx={540} cy={940} rx={190} ry={28} fill="#00e5d4" opacity={0.32} />

      {/* Parked Emerald Green Chibi Scooter on Left (scaled cleanly with cyan helmet on mirror!) */}
      <g transform="translate(230, 815) scale(1.2)">
        <ChibiScooter x={0} y={0} color="#00b14f" />
        <path d="M 10 -82 A 18 16 0 1 1 46 -82 Z" fill="#00c4b4" stroke={INK} strokeWidth={3.5} />
        <rect x={24} y={-97} width={8} height={15} fill="#ffffff" />
      </g>
      <PlasticStool x={1010} y={810} color="#e63946" w={62} h={58} />
      <PlasticStool x={1095} y={810} color="#e63946" w={62} h={58} />
    </g>
  );
};

export const UrbanMidgroundLayer: React.FC<{ scene: SceneSpec; W: number; H: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = scene.environment || "vn_sidewalk_trada";

  if (env === "vn_sidewalk_trada" && !scene.hide_tea_table) {
    // Low Blue Sidewalk Plastic Table sitting cleanly on floor y=923 (805 + 118 = 923)
    // Placed in MIDGROUND so Cô Mai stands naturally BEHIND it while Hùng & Tuấn flank it!
    const puff = (t * 0.72) % 1;
    return (
      <g transform="translate(960, 805)">
        <PlasticStool x={0} y={0} color="#219ebc" w={184} h={114} />
        {/* Clear glass iced-tea pitcher with amber tea & ice cubes */}
        <g transform="translate(-32, -56)">
          <rect x={-22} y={0} width={44} height={54} rx={7} fill="#f4a236" stroke={INK} strokeWidth={3.6} />
          <rect x={-20} y={2} width={40} height={14} rx={4} fill="#fffdf5" opacity={0.45} />
          <path d="M 22 10 Q 38 14 36 32 Q 34 44 22 42" fill="none" stroke={INK} strokeWidth={4} />
          <rect x={-13} y={12} width={10} height={10} rx={2} fill="#fffdf2" opacity={0.85} transform="rotate(14 -8 17)" />
          <rect x={3} y={16} width={9} height={9} rx={2} fill="#fffdf2" opacity={0.8} transform="rotate(-12 7 20)" />
        </g>
        {/* 2 Small Iced Tea Glasses */}
        {[-68, 12].map((gx) => (
          <g key={gx} transform={`translate(${gx}, -26)`}>
            <polygon points="-10,0 10,0 8,24 -8,24" fill="#f4a236" stroke={INK} strokeWidth={2.8} />
            <rect x={-5} y={4} width={6} height={6} rx={1.5} fill="#fffdf2" opacity={0.85} />
          </g>
        ))}
        {/* Clear Sunflower Seeds Jar with Red Lid */}
        <g transform="translate(56, -42)">
          <rect x={-20} y={6} width={40} height={36} rx={8} fill="#fff6e0" stroke={INK} strokeWidth={3.4} />
          <rect x={-16} y={16} width={32} height={22} rx={4} fill="#6c584c" opacity={0.82} />
          <rect x={-22} y={-2} width={44} height={12} rx={4} fill="#e63946" stroke={INK} strokeWidth={3.2} />
        </g>
        {/* Traditional Bamboo Water Pipe (Điếu Cày) leaning cleanly against right table leg */}
        <g transform="translate(96, 56) rotate(-18)">
          <rect x={-10} y={-64} width={20} height={126} rx={7} fill="#c49552" stroke={INK} strokeWidth={3.8} />
          <line x1={-10} y1={-20} x2={10} y2={-20} stroke="#8f6630" strokeWidth={4} />
          <line x1={-10} y1={24} x2={10} y2={24} stroke="#8f6630" strokeWidth={4} />
          <path d="M 9 32 L 32 16 L 38 22 L 11 42 Z" fill="#a87a3d" stroke={INK} strokeWidth={3.4} />
          <g opacity={Math.sin(puff * Math.PI) * 0.62}>
            <circle cx={40 + puff * 14} cy={4 - puff * 26} r={6.5 + puff * 5.5} fill="#ffffff" />
            <circle cx={48 + puff * 20} cy={-8 - puff * 34} r={4.5 + puff * 4.5} fill="#ffffff" />
          </g>
        </g>
      </g>
    );
  }

  if (env === "vn_courtroom" && !scene.hide_tea_table) {
    // Carved mahogany Judge's Bench sitting cleanly on floor y=923 in front of back-depth Thẩm Phán
    return (
      <g transform="translate(960, 805)">
        <ellipse cx={0} cy={120} rx={144} ry={16} fill="rgba(26, 16, 10, 0.34)" />
        {/* Main carved mahogany bench body */}
        <rect x={-130} y={8} width={260} height={110} rx={8} fill="#4a2614" stroke={INK} strokeWidth={4.5} />
        <rect x={-114} y={22} width={228} height={82} rx={5} fill="#5e321c" stroke="#2d160b" strokeWidth={3} />
        {/* Cream marble benchtop */}
        <rect x={-142} y={-4} width={284} height={18} rx={6} fill="#efe7d8" stroke={INK} strokeWidth={4.2} />
        {/* Gold Nameplate: HỘI ĐỒNG XÉT XỬ */}
        <rect x={-100} y={42} width={200} height={40} rx={7} fill="#ffd166" stroke={INK} strokeWidth={3} />
        <text x={0} y={69} textAnchor="middle" fill="#2d160b" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={17}>
          HỘI ĐỒNG XÉT XỬ
        </text>
        {/* Crimson Case File Stack ("HỒ SƠ") on top-left */}
        <g transform="translate(-82, -22)">
          <rect x={-32} y={8} width={64} height={12} rx={2} fill="#fffdf5" stroke={INK} strokeWidth={2.5} />
          <rect x={-30} y={-2} width={64} height={12} rx={2} fill="#9e1b24" stroke={INK} strokeWidth={2.6} />
          <text x={2} y={7.5} textAnchor="middle" fill="#ffd166" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={8.5}>
            HỒ SƠ
          </text>
        </g>
        {/* Wooden Gavel Sounding Block on top-right directly beneath Judge's gavel hand! */}
        <g transform="translate(84, -14)">
          <rect x={-24} y={0} width={48} height={12} rx={4} fill="#6e3211" stroke={INK} strokeWidth={3} />
          <rect x={-16} y={-6} width={32} height={8} rx={3} fill="#8b4513" stroke={INK} strokeWidth={2.5} />
        </g>
      </g>
    );
  }

  if (env === "vn_shark_hq_lobby" && !scene.hide_tea_table) {
    // Sleek dark-navy & gold "BÀN TÁI CẤU TRÚC" reception counter sitting cleanly on floor y=923
    return (
      <g transform="translate(960, 805)">
        <ellipse cx={0} cy={120} rx={138} ry={16} fill="rgba(26, 20, 16, 0.28)" />
        <rect x={-124} y={8} width={248} height={110} rx={8} fill="#14213d" stroke={INK} strokeWidth={4.5} />
        <rect x={-136} y={-4} width={272} height={18} rx={6} fill="#e9e2d2" stroke={INK} strokeWidth={4.2} />
        <rect x={-100} y={38} width={200} height={42} rx={8} fill="#ffd166" stroke={INK} strokeWidth={3} />
        <text x={0} y={66} textAnchor="middle" fill="#14213d" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={19}>
          BÀN TÁI CẤU TRÚC
        </text>
        <g transform="translate(-74, -36)">
          <rect x={-30} y={-14} width={60} height={46} rx={5} fill="#d62828" stroke={INK} strokeWidth={3.2} />
          <rect x={-30} y={4} width={60} height={9} fill="#ffd166" stroke={INK} strokeWidth={1.8} />
          <rect x={-5} y={-14} width={10} height={46} fill="#ffd166" stroke={INK} strokeWidth={1.8} />
          <rect x={-26} y={-8} width={52} height={17} rx={3} fill="#fff8dc" />
          <text x={0} y={4} textAnchor="middle" fill="#c1121f" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={9.5}>
            BẾP 45TR
          </text>
        </g>
        <g transform="translate(68, -16)">
          <rect x={-28} y={0} width={56} height={12} rx={2} fill="#fffdf7" stroke={INK} strokeWidth={2.5} />
          <rect x={-24} y={-9} width={56} height={11} rx={2} fill="#fffdf7" stroke={INK} strokeWidth={2.5} />
        </g>
      </g>
    );
  }

  return null;
};

export const UrbanForegroundLayer: React.FC<{ scene: SceneSpec; W: number; H: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = scene.environment || "vn_sidewalk_trada";

  if (env === "vn_ngatu_chieu") {
    return <HeroMotorbikeFront x={945} y={815} color="#00b14f" />;
  }

  if (env === "vn_street_ride") {
    const bounce = Math.sin(t * 22) * 3.5;
    return <HeroMotorbikeFront x={965} y={815 + bounce} color="#00b14f" />;
  }

  if (env === "vn_shark_stage") {
    // Foreground dark auditorium audience silhouettes holding glowing phones (safely below Cá Mập's feet!)
    const phoneGlow = 0.78 + Math.sin(t * 4.5) * 0.22;
    const heads = [470, 565, 650, 745, 845, 960, 1065, 1165, 1265, 1365, 1455];
    const phoneHolders = new Set([1, 3, 6, 8, 9]);
    return (
      <g pointerEvents="none">
        {heads.map((hx, idx) => {
          const hy = 1138 + (idx % 3) * 18;
          const bob = Math.sin(t * 2.1 + idx * 1.1) * 3;
          return (
            <g key={hx} transform={`translate(${hx}, ${hy + bob})`}>
              {/* Shoulders */}
              <ellipse cx={0} cy={56} rx={58} ry={48} fill="#0b132b" />
              {/* Head */}
              <circle cx={0} cy={0} r={34} fill="#0f172a" />
              {/* Raised glowing phone recording the Shark! */}
              {phoneHolders.has(idx) && (
                <g transform={`translate(${idx % 2 === 0 ? 34 : -34}, -36) rotate(${idx % 2 === 0 ? 12 : -12})`}>
                  <rect x={-12} y={-20} width={24} height={40} rx={4} fill="#1e293b" stroke="#090e1c" strokeWidth={2.5} />
                  <rect x={-9} y={-16} width={18} height={32} rx={2} fill={idx % 3 === 0 ? "#ffe18d" : "#72efdd"} opacity={phoneGlow} />
                </g>
              )}
            </g>
          );
        })}
      </g>
    );
  }

  if (env === "vn_xuong_lua_ga") {
    // Foreground Ring-Light & Livestream Phone Tripod shifted far left clear of actors!
    return (
      <g transform="translate(485, 635) scale(0.84)">
        <line x1={0} y1={95} x2={0} y2={420} stroke="#22252e" strokeWidth={12} />
        <line x1={0} y1={310} x2={-95} y2={440} stroke="#22252e" strokeWidth={10} strokeLinecap="round" />
        <line x1={0} y1={310} x2={95} y2={440} stroke="#22252e" strokeWidth={10} strokeLinecap="round" />
        {/* Glowing Ring Light */}
        <circle cx={0} cy={0} r={96} fill="none" stroke="rgba(255, 248, 214, 0.35)" strokeWidth={34} />
        <circle cx={0} cy={0} r={96} fill="none" stroke="#fffdf0" strokeWidth={20} />
        <circle cx={0} cy={0} r={106} fill="none" stroke={INK} strokeWidth={4.5} />
        <circle cx={0} cy={0} r={86} fill="none" stroke={INK} strokeWidth={4.5} />
        {/* Mounted Smartphone */}
        <rect x={-26} y={-44} width={52} height={88} rx={10} fill="#1f242d" stroke={INK} strokeWidth={4.5} />
        <circle cx={-10} cy={-26} r={5} fill="#4cc9f0" />
        <circle cx={6} cy={-26} r={5} fill="#4cc9f0" />
      </g>
    );
  }

  return null;
};
