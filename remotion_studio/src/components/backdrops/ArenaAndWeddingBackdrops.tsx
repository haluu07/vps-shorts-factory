import React from "react";
import { staticFile } from "remotion";

const INK = "#241914";
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

interface ArenaProps {
  W: number;
  t: number;
  stageSlide?: string;
  photoPos?: "left" | "right" | "center";
}

/**
 * 1. Pro International PUBG Esports LAN Arena (Refund Crimson & Gold!)
 * - 3D steel lighting truss with moving-head spotlight cans casting crimson & gold beams
 * - Dual side vertical banners featuring the OFFICIAL Refund Gaming skull logo!
 * - Stadium crowd silhouettes waving glowing cheer sticks along the arena barrier
 * - Broadcast-grade Center Jumbotron LED (auto-shifts right when left Polaroid is active)
 * - Reflective obsidian stage floor with glowing crimson neon stage edge
 */
export const EsportsArenaBackdrop: React.FC<ArenaProps> = ({ W, t, stageSlide, photoPos }) => {
  const floorY = 760;
  const activeSlide = stageSlide || "refund_debut";
  const sway1 = Math.sin(t * 1.1) * 10;
  const sway2 = Math.cos(t * 0.9) * 9;

  return (
    <g>
      <defs>
        <linearGradient id="lanBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f090e" />
          <stop offset="55%" stopColor="#260c14" />
          <stop offset="100%" stopColor="#120b10" />
        </linearGradient>
      </defs>
      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#lanBg)" />

      {/* Animated Sweeping Volumetric Spotlights */}
      <g pointerEvents="none" opacity={0.32}>
        <g transform={`translate(320, 62) rotate(${-18 + sway1})`}>
          <polygon points="-24,0 24,0 240,860 -240,860" fill="#ff3b4d" />
        </g>
        <g transform={`translate(1600, 62) rotate(${18 - sway1})`}>
          <polygon points="-24,0 24,0 240,860 -240,860" fill="#ff3b4d" />
        </g>
        <g transform={`translate(760, 62) rotate(${-6 + sway2})`}>
          <polygon points="-20,0 20,0 160,820 -160,820" fill="#ffd166" />
        </g>
        <g transform={`translate(1160, 62) rotate(${6 - sway2})`}>
          <polygon points="-20,0 20,0 160,820 -160,820" fill="#ffd166" />
        </g>
      </g>

      {/* Overhead Steel Lighting Truss + Moving-Head Cans */}
      <rect x={-40} y={18} width={2000} height={34} fill="#181c24" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1={i * 84} y1={20} x2={i * 84 + 44} y2={50} stroke="#475569" strokeWidth={3} />
      ))}
      {[320, 760, 1160, 1600].map((lx, i) => (
        <g key={i} transform={`translate(${lx}, 52)`}>
          <rect x={-22} y={0} width={44} height={24} rx={6} fill="#334155" stroke={INK} strokeWidth={3.5} />
          <ellipse cx={0} cy={24} rx={16} ry={6} fill={i === 0 || i === 3 ? "#ff4d5a" : "#ffd166"} />
        </g>
      ))}

      {/* Dual Dramatic Arena Side Wings WITH OFFICIAL REFUND GAMING LOGO BANNERS */}
      {photoPos !== "left" && (
        <g>
          <polygon points="30,118 395,185 450,760 30,760" fill="#1a0e13" stroke="#e63946" strokeWidth={5.5} />
          <line x1={76} y1={174} x2={346} y2={224} stroke="#ffd166" strokeWidth={6} />
          <rect x={92} y={248} width={220} height={268} rx={12} fill="#261016" stroke="#ffd166" strokeWidth={4} />
          <image href={staticFile("tui_ten_bo/props/refund_wall_logo.png")} x={112} y={272} width={180} height={180} preserveAspectRatio="xMidYMid meet" />
          <text x={202} y={488} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={22} letterSpacing={2}>
            REFUND
          </text>
        </g>
      )}
      <g>
        <polygon points="1890,118 1525,185 1470,760 1890,760" fill="#1a0e13" stroke="#e63946" strokeWidth={5.5} />
        <line x1={1844} y1={174} x2={1574} y2={224} stroke="#ffd166" strokeWidth={6} />
        {photoPos !== "left" && (
          <>
            <rect x={1608} y={248} width={220} height={268} rx={12} fill="#261016" stroke="#ffd166" strokeWidth={4} />
            <image href={staticFile("tui_ten_bo/props/refund_wall_logo.png")} x={1628} y={272} width={180} height={180} preserveAspectRatio="xMidYMid meet" />
            <text x={1718} y={488} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={22} letterSpacing={2}>
              REFUND
            </text>
          </>
        )}
      </g>

      {/* Energized Lower Arena Crowd Silhouettes w/ Glowing Red & Gold Cheer Sticks */}
      <g opacity={0.82}>
        {Array.from({ length: 24 }).map((_, i) => {
          const cx = 42 + i * 78;
          const cy = 720 + (i % 3) * 14;
          const wave = Math.sin(t * 7 + i * 0.9) * 10;
          return (
            <g key={i} transform={`translate(${cx}, ${cy})`}>
              <circle cx={0} cy={-26} r={16} fill="#160c11" />
              <rect x={-20} y={-10} width={40} height={54} rx={10} fill="#160c11" />
              {i % 2 === 0 && (
                <line
                  x1={14}
                  y1={-12}
                  x2={22 + wave}
                  y2={-52}
                  stroke={i % 4 === 0 ? "#ffd166" : "#ff4d5a"}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </g>

      {/* Center Giant Arena Jumbotron LED — shifts cleanly right when left Polaroid is active! */}
      <g transform={photoPos === "left" ? "translate(865, 92) scale(0.95)" : "translate(495, 88)"}>
        <rect x={-8} y={-8} width={946} height={386} rx={22} fill="#e63946" opacity={0.22} />
        <rect x={0} y={0} width={930} height={370} rx={18} fill="#140d12" stroke="#ffd166" strokeWidth={8} />
        <rect x={16} y={16} width={898} height={338} rx={10} fill="#1e1017" stroke="#e63946" strokeWidth={4} />
        {/* Subtle broadcast corner brackets */}
        <path d="M 32 58 L 32 32 L 62 32 M 898 58 L 898 32 L 868 32 M 32 312 L 32 338 L 62 338 M 898 312 L 898 338 L 868 338" fill="none" stroke="#ffd166" strokeWidth={4} />

        {activeSlide === "pvs_champion" ? (
          <g>
            <text x={465} y={96} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={44} letterSpacing={1.5}>
              VÔ ĐỊCH PVS PHASE 2
            </text>
            <text x={465} y={148} textAnchor="middle" fill="#fffdf5" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={2}>
              2019 • REFUND GAMING
            </text>
            {/* Ornate Golden Two-Handled Champion Trophy */}
            <g transform="translate(465, 248)">
              <path d="M -54 -52 C -86 -50 -86 -8 -44 6" fill="none" stroke="#ffd166" strokeWidth={10} strokeLinecap="round" />
              <path d="M 54 -52 C 86 -50 86 -8 44 6" fill="none" stroke="#ffd166" strokeWidth={10} strokeLinecap="round" />
              <path d="M -54 -56 L 54 -56 L 40 16 Q 0 42 -40 16 Z" fill="#ffd166" stroke={INK} strokeWidth={4.5} />
              <polygon points="-28,-46 -12,-46 -18,10 -28,4" fill="#fff3b0" opacity={0.65} />
              <rect x={-14} y={24} width={28} height={34} fill="#e09f3e" stroke={INK} strokeWidth={4} />
              <rect x={-52} y={56} width={104} height={24} rx={6} fill="#ffd166" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        ) : (
          <g>
            <rect x={305} y={44} width={320} height={46} rx={23} fill="#e63946" />
            <text x={465} y={76} textAnchor="middle" fill="#fffdf5" fontFamily={FONT} fontWeight={900} fontSize={24} letterSpacing={2.2}>
              PUBG ESPORTS
            </text>
            <text x={465} y={178} textAnchor="middle" fill="#fffdf5" fontFamily={FONT} fontWeight={900} fontSize={62} letterSpacing={2}>
              REFUND GAMING
            </text>
            <text x={465} y={232} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={800} fontSize={28} letterSpacing={2}>
              GIA NHẬP • THÁNG 8/2018
            </text>
            {Array.from({ length: 14 }).map((_, i) => {
              const bh = 16 + Math.abs(Math.sin(t * 7 + i * 0.7)) * 42;
              return (
                <rect key={i} x={182 + i * 42} y={322 - bh} width={24} height={bh} rx={4} fill={i % 2 === 0 ? "#e63946" : "#ffd166"} />
              );
            })}
          </g>
        )}
      </g>

      {/* Reflective Dark Obsidian Stage Floor w/ Glowing Crimson & Gold Stage Lip */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#1d202b" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke="#ffd166" strokeWidth={5} />
      <rect x={-120} y={floorY + 2} width={W + 240} height={16} fill="#b91c1c" />
      {[845, 945, 1040].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#363c50" strokeWidth={3} />
      ))}
      {Array.from({ length: 13 }).map((_, i) => {
        const topX = 80 + i * 150;
        const botX = 960 + (topX - 960) * 1.48;
        return <line key={i} x1={topX} y1={floorY + 18} x2={botX} y2={1120} stroke="#363c50" strokeWidth={3} />;
      })}
    </g>
  );
};

/**
 * 2. Luxury Park Hyatt Saigon Wedding Ballroom
 * - French-colonial midnight-blue & champagne-gold arched windows with pleated silk drapes & fairy-light curtain
 * - Two ornate 3-tier glittering crystal chandeliers
 * - Lush white-and-blush rose floral wedding arch (auto-shifts away from active Polaroid!)
 * - Gold aisle pedestals w/ white rose bouquets & glowing glass candles + glossy marble floor & rose-petal runway
 */
export const ParkHyattWeddingBackdrop: React.FC<ArenaProps> = ({ W, t, photoPos }) => {
  const floorY = 760;
  const sparkle = 0.72 + Math.sin(t * 4.2) * 0.28;

  return (
    <g>
      <defs>
        <linearGradient id="phWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121c3a" />
          <stop offset="65%" stopColor="#24315b" />
          <stop offset="100%" stopColor="#192342" />
        </linearGradient>
        <linearGradient id="phCarpet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3d88c" stopOpacity={0.72} />
          <stop offset="100%" stopColor="#c99b3b" stopOpacity={0.62} />
        </linearGradient>
      </defs>

      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#phWall)" />

      {/* Classical French-Colonial Arched Alcoves & Gold Fluted Pilasters */}
      {[120, 620, 1120, 1620].map((ax, i) => (
        <g key={i} transform={`translate(${ax}, 135)`}>
          <path d="M 0 625 L 0 130 A 90 90 0 0 1 180 130 L 180 625 Z" fill="#1a264b" stroke="#d4af37" strokeWidth={4} opacity={0.8} />
          {/* Pleated cream silk curtains */}
          <path d="M 6 620 L 6 125 Q 36 105 46 310 L 34 620 Z" fill="#ede2cc" opacity={0.28} />
          <path d="M 174 620 L 174 125 Q 144 105 134 310 L 146 620 Z" fill="#ede2cc" opacity={0.28} />
        </g>
      ))}

      {/* Twinkling Fairy-Light Waterfall Curtain behind center stage */}
      <g opacity={0.65}>
        {Array.from({ length: 19 }).map((_, i) => {
          const fx = 160 + i * 90;
          return (
            <g key={i}>
              <line x1={fx} y1={0} x2={fx} y2={760} stroke="#ffe8a3" strokeWidth={1.5} opacity={0.35} />
              {[120, 260, 410, 560].map((fy, j) => (
                <circle key={j} cx={fx} cy={fy + (i % 2) * 38} r={4} fill="#fff8dc" opacity={0.45 + 0.55 * Math.abs(Math.sin(t * 2.5 + i + j))} />
              ))}
            </g>
          );
        })}
      </g>

      {/* Soft Golden & Blue Ballroom Spotlights */}
      <polygon points="340,-40 500,-40 840,760 100,760" fill="#ffd166" opacity={0.09} />
      <polygon points="1420,-40 1580,-40 1820,760 1080,760" fill="#72efdd" opacity={0.09} />
      <polygon points="860,-40 1060,-40 1320,760 600,760" fill="#fff3c4" opacity={0.12} />

      {/* Two Ornate 3-Tier Crystal Chandeliers */}
      {[460, 1460].map((cx, i) => (
        <g key={i} transform={`translate(${cx}, 28)`}>
          <line x1={0} y1={-40} x2={0} y2={24} stroke="#d4af37" strokeWidth={6} />
          <ellipse cx={0} cy={38} rx={104} ry={22} fill="#fff8dc" stroke="#d4af37" strokeWidth={4} opacity={0.92} />
          <ellipse cx={0} cy={76} rx={72} ry={18} fill="#ffe9a8" stroke="#d4af37" strokeWidth={3.5} opacity={sparkle} />
          <ellipse cx={0} cy={110} rx={42} ry={12} fill="#fffdf5" stroke="#d4af37" strokeWidth={3} />
          <circle cx={0} cy={132} r={12} fill="#fffdf5" stroke="#d4af37" strokeWidth={3} />
          {/* Hanging crystal teardrop sparks */}
          {[-76, -38, 0, 38, 76].map((tx, j) => (
            <circle key={j} cx={tx} cy={62} r={4.5} fill="#ffffff" opacity={0.85} />
          ))}
        </g>
      ))}

      {/* Grand White-and-Blush Rose Floral Wedding Arch (auto-shifts away from active Polaroid!) */}
      <g
        transform={
          photoPos === "right"
            ? "translate(545, 760) scale(0.84)"
            : photoPos === "left"
              ? "translate(1345, 760) scale(0.84)"
              : "translate(960, 760)"
        }
      >
        {/* Gold geometric outer halo ring */}
        <path d="M -388 0 L -388 -360 A 388 348 0 0 1 388 -360 L 388 0" fill="none" stroke="#ffd166" strokeWidth={8} opacity={0.8} />
        {/* Lush Eucalyptus Greenery Wreath */}
        <path d="M -360 0 L -360 -360 A 360 320 0 0 1 360 -360 L 360 0" fill="none" stroke="#2d6a4f" strokeWidth={58} />
        <path d="M -360 0 L -360 -360 A 360 320 0 0 1 360 -360 L 360 0" fill="none" stroke="#52b788" strokeWidth={36} />
        {/* Clustered White & Blush Roses */}
        {Array.from({ length: 19 }).map((_, i) => {
          const ang = Math.PI + (i / 18) * Math.PI;
          const rx = Math.cos(ang) * 360;
          const ry = -360 + Math.sin(ang) * 320;
          return (
            <g key={i} transform={`translate(${rx}, ${ry})`}>
              <circle cx={0} cy={0} r={i % 2 === 0 ? 27 : 21} fill={i % 3 === 0 ? "#ffe5ec" : "#fffdf8"} stroke={INK} strokeWidth={3.2} />
              <circle cx={0} cy={0} r={8} fill={i % 3 === 0 ? "#ffccd5" : "#f5ebe0"} />
            </g>
          );
        })}
        {/* Gold-Trimmed Monogram Plaque */}
        <rect x={-308} y={-448} width={616} height={118} rx={18} fill="#141e3c" stroke="#ffd166" strokeWidth={6} />
        <rect x={-296} y={-436} width={592} height={94} rx={12} fill="none" stroke="#f4d35e" strokeWidth={2} opacity={0.7} />
        <text x={0} y={-392} textAnchor="middle" fill="#fffdf5" fontFamily={FONT} fontWeight={900} fontSize={27} letterSpacing={0.8}>
          LÂM ĐÌNH KHOA ♥ BẢO TRÂN
        </text>
        <text x={0} y={-350} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={800} fontSize={23} letterSpacing={3}>
          22 • 12 • 2024
        </text>
      </g>

      {/* Cream Marble Ballroom Floor + Shimmering Champagne-Gold Carpet Aisle */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#f2ebe0" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke="#c9b48d" strokeWidth={5} />
      <polygon points="780,760 1140,760 1340,1120 580,1120" fill="url(#phCarpet)" stroke="#d4a349" strokeWidth={5} />
      {/* Gold Floral Aisle Pedestals flanking entrance */}
      {[120, 1800].map((px, i) => (
        <g key={i} transform={`translate(${px}, 760)`}>
          <rect x={-26} y={-110} width={52} height={110} fill="#d4af37" stroke={INK} strokeWidth={4} />
          <rect x={-34} y={-122} width={68} height={16} rx={4} fill="#f4d35e" stroke={INK} strokeWidth={3.5} />
          <circle cx={-16} cy={-140} r={18} fill="#fffdf8" stroke={INK} strokeWidth={3.2} />
          <circle cx={16} cy={-140} r={18} fill="#ffe5ec" stroke={INK} strokeWidth={3.2} />
          <circle cx={0} cy={-158} r={20} fill="#fffdf8" stroke={INK} strokeWidth={3.2} />
        </g>
      ))}
      {[835, 920, 1015].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#d8cdb8" strokeWidth={2.5} />
      ))}
    </g>
  );
};
