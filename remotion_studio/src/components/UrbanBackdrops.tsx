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
  return { env, footY: H * 0.83, bgColor: "#fce7b2", topBg: "#6ec6ff", botBg: "#e7d6b8" };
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

export const UrbanBackdropLayer: React.FC<{ scene: SceneSpec; W: number; H: number; camX: number }> = ({
  scene,
  W,
  H,
  camX,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = scene.environment || "vn_sidewalk_trada";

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
          <text x={0} y={-40} textAnchor="middle" fill="#c1121f" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={74}>
            {scene.title_main || "CUỐC XE 0 ĐỒNG"}
          </text>
          <rect x={-320} y={24} width={640} height={68} rx={14} fill="#ffd166" stroke="#1e1613" strokeWidth={5} />
          <text x={0} y={70} textAnchor="middle" fill="#1e1613" fontFamily='"Segoe UI", sans-serif' fontWeight={900} fontSize={38}>
            {scene.title_sub || "◀ 18 TIẾNG TRƯỚC..."}
          </text>
        </g>
      </g>
    );
  }

  if (env === "vn_street_ride") {
    const scrollFar = (t * 210) % 720;
    const scrollRoad = (t * 680) % 240;
    const bounce = Math.sin(t * 22) * 3.5;
    return (
      <g>
        <defs>
          <linearGradient id="rideSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ec6ff" />
            <stop offset="65%" stopColor="#ffe5a3" />
            <stop offset="100%" stopColor="#ffb703" />
          </linearGradient>
        </defs>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#rideSky)" />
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
        {/* Sidewalk + Fast-Moving Asphalt Road */}
        <rect x={-300} y={690} width={W + 600} height={76} fill="#e7d6b8" stroke={INK} strokeWidth={4} />
        <rect x={-300} y={766} width={W + 600} height={H - 500} fill="#6c757d" stroke={INK} strokeWidth={4.5} />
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
    const distantBikeX = ((t * 150) % (W + 420)) - 220;
    return (
      <g>
        <defs>
          <linearGradient id="vnSunnySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ec6ff" />
            <stop offset="55%" stopColor="#ffe5a3" />
            <stop offset="100%" stopColor="#ffd180" />
          </linearGradient>
          <linearGradient id="vnSunRay" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Warm Sunny Afternoon Sky */}
        <rect x={-200} y={-120} width={W + 400} height={H + 240} fill="url(#vnSunnySky)" />

        {/* Far Vietnamese Tube Houses (Nhà Ống) Silhouette */}
        <g transform={`translate(${-camX * 0.12}, 0)`}>
          {[
            { x: 1120, y: 210, w: 170, h: 460, c: "#f4d19b" },
            { x: 1290, y: 140, w: 190, h: 530, c: "#f7e0b5" },
            { x: 1480, y: 250, w: 160, h: 420, c: "#f0b97a" },
            { x: 1640, y: 170, w: 220, h: 500, c: "#f8d89e" },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} stroke="#b68754" strokeWidth={3} />
              <rect x={b.x + 28} y={b.y + 48} width={44} height={64} rx={4} fill="#5c8a72" opacity={0.7} />
              <rect x={b.x + 96} y={b.y + 48} width={44} height={64} rx={4} fill="#5c8a72" opacity={0.7} />
              <rect x={b.x + 28} y={b.y + 150} width={112} height={46} rx={4} fill="#e76f51" opacity={0.45} />
            </g>
          ))}
        </g>

        {/* Road & Patterned Vietnamese Sidewalk */}
        <polygon points={`-200,670 ${W + 200},670 ${W + 200},${H + 100} -200,${H + 100}`} fill="#9aa0a6" />
        {/* Moving distant moped on road */}
        <g transform={`translate(${distantBikeX}, 675) scale(0.45)`} opacity={0.72}>
          <ChibiScooter x={0} y={0} color="#ef476f" />
        </g>
        {/* Sidewalk slab with curb */}
        <polygon points={`-200,720 1560,720 1320,${H + 100} -200,${H + 100}`} fill="#e7d6b8" stroke={INK} strokeWidth={4} />
        {/* Curb edge */}
        <polygon points={`1560,720 1595,720 1355,${H + 100} 1320,${H + 100}`} fill="#c9b491" stroke={INK} strokeWidth={3.5} />
        {/* Sidewalk tile grid lines */}
        {[780, 860, 950, 1040].map((ty) => (
          <line key={ty} x1={-150} y1={ty} x2={1460} y2={ty} stroke="#cbb694" strokeWidth={3} />
        ))}
        {[80, 260, 440, 620, 800, 980, 1160, 1340].map((tx) => (
          <line key={tx} x1={tx} y1={720} x2={tx - 160} y2={H + 60} stroke="#cbb694" strokeWidth={2.8} />
        ))}

        {/* Iconic Weathered Ochre Yellow Colonial Vietnamese Wall */}
        <g transform={`translate(${-camX * 0.25}, 0)`}>
          <rect x={160} y={90} width={1040} height={630} fill="#f2c96b" stroke={INK} strokeWidth={5} />
          {/* Plaster wear patches */}
          <path d="M 210 540 Q 250 510 295 548 Q 275 588 220 578 Z" fill="#d9a84e" opacity={0.55} />
          <path d="M 1020 390 Q 1080 370 1120 420 Q 1070 445 1015 430 Z" fill="#d9a84e" opacity={0.55} />
          {/* Roof cornice & upstairs green railing */}
          <rect x={140} y={76} width={1080} height={28} rx={6} fill="#c48a3a" stroke={INK} strokeWidth={4.5} />
          {/* Classic Vietnamese Green Louvered Window (Cửa chớp xanh) */}
          <g transform="translate(360, 210)">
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
          </g>

          {/* Bold Red & Cream "TRÀ ĐÁ" Signboard */}
          <g transform="translate(690, 200)">
            {/* Striped awning above */}
            <polygon points="-40,-10 380,-10 410,56 -70,56" fill="#00a896" stroke={INK} strokeWidth={4.5} />
            {[-20, 60, 140, 220, 300].map((ax) => (
              <polygon key={ax} points={`${ax},-10 ${ax + 40},-10 ${ax + 52},56 ${ax + 12},56`} fill="#f4f8f7" opacity={0.85} />
            ))}
            <rect x={12} y={70} width={316} height={116} rx={12} fill="#fff4d2" stroke="#c1121f" strokeWidth={7} />
            <text
              x={170}
              y={148}
              textAnchor="middle"
              fill="#c1121f"
              fontFamily='"Segoe UI", "Arial", sans-serif'
              fontWeight={900}
              fontSize={72}
              letterSpacing={4}
            >
              TRÀ ĐÁ
            </text>
          </g>

          {/* Parked Emerald Green & Cyan-Teal Chibi Scooters */}
          <ChibiScooter x={1090} y={670} color="#00b14f" />
          <ChibiScooter x={1275} y={690} color="#00c4b4" />

          {/* Concrete Utility Pole + Flyers + Tangled Vietnamese Overhead Power Lines */}
          <g transform="translate(1390, 60)">
            <rect x={-22} y={0} width={44} height={680} fill="#b8b5ad" stroke={INK} strokeWidth={4.5} />
            <rect x={-48} y={60} width={96} height={16} rx={4} fill="#8d8b84" stroke={INK} strokeWidth={3.5} />
            {/* Street Flyers: Khoan cắt bê tông / Vay nhanh */}
            <rect x={-20} y={360} width={40} height={54} fill="#ffe156" stroke={INK} strokeWidth={2.5} />
            <rect x={-16} y={368} width={32} height={8} fill="#e63946" />
            <rect x={-20} y={430} width={40} height={46} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
            <rect x={-14} y={442} width={28} height={6} fill="#1d3557" />
            <rect x={-14} y={454} width={22} height={6} fill="#e63946" />
          </g>
          {/* Tangled Power Wires */}
          <g fill="none" stroke={INK} strokeWidth={3.5} opacity={0.88}>
            <path d="M -100 60 Q 650 180 1390 120 Q 1680 165 2050 90" />
            <path d="M -100 95 Q 690 230 1390 138 Q 1690 210 2050 135" />
            <path d="M -100 125 Q 720 195 1390 156 Q 1700 185 2050 165" />
            <circle cx={1378} cy={175} r={22} strokeWidth={3} />
            <circle cx={1382} cy={178} r={16} strokeWidth={2.5} />
          </g>
        </g>

        {/* Left Banyan Tree Trunk & Swaying Canopy */}
        <g transform={`translate(${-camX * 0.32}, 0)`}>
          <path
            d="M -60 760 C -20 560 0 360 -20 160 L 145 140 C 125 360 150 560 225 760 Z"
            fill="#8c5a32"
            stroke={INK}
            strokeWidth={5}
          />
          <path d="M 35 280 Q 45 480 28 690" fill="none" stroke="#633c1e" strokeWidth={5} strokeLinecap="round" />
          <g transform={`translate(${leafSway}, 0)`}>
            <circle cx={30} cy={60} r={185} fill="#4caf50" stroke={INK} strokeWidth={5} />
            <circle cx={210} cy={20} r={145} fill="#66bb6a" stroke={INK} strokeWidth={5} />
            <circle cx={360} cy={-20} r={115} fill="#81c784" stroke={INK} strokeWidth={5} />
            <circle cx={140} cy={120} r={96} fill="#388e3c" stroke={INK} strokeWidth={4.5} />
          </g>
        </g>

        {/* Warm Sunbeams (seated actors carry their own locked stools so they never drift!) */}
        <polygon points="1050,-60 1580,-60 920,980 420,980" fill="url(#vnSunRay)" pointerEvents="none" />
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

  if (env === "vn_sidewalk_trada" && !scene.hide_tea_table) {
    // Low Blue Sidewalk Plastic Table + Iced Tea + Sunflower Seeds + Bamboo Điếu Cày placed cleanly at center x=960
    const puff = (t * 0.7) % 1;
    return (
      <g transform="translate(960, 795)">
        <PlasticStool x={0} y={0} color="#219ebc" w={150} h={108} />
        {/* Iced tea pitcher */}
        <g transform="translate(22, -52)">
          <rect x={-22} y={0} width={44} height={52} rx={6} fill="#e89a25" stroke={INK} strokeWidth={3.8} />
          <path d="M 22 10 Q 38 14 36 32 Q 34 44 22 42" fill="none" stroke={INK} strokeWidth={4} />
          <rect x={-14} y={8} width={10} height={10} rx={2} fill="#fff7d6" opacity={0.8} />
        </g>
        {/* Sunflower seeds red tray */}
        <g transform="translate(-38, -20)">
          <polygon points="-30,0 30,0 24,18 -24,18" fill="#e63946" stroke={INK} strokeWidth={3.5} />
          <ellipse cx={0} cy={0} rx={24} ry={7} fill="#3d352e" />
        </g>
        {/* Traditional Bamboo Water Pipe (Điếu Cày) leaning neatly against table! */}
        <g transform="translate(76, 56) rotate(-18)">
          <rect x={-11} y={-68} width={22} height={134} rx={7} fill="#c49552" stroke={INK} strokeWidth={4} />
          <line x1={-11} y1={-22} x2={11} y2={-22} stroke="#8f6630" strokeWidth={4.5} />
          <line x1={-11} y1={24} x2={11} y2={24} stroke="#8f6630" strokeWidth={4.5} />
          <path d="M 10 34 L 34 18 L 40 24 L 12 44 Z" fill="#a87a3d" stroke={INK} strokeWidth={3.6} />
          <g opacity={Math.sin(puff * Math.PI) * 0.65}>
            <circle cx={42 + puff * 14} cy={6 - puff * 26} r={7 + puff * 6} fill="#ffffff" />
          </g>
        </g>
      </g>
    );
  }

  if (env === "vn_xuong_lua_ga") {
    // Foreground Ring-Light & Livestream Phone Tripod placed cleanly on far left (x=545) clear of actors!
    return (
      <g transform="translate(545, 620)">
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
