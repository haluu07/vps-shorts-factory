import React from "react";

const INK = "#241914";
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

interface BackdropProps {
  W: number;
  t: number;
}

/**
 * 1. Authentic 2017 Vietnamese Cyber-Café (Quán Net)
 * - Perspective ceiling acoustic grid + fluorescent light strips + white Daikin AC blowing cool air
 * - Iconic Vietnamese posters ("5.000đ/H • NET 24/7", "PUBG CẤU HÌNH KHỦNG"), drink/snack rack (Sting đỏ + Mì tôm)
 * - Detailed receding red & blue cyber racing chairs + angled glowing monitors + headsets
 * - Night street storefront with parked motorbikes, yellow shop signs & warm streetlamps
 */
export const NetCafeBackdrop: React.FC<BackdropProps> = ({ W, t }) => {
  const floorY = 760;
  const glow = 0.78 + Math.sin(t * 3.2) * 0.22;

  return (
    <g>
      <defs>
        <linearGradient id="ncWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141a28" />
          <stop offset="100%" stopColor="#202a40" />
        </linearGradient>
        <linearGradient id="ncNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e314f" />
        </linearGradient>
      </defs>

      {/* Main Dark Cyber Interior */}
      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#ncWall)" />

      {/* Perspective Acoustic Ceiling & Glowing Fluorescent Strip Lights */}
      <rect x={-120} y={0} width={W + 240} height={66} fill="#0e131e" stroke={INK} strokeWidth={4} />
      <rect x={90} y={24} width={440} height={18} rx={9} fill="#fef08a" stroke={INK} strokeWidth={3} opacity={0.92} />
      <rect x={1390} y={24} width={440} height={18} rx={9} fill="#fef08a" stroke={INK} strokeWidth={3} opacity={0.92} />
      <polygon points="100,42 520,42 620,380 0,380" fill="#fef08a" opacity={0.05} />
      <polygon points="1400,42 1820,42 1920,380 1300,380" fill="#fef08a" opacity={0.05} />

      {/* Wall-Mounted White Daikin AC Unit on Left Wall */}
      <g transform="translate(88, 128)">
        <rect x={0} y={0} width={270} height={74} rx={12} fill="#f1f5f9" stroke={INK} strokeWidth={4.5} />
        <rect x={14} y={48} width={242} height={14} rx={4} fill="#94a3b8" stroke={INK} strokeWidth={2.5} />
        <circle cx={236} cy={28} r={5} fill="#22c55e" opacity={glow} />
        {/* Animated cool air streaks */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${56 + i * 74} 78 Q ${42 + i * 74 + Math.sin(t * 3 + i) * 8} 112 ${62 + i * 74} 138`}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.48}
          />
        ))}
      </g>

      {/* Vintage Vietnamese Quán Net Posters */}
      <g transform="translate(405, 118)">
        <rect x={0} y={0} width={175} height={225} rx={8} fill="#7f1d1d" stroke="#ffd166" strokeWidth={5} />
        <text x={87.5} y={62} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={26}>
          PUBG
        </text>
        <rect x={28} y={84} width={119} height={68} rx={6} fill="#1f2937" stroke="#ffd166" strokeWidth={2.5} />
        <circle cx={87.5} cy={118} r={22} fill="#f59e0b" />
        <text x={87.5} y={182} textAnchor="middle" fill="#fffdf5" fontFamily={FONT} fontWeight={800} fontSize={18}>
          NET 24/7
        </text>
        <text x={87.5} y={208} textAnchor="middle" fill="#72efdd" fontFamily={FONT} fontWeight={900} fontSize={17}>
          5.000Đ / H
        </text>
      </g>

      {/* Right Snack & Drink Cooler Shelf (Red Sting, Number 1, Mì Tôm cups!) */}
      <g transform="translate(1335, 128)">
        <rect x={0} y={0} width={220} height={235} rx={10} fill="#1e293b" stroke="#38bdf8" strokeWidth={5} />
        <rect x={12} y={12} width={196} height={26} rx={4} fill="#e63946" />
        <text x={110} y={31} textAnchor="middle" fill="#fffdf5" fontFamily={FONT} fontWeight={900} fontSize={16}>
          STING • MÌ TÔM
        </text>
        {/* Red Sting Bottles */}
        {[34, 68, 102, 136, 170].map((bx, i) => (
          <g key={`s${i}`} transform={`translate(${bx}, 86)`}>
            <rect x={-10} y={-20} width={20} height={46} rx={6} fill={i < 3 ? "#e63946" : "#facc15"} stroke={INK} strokeWidth={2.8} />
            <rect x={-6} y={-27} width={12} height={9} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2} />
          </g>
        ))}
        <rect x={10} y={114} width={200} height={8} fill="#475569" />
        {/* Instant Noodle Cups */}
        {[46, 110, 174].map((mx, i) => (
          <g key={`m${i}`} transform={`translate(${mx}, 168)`}>
            <polygon points="-22,-22 22,-22 16,24 -16,24" fill={i === 0 ? "#ef4444" : i === 1 ? "#f97316" : "#ec4899"} stroke={INK} strokeWidth={3} />
            <ellipse cx={0} cy={-22} rx={22} ry={6} fill="#fff8dc" stroke={INK} strokeWidth={2.8} />
          </g>
        ))}
      </g>

      {/* Far Right Neon "VIP" Frame */}
      <g transform="translate(1595, 132)">
        <rect x={0} y={0} width={215} height={116} rx={12} fill="#0e1a2b" stroke="#f472b6" strokeWidth={5} />
        <text x={107.5} y={54} textAnchor="middle" fill="#f9a8d4" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={2}>
          VIP ROOM
        </text>
        <text x={107.5} y={88} textAnchor="middle" fill="#72efdd" fontFamily={FONT} fontWeight={800} fontSize={18}>
          GTX 1080Ti
        </text>
      </g>

      {/* Center Backlit Signboard */}
      <rect x={630} y={92} width={660} height={98} rx={16} fill="#0c1829" stroke="#4cc9f0" strokeWidth={6} />
      <text
        x={960}
        y={156}
        textAnchor="middle"
        fill="#72efdd"
        fontFamily={FONT}
        fontWeight={900}
        fontSize={42}
        letterSpacing={2.8}
        opacity={0.86 + glow * 0.14}
      >
        CYBER GAME 2017
      </text>

      {/* Back Glass Entrance Doors showing lively Vietnamese Night Street */}
      <g transform="translate(648, 224)">
        <rect x={0} y={0} width={624} height={536} fill="#334155" stroke={INK} strokeWidth={5.5} />
        <rect x={24} y={24} width={278} height={512} fill="url(#ncNight)" stroke={INK} strokeWidth={4} />
        <rect x={322} y={24} width={278} height={512} fill="url(#ncNight)" stroke={INK} strokeWidth={4} />
        {/* Warm yellow shopfront glow & distant buildings outside */}
        <rect x={44} y={290} width={236} height={110} fill="#f59e0b" opacity={0.18} />
        <rect x={342} y={265} width={236} height={135} fill="#38bdf8" opacity={0.12} />
        {/* Storefront streetlamp outside */}
        <line x1={120} y1={130} x2={120} y2={380} stroke="#475569" strokeWidth={5} />
        <circle cx={120} cy={126} r={24} fill="#fde047" opacity={0.25} />
        <rect x={98} y={120} width={44} height={14} rx={6} fill="#fef08a" />
        <line x1={504} y1={130} x2={504} y2={380} stroke="#475569" strokeWidth={5} />
        <circle cx={504} cy={126} r={24} fill="#fde047" opacity={0.25} />
        <rect x={482} y={120} width={44} height={14} rx={6} fill="#fef08a" />
        {/* Parked Scooter Silhouette Outside */}
        <g transform="translate(195, 428)" fill="#0f172a" stroke="#64748b" strokeWidth={2.5}>
          <circle cx={-34} cy={38} r={18} />
          <circle cx={38} cy={38} r={18} />
          <path d="M -42 26 L -12 8 L 28 8 L 44 26 Z" />
          <line x1={26} y1={8} x2={16} y2={-18} strokeWidth={5} />
        </g>
        {/* Clean diagonal glass sheen */}
        <polygon points="50,24 128,24 24,270 24,180" fill="#72efdd" opacity={0.1} />
        <polygon points="348,24 426,24 322,270 322,180" fill="#72efdd" opacity={0.1} />
        {/* Stainless Steel Push Handles + Red "ĐẨY" Stickers */}
        <rect x={262} y={280} width={16} height={88} rx={6} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
        <rect x={346} y={280} width={16} height={88} rx={6} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
        <rect x={218} y={306} width={38} height={22} rx={4} fill="#e63946" />
        <rect x={368} y={306} width={38} height={22} rx={4} fill="#e63946" />
      </g>

      {/* Left & Right Detailed Receding Cyber PC Rows */}
      {[0, 1, 2].map((r) => (
        <g key={`l-${r}`} transform={`translate(${24 + r * 148}, ${412 - r * 30}) scale(${1.08 - r * 0.14})`}>
          <rect x={0} y={142} width={186} height={24} rx={5} fill="#334155" stroke={INK} strokeWidth={4} />
          <rect x={14} y={166} width={158} height={152} fill="#1e293b" stroke={INK} strokeWidth={4} />
          {/* Monitor with colorful Erangel HUD */}
          <rect x={16} y={14} width={154} height={102} rx={8} fill="#0b101b" stroke={INK} strokeWidth={4.5} />
          <rect x={26} y={24} width={134} height={82} rx={4} fill="#2563eb" opacity={glow * 0.9} />
          <rect x={26} y={68} width={134} height={38} rx={2} fill="#4d7c0f" opacity={0.85} />
          <circle cx={128} cy={42} r={12} fill="#72efdd" opacity={0.8} />
          <rect x={78} y={116} width={30} height={26} fill="#64748b" stroke={INK} strokeWidth={3.5} />
          {/* RGB Keyboard glow strip */}
          <rect x={44} y={146} width={96} height={6} rx={3} fill="#00f5d4" opacity={0.85} />
          {/* Contoured Red Racing Gaming Chair */}
          <path d="M 42 126 C 42 106 144 106 144 126 L 138 282 L 48 282 Z" fill="#991b1b" stroke={INK} strokeWidth={4.5} />
          <path d="M 56 130 L 130 130 L 126 270 L 60 270 Z" fill="#dc2626" />
          <rect x={62} y={136} width={62} height={34} rx={12} fill="#1e1b22" stroke={INK} strokeWidth={3} />
          {/* Hanging Headset */}
          <circle cx={158} cy={46} r={12} fill="#1f2937" stroke="#e63946" strokeWidth={3} />
        </g>
      ))}
      {[0, 1, 2].map((r) => (
        <g key={`r-${r}`} transform={`translate(${1692 - r * 148}, ${412 - r * 30}) scale(${1.08 - r * 0.14})`}>
          <rect x={0} y={142} width={186} height={24} rx={5} fill="#334155" stroke={INK} strokeWidth={4} />
          <rect x={14} y={166} width={158} height={152} fill="#1e293b" stroke={INK} strokeWidth={4} />
          <rect x={16} y={14} width={154} height={102} rx={8} fill="#0b101b" stroke={INK} strokeWidth={4.5} />
          <rect x={26} y={24} width={134} height={82} rx={4} fill="#06b6d4" opacity={glow * 0.9} />
          <rect x={26} y={68} width={134} height={38} rx={2} fill="#4d7c0f" opacity={0.85} />
          <rect x={78} y={116} width={30} height={26} fill="#64748b" stroke={INK} strokeWidth={3.5} />
          <rect x={44} y={146} width={96} height={6} rx={3} fill="#f472b6" opacity={0.85} />
          {/* Contoured Blue Racing Chair */}
          <path d="M 42 126 C 42 106 144 106 144 126 L 138 282 L 48 282 Z" fill="#1e3a8a" stroke={INK} strokeWidth={4.5} />
          <path d="M 56 130 L 130 130 L 126 270 L 60 270 Z" fill="#2563eb" />
          <rect x={62} y={136} width={62} height={34} rx={12} fill="#1e1b22" stroke={INK} strokeWidth={3} />
          <circle cx={28} cy={46} r={12} fill="#1f2937" stroke="#38bdf8" strokeWidth={3} />
        </g>
      ))}

      {/* Dark Slate Perspective Tile Floor */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#2d3548" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      {[828, 910, 1005].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#44506b" strokeWidth={3} />
      ))}
      {Array.from({ length: 13 }).map((_, i) => {
        const topX = 120 + i * 140;
        const botX = 960 + (topX - 960) * 1.48;
        return <line key={i} x1={topX} y1={floorY} x2={botX} y2={1120} stroke="#44506b" strokeWidth={3} />;
      })}
    </g>
  );
};

/**
 * 2. Cinematic PUBG Erangel Battlefield
 * - Sosnovka Radio Tower + Pochinki Church & Red-Roof Cluster on layered sunset hills
 * - Glowing electric-cyan Blue Zone dome
 * - Weathered Erangel shack w/ tin roof & sandbags (left) + Classic Yellow Dacia 1300 sedan (right)
 * - Billowing Red Flare smoke + Detailed multi-panel White Parachute Air Drop Crate
 */
export const ErangelBackdrop: React.FC<BackdropProps> = ({ W, t }) => {
  const floorY = 760;
  const zonePulse = 0.2 + Math.sin(t * 2.4) * 0.08;
  const dropY = 135 + Math.sin(t * 1.1) * 14;
  const smokePhase = (t * 36) % 140;

  return (
    <g>
      <defs>
        <linearGradient id="erSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#35518a" />
          <stop offset="48%" stopColor="#e8875a" />
          <stop offset="100%" stopColor="#ffd166" />
        </linearGradient>
      </defs>

      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#erSky)" />

      {/* Warm Setting Sun */}
      <circle cx={480} cy={385} r={88} fill="#fff3b0" opacity={0.92} />

      {/* Stylized Flat Sunset Clouds */}
      <path d="M 150 185 C 130 185 124 162 146 156 C 154 128 206 122 224 146 C 254 134 290 156 278 185 Z" fill="#ffe8c2" stroke={INK} strokeWidth={3.5} opacity={0.9} />
      <path d="M 1380 205 C 1360 205 1354 182 1378 176 C 1388 148 1446 142 1468 168 C 1496 156 1532 178 1520 205 Z" fill="#ffd8a8" stroke={INK} strokeWidth={3.5} opacity={0.85} />

      {/* Pulsing Cyan PUBG Blue Zone Force-Field Dome */}
      <path d="M 620 650 A 640 520 0 0 1 1900 650" fill="#3a86ff" fillOpacity={zonePulse} stroke="#72efdd" strokeWidth={11} />
      <path d="M 642 650 A 618 498 0 0 1 1878 650" fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.55} />

      {/* Far Distant Ridge w/ Sosnovka Radio Tower Silhouette */}
      <path d="M -120 555 Q 360 415 840 515 Q 1320 385 1980 515 L 1980 770 L -120 770 Z" fill="#46734d" stroke={INK} strokeWidth={4} />
      <g transform="translate(820, 318)" stroke={INK} strokeWidth={4} fill="none">
        <polygon points="-24,185 0,0 24,185" fill="#64748b" opacity={0.85} />
        <line x1={-16} y1={120} x2={16} y2={120} />
        <line x1={-11} y1={72} x2={11} y2={72} />
        <line x1={0} y1={0} x2={0} y2={-38} strokeWidth={4} />
        <circle cx={0} cy={-40} r={6} fill="#e63946" />
      </g>

      {/* Mid Hill w/ Distant Pochinki Red-Roof Village */}
      <path d="M -120 605 Q 420 475 940 580 Q 1460 455 1980 585 L 1980 770 L -120 770 Z" fill="#5e914b" stroke={INK} strokeWidth={4.5} />
      <g transform="translate(1520, 482)">
        <rect x={0} y={24} width={64} height={42} fill="#e8dcc8" stroke={INK} strokeWidth={3.5} />
        <polygon points="-8,26 32,0 72,26" fill="#b9382c" stroke={INK} strokeWidth={3.5} />
        <rect x={78} y={32} width={52} height={34} fill="#dfd2bc" stroke={INK} strokeWidth={3.5} />
        <polygon points="72,34 104,12 136,34" fill="#c84b31" stroke={INK} strokeWidth={3.5} />
      </g>

      {/* Left Weathered Erangel Wooden Shack w/ Corrugated Tin Roof & Sandbags */}
      <g transform="translate(240, 466)">
        <rect x={0} y={44} width={210} height={130} fill="#9c704c" stroke={INK} strokeWidth={5} />
        {/* Wood plank lines */}
        {[72, 102, 132].map((wy) => (
          <line key={wy} x1={4} y1={wy} x2={206} y2={wy} stroke="#6b482e" strokeWidth={3} />
        ))}
        {/* Slanted Corrugated Metal Roof */}
        <polygon points="-24,48 105,-20 234,48" fill="#5c636e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[30, 68, 105, 142, 180].map((rx) => (
          <line key={rx} x1={rx} y1={44} x2={105 + (rx - 105) * 0.45} y2={4} stroke="#3c4149" strokeWidth={3} />
        ))}
        <rect x={78} y={88} width={54} height={86} fill="#3d281b" stroke={INK} strokeWidth={4} />
        <rect x={22} y={76} width={38} height={36} fill="#1f2937" stroke={INK} strokeWidth={3.5} />
        {/* Stacked Sandbags */}
        {[0, 32, 64].map((sx, i) => (
          <rect key={i} x={156 + (sx % 64) * 0.5} y={148 - (i === 2 ? 18 : 0)} width={44} height={20} rx={9} fill="#c8b18a" stroke={INK} strokeWidth={3.2} />
        ))}
      </g>

      {/* Near Hill */}
      <path d="M -120 672 Q 520 580 1120 668 Q 1560 595 1980 675 L 1980 770 L -120 770 Z" fill="#78a653" stroke={INK} strokeWidth={4.5} />

      {/* Classic Erangel Yellow Dacia 1300 Sedan on Right Ridge! */}
      <g transform="translate(1330, 566)">
        {/* Car shadow */}
        <ellipse cx={125} cy={128} rx={128} ry={14} fill="#3a5228" opacity={0.45} />
        {/* Sedan Body */}
        <path d="M 10 92 L 32 48 L 88 22 L 178 22 L 222 58 L 246 76 L 246 112 L 6 112 Z" fill="#f4b942" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* Windows */}
        <polygon points="44,50 92,30 128,30 128,58 40,58" fill="#89b8d4" stroke={INK} strokeWidth={3.5} />
        <polygon points="138,30 174,30 208,58 138,58" fill="#89b8d4" stroke={INK} strokeWidth={3.5} />
        {/* Chrome bumper & headlights */}
        <rect x={238} y={82} width={14} height={16} rx={3} fill="#fff3b0" stroke={INK} strokeWidth={3} />
        <rect x={0} y={88} width={16} height={14} rx={3} fill="#e63946" stroke={INK} strokeWidth={3} />
        {/* Wheels */}
        <circle cx={60} cy={112} r={24} fill="#1f2937" stroke={INK} strokeWidth={4.5} />
        <circle cx={60} cy={112} r={10} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
        <circle cx={194} cy={112} r={24} fill="#1f2937" stroke={INK} strokeWidth={4.5} />
        <circle cx={194} cy={112} r={10} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
      </g>

      {/* Bold-Inked Billowing Red Flare Smoke Cloud */}
      <g transform="translate(1090, 622)">
        <rect x={-16} y={-8} width={32} height={24} rx={5} fill="#e63946" stroke={INK} strokeWidth={3.5} />
        {[0, 1, 2, 3, 4].map((i) => {
          const sy = -22 - ((smokePhase + i * 32) % 160);
          const sx = Math.sin(t * 2.2 + i) * 18;
          return <circle key={i} cx={sx} cy={sy} r={18 + i * 5} fill="#e63946" stroke={INK} strokeWidth={2.5} opacity={0.68 - i * 0.11} />;
        })}
      </g>

      {/* Detailed Descending Multi-Panel Parachute Air Drop Crate */}
      <g transform={`translate(1090, ${dropY})`}>
        <path d="M -74 -54 Q 0 -122 74 -54 Z" fill="#fffdf5" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M -32 -54 Q 0 -116 32 -54 Z" fill="#e63946" stroke={INK} strokeWidth={3.5} />
        <line x1={-66} y1={-54} x2={-26} y2={0} stroke={INK} strokeWidth={2.8} />
        <line x1={-28} y1={-54} x2={-10} y2={0} stroke={INK} strokeWidth={2.8} />
        <line x1={28} y1={-54} x2={10} y2={0} stroke={INK} strokeWidth={2.8} />
        <line x1={66} y1={-54} x2={26} y2={0} stroke={INK} strokeWidth={2.8} />
        <rect x={-34} y={0} width={68} height={54} rx={5} fill="#e63946" stroke={INK} strokeWidth={4.5} />
        <rect x={-34} y={32} width={68} height={22} fill="#1d4ed8" stroke={INK} strokeWidth={4} />
        <line x1={-12} y1={0} x2={-12} y2={54} stroke="#ffd166" strokeWidth={5} />
        <line x1={12} y1={0} x2={12} y2={54} stroke="#ffd166" strokeWidth={5} />
      </g>

      {/* Rich Multi-Tier Pine Trees Framing Edges */}
      {[{ x: 76, y: 690, s: 1.3 }, { x: 168, y: 716, s: 0.95 }, { x: 1790, y: 695, s: 1.25 }, { x: 1865, y: 720, s: 0.9 }].map((pt, i) => (
        <g key={i} transform={`translate(${pt.x}, ${pt.y}) scale(${pt.s})`}>
          <rect x={-12} y={-10} width={24} height={82} fill="#6d4c3d" stroke={INK} strokeWidth={4} />
          <polygon points="0,-182 -54,-92 54,-92" fill="#1b4332" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <polygon points="0,-130 -66,-36 66,-36" fill="#2d6a4f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <polygon points="0,-78 -76,10 76,10" fill="#40916c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}

      {/* Clean Grassy & Dirt Road Foreground Floor (y = 760..1080) */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#7ea850" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      <polygon points="280,760 1640,760 1980,1120 -60,1120" fill="#c79e6b" opacity={0.58} />
      {[832, 920, 1015].map((ly) => (
        <line key={ly} x1={-120} y1={ly} x2={W + 120} y2={ly} stroke="#5d7d3a" strokeWidth={2.5} opacity={0.42} />
      ))}
    </g>
  );
};
