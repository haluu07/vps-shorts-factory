import React from "react";
import { staticFile } from "remotion";

const INK = "#241914";
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

interface BackdropProps {
  W: number;
  t: number;
}

/**
 * ICONIC REFUND GAMING HOUSE (rebuilt per user request!):
 * - HUGE official Refund Gaming skull/rifles emblem centered proudly on the obsidian-crimson feature wall!
 * - Flanking vertical oak wood-slat accent panels with warm glowing LED strips
 * - Left Esports Hall of Fame: shadow-box framed OG black-red Refund jersey + golden PVS trophy shelf
 * - Right Chill Lounge: widescreen Smart TV with colorful GGD/PUBG art, glowing tripod floor lamp & Monstera plant
 * - Plush tufted dark-slate sectional sofa along the back wall + warm oak floor with crimson-gold bordered rug
 */
export const GamingHouseBackdrop: React.FC<BackdropProps> = ({ W, t }) => {
  const floorY = 760;
  const glow = 0.85 + Math.sin(t * 2.4) * 0.15;

  return (
    <g>
      <defs>
        <linearGradient id="ghWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0e4ce" />
          <stop offset="100%" stopColor="#dfd0b6" />
        </linearGradient>
        <linearGradient id="ghFeature" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1316" />
          <stop offset="55%" stopColor="#26181c" />
          <stop offset="100%" stopColor="#161013" />
        </linearGradient>
        <radialGradient id="ghLogoAura" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#e63946" stopOpacity={0.55} />
          <stop offset="55%" stopColor="#a81d25" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#161013" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ghFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bd8754" />
          <stop offset="100%" stopColor="#946237" />
        </linearGradient>
      </defs>

      {/* Warm Cream Architectural Living Room Walls */}
      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#ghWall)" />

      {/* Subtle vertical plaster/wainscot panels on outer walls */}
      <rect x={-120} y={560} width={W + 240} height={200} fill="#e8dac2" stroke={INK} strokeWidth={4} />
      <rect x={-120} y={554} width={W + 240} height={18} fill="#c49a6c" stroke={INK} strokeWidth={3.5} />

      {/* Acoustic Warm Oak Wood-Slat Flanking Panels framing the centerpiece (extend upward for 9:16!) */}
      {[532, 1318].map((px) => (
        <g key={px}>
          <rect x={px} y={-660} width={72} height={floorY + 660} fill="#402b1e" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 5 }).map((_, i) => (
            <rect key={i} x={px + 6 + i * 13} y={-660} width={9} height={floorY + 660} fill="#a47148" />
          ))}
        </g>
      ))}
      {/* Glowing Crimson Vertical LED Accent Strips flanking the feature wall */}
      <rect x={604} y={-660} width={9} height={floorY + 660} fill="#ff4d5a" opacity={0.88 * glow} />
      <rect x={1308} y={-660} width={9} height={floorY + 660} fill="#ff4d5a" opacity={0.88 * glow} />

      {/* CENTERPIECE OBSIDIAN FEATURE WALL (HUGE OFFICIAL REFUND LOGO!) */}
      <rect x={612} y={-660} width={696} height={floorY + 660} fill="url(#ghFeature)" stroke={INK} strokeWidth={5} />
      {/* Subtle architectural concrete tile seams */}
      {[160, 320, 480].map((sy) => (
        <line key={sy} x1={614} y1={sy} x2={1306} y2={sy} stroke="#38252b" strokeWidth={2.5} opacity={0.7} />
      ))}
      <line x1={960} y1={0} x2={960} y2={floorY} stroke="#38252b" strokeWidth={2.5} opacity={0.5} />

      {/* Dramatic Crimson-Gold Backlit Aura behind the HUGE Refund Logo */}
      <circle cx={960} cy={262} r={220} fill="url(#ghLogoAura)" />
      {/* Geometric Gold-and-Crimson Shield Frame */}
      <polygon
        points="960,52 1152,136 1126,348 960,440 794,348 768,136"
        fill="#1e1418"
        stroke="#ffd166"
        strokeWidth={6}
        opacity={0.92}
      />
      <polygon
        points="960,68 1136,146 1112,338 960,422 808,338 784,146"
        fill="#2e1319"
        stroke="#e63946"
        strokeWidth={4}
      />
      {/* Bright subtle soft inner highlight so crimson lettering of "REFUND" pops crisp! */}
      <ellipse cx={960} cy={258} rx={138} ry={128} fill="#fff5f5" opacity={0.14} />

      {/* HUGE OFFICIAL REFUND GAMING LOGO (extracted straight from user's uploaded jersey!) */}
      <image
        href={staticFile("tui_ten_bo/props/refund_wall_logo.png")}
        x={786}
        y={82}
        width={348}
        height={346}
        preserveAspectRatio="xMidYMid meet"
      />

      {/* Sleek Illuminated Sub-Sign Plaque beneath the giant emblem */}
      <rect x={764} y={438} width={392} height={46} rx={23} fill="#a81d25" stroke="#ffd166" strokeWidth={4} />
      <text
        x={960}
        y={469}
        textAnchor="middle"
        fill="#fff8eb"
        fontFamily={FONT}
        fontWeight={900}
        fontSize={22}
        letterSpacing={3.0}
      >
        REFUND GAMING HOUSE
      </text>

      {/* LEFT WING: Esports Hall of Fame — Framed OG Jersey + Trophy Shelf */}
      <g transform="translate(88, 96)">
        {/* Shadow-box Glass Jersey Frame */}
        <rect x={0} y={0} width={220} height={272} rx={12} fill="#231a1d" stroke={INK} strokeWidth={5.5} />
        <rect x={16} y={16} width={188} height={240} rx={6} fill="#36181e" stroke="#ffd166" strokeWidth={3.5} />
        {/* Miniature OG Black-and-Crimson Refund Jersey Display */}
        <g transform="translate(110, 146)">
          <path d="M -52 -78 L -18 -78 L 0 -58 L 18 -78 L 52 -78 L 76 -40 L 58 -16 L 44 -34 L 44 68 L -44 68 L -44 -34 L -58 -16 L -76 -40 Z" fill="#1e2026" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <polygon points="-52,-78 -18,-78 -24,-40 -52,-40" fill="#a81d25" />
          <polygon points="52,-78 18,-78 24,-40 52,-40" fill="#a81d25" />
          <polygon points="-44,-22 -28,-10 -42,14 -30,36 -44,64" fill="#a81d25" />
          <polygon points="44,-22 28,-10 42,14 30,36 44,64" fill="#a81d25" />
          <path d="M -20 -78 L 0 -54 L 20 -78" fill="none" stroke="#a81d25" strokeWidth={5} />
          <image href={staticFile("tui_ten_bo/props/refund_wall_logo.png")} x={-28} y={-32} width={56} height={56} preserveAspectRatio="xMidYMid meet" />
        </g>
        <text x={110} y={244} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={14} letterSpacing={1.5}>
          EST. 2018
        </text>
      </g>

      {/* Trophy Floating Shelf on Left */}
      <g transform="translate(336, 178)">
        <rect x={0} y={138} width={166} height={18} rx={5} fill="#8c5832" stroke={INK} strokeWidth={4} />
        {/* Golden Champion Trophy */}
        <g transform="translate(52, 92)">
          <path d="M -22 -34 L 22 -34 L 16 14 Q 0 24 -16 14 Z" fill="#ffd166" stroke={INK} strokeWidth={3.5} />
          <path d="M -22 -26 C -34 -24 -32 -4 -18 2" fill="none" stroke="#ffd166" strokeWidth={4.5} />
          <path d="M 22 -26 C 34 -24 32 -4 18 2" fill="none" stroke="#ffd166" strokeWidth={4.5} />
          <rect x={-7} y={20} width={14} height={16} fill="#e09f3e" stroke={INK} strokeWidth={3} />
          <rect x={-20} y={36} width={40} height={12} rx={3} fill="#3d2817" stroke={INK} strokeWidth={3} />
        </g>
        {/* PUBG Golden Frying Pan */}
        <g transform="translate(126, 98) rotate(-18)">
          <circle cx={0} cy={-6} r={22} fill="#f4b942" stroke={INK} strokeWidth={3.5} />
          <circle cx={0} cy={-6} r={14} fill="#ffd166" stroke="#b37b16" strokeWidth={2} />
          <rect x={-5} y={14} width={10} height={34} rx={4} fill="#d4952a" stroke={INK} strokeWidth={3} />
        </g>
        {/* Small Decorative Potted Trailing Plant */}
        <g transform="translate(86, 260)">
          <rect x={-32} y={0} width={132} height={18} rx={5} fill="#8c5832" stroke={INK} strokeWidth={4} />
          <polygon points="-2,-34 40,-34 32,0 6,0" fill="#d97757" stroke={INK} strokeWidth={3.5} />
          <circle cx={10} cy={-44} r={16} fill="#43a047" stroke={INK} strokeWidth={3} />
          <circle cx={28} cy={-40} r={15} fill="#52b75b" stroke={INK} strokeWidth={3} />
        </g>
      </g>

      {/* RIGHT WING: Widescreen Smart TV, Cozy Tripod Lamp & Monstera Plant */}
      <g transform="translate(1432, 118)">
        <rect x={-6} y={-6} width={404} height={240} rx={18} fill="#ff6b6b" opacity={0.14 * glow} />
        <rect x={0} y={0} width={392} height={228} rx={14} fill="#181c26" stroke={INK} strokeWidth={5.5} />
        <rect x={14} y={14} width={364} height={200} rx={8} fill="#1f4ea8" />
        {/* Rich stylized GGD / Mixi Cup Broadcast Screen */}
        <rect x={14} y={14} width={364} height={46} fill="#133370" />
        <circle cx={38} cy={37} r={7} fill="#e63946" />
        <text x={208} y={45} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={20} letterSpacing={1}>
          GGD • GTA V • MIXI CUP
        </text>
        {/* Cartoon duck silhouettes / trophy banner */}
        <circle cx={96} cy={136} r={34} fill="#ffd166" stroke={INK} strokeWidth={3} />
        <circle cx={196} cy={128} r={40} fill="#e63946" stroke={INK} strokeWidth={3} />
        <circle cx={298} cy={140} r={32} fill="#06d6a0" stroke={INK} strokeWidth={3} />
        <rect x={44} y={182} width={304} height={14} rx={7} fill="#0f2554" />
        <rect x={44} y={182} width={196} height={14} rx={7} fill="#ffd166" />

        {/* TV Media Console Shelf with Controllers & Snacks */}
        <rect x={12} y={258} width={368} height={18} rx={5} fill="#8c5832" stroke={INK} strokeWidth={4} />
        <rect x={78} y={230} width={54} height={28} rx={12} fill="#1f2937" stroke={INK} strokeWidth={3} />
        <circle cx={94} cy={244} r={4} fill="#38bdf8" />
        <circle cx={116} cy={244} r={4} fill="#e63946" />
        <rect x={242} y={214} width={72} height={44} rx={6} fill="#f59e0b" stroke={INK} strokeWidth={3} />
      </g>

      {/* Cozy Modern Tripod Floor Lamp (far right) */}
      <g transform="translate(1845, 345)">
        <line x1={-6} y1={90} x2={-28} y2={415} stroke={INK} strokeWidth={6} />
        <line x1={6} y1={90} x2={28} y2={415} stroke={INK} strokeWidth={6} />
        <line x1={0} y1={90} x2={0} y2={415} stroke={INK} strokeWidth={5} />
        <polygon points="-58,92 58,92 38,0 -38,0" fill="#ffd97d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={92} rx={58} ry={10} fill="#f4b942" opacity={0.5} />
      </g>

      {/* Lush Potted Monstera Plant (left side corner) */}
      <g transform="translate(130, 610)">
        <polygon points="-44,45 44,45 30,150 -30,150" fill="#d4a373" stroke={INK} strokeWidth={4.5} />
        <rect x={-48} y={38} width={96} height={16} rx={6} fill="#bc8a5f" stroke={INK} strokeWidth={4} />
        <path d="M 0 38 C -45 -5 -78 -32 -48 -78 C -16 -64 -2 -18 0 38 Z" fill="#2d6a4f" stroke={INK} strokeWidth={4} />
        <path d="M 0 38 C 45 -5 82 -26 54 -74 C 18 -60 4 -18 0 38 Z" fill="#40916c" stroke={INK} strokeWidth={4} />
        <path d="M 0 38 C -22 -42 -36 -96 4 -128 C 36 -96 18 -38 0 38 Z" fill="#52b788" stroke={INK} strokeWidth={4} />
      </g>

      {/* Plush Tufted Charcoal Sectional Sofa (sits naturally along the feature wall behind actors) */}
      <g transform="translate(558, 528)">
        {/* Backrest cushion */}
        <rect x={0} y={0} width={804} height={162} rx={26} fill="#3f4650" stroke={INK} strokeWidth={5} />
        {/* Tufted seams */}
        {[200, 402, 604].map((sx) => (
          <line key={sx} x1={sx} y1={14} x2={sx} y2={150} stroke="#2a3038" strokeWidth={3.5} />
        ))}
        {/* Seat cushions */}
        <rect x={28} y={78} width={748} height={98} rx={20} fill="#505864" stroke={INK} strokeWidth={5} />
        <line x1={276} y1={82} x2={276} y2={172} stroke="#2a3038" strokeWidth={3.5} />
        <line x1={528} y1={82} x2={528} y2={172} stroke="#2a3038" strokeWidth={3.5} />
        {/* Armrests */}
        <rect x={-30} y={48} width={64} height={154} rx={18} fill="#353b44" stroke={INK} strokeWidth={5} />
        <rect x={770} y={48} width={64} height={154} rx={18} fill="#353b44" stroke={INK} strokeWidth={5} />
        {/* Wooden legs */}
        <rect x={24} y={198} width={22} height={34} rx={4} fill="#5c3d2e" stroke={INK} strokeWidth={3.5} />
        <rect x={758} y={198} width={22} height={34} rx={4} fill="#5c3d2e" stroke={INK} strokeWidth={3.5} />
        {/* Crimson & Gold Accent Throw Pillows */}
        <rect x={54} y={24} width={96} height={74} rx={14} fill="#c92a2a" stroke={INK} strokeWidth={4} transform="rotate(-6 102 61)" />
        <rect x={654} y={24} width={96} height={74} rx={14} fill="#ffd166" stroke={INK} strokeWidth={4} transform="rotate(6 702 61)" />
        {/* Cozy cream knit throw blanket draped */}
        <path d="M 556 76 Q 596 98 636 78 L 626 176 L 564 176 Z" fill="#efe6d5" stroke={INK} strokeWidth={3.5} />
      </g>

      {/* Baseboard Molding */}
      <rect x={-120} y={floorY - 18} width={W + 240} height={20} fill="#7d5333" stroke={INK} strokeWidth={4} />

      {/* Warm Rich Oak Wood Plank Floor + Woven Bordered Refund Rug */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="url(#ghFloor)" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      {[825, 905, 995].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#784b28" strokeWidth={3} opacity={0.7} />
      ))}
      {Array.from({ length: 15 }).map((_, i) => {
        const topX = 40 + i * 136;
        const botX = 960 + (topX - 960) * 1.45;
        return <line key={i} x1={topX} y1={floorY} x2={botX} y2={1120} stroke="#784b28" strokeWidth={2.5} opacity={0.5} />;
      })}
      {/* Luxurious Woven Crimson & Gold Bordered Lounge Rug */}
      <polygon
        points="340,785 1580,785 1740,1010 180,1010"
        fill="#6e1d24"
        stroke="#ffd166"
        strokeWidth={6}
        opacity={0.78}
      />
      <polygon
        points="375,802 1545,802 1690,992 230,992"
        fill="#8b2029"
        stroke="#f4d35e"
        strokeWidth={3}
        opacity={0.75}
      />
    </g>
  );
};
