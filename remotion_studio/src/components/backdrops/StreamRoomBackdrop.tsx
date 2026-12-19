import React from "react";
import { staticFile } from "remotion";

const INK = "#241914";
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

interface BackdropProps {
  W: number;
  t: number;
  photoPos?: "left" | "right" | "center";
}

/**
 * Rambo's REAL modern stream room modeled from rambo_room_1.jpg, rambo_room_2.jpg & user photo:
 * - Dark slate/charcoal paneled walls with ICONIC V-shaped diagonal warm-amber glowing LED bars
 * - Deep navy-charcoal pleated curtains + white 3D geometric panels + subtle vertical LED glow
 * - Backlit glass Bearbrick / Gundam / Goku collectible showcase cabinet + red/gold YouTube Play Buttons
 * - Black-and-crimson ASUS ROG gaming chair + dual curved monitors (PUBG map + live OBS chat) + boom mic
 * - Perspective dark-walnut hardwood floor with subtle RGB rim reflection
 */
export const StreamRoomBackdrop: React.FC<BackdropProps> = ({ W, t, photoPos }) => {
  const floorY = 760;
  const recBlink = Math.sin(t * 5.0) > 0 ? 1 : 0.25;
  const ledPulse = 0.84 + Math.sin(t * 2.8) * 0.16;

  return (
    <g>
      <defs>
        <linearGradient id="srWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#171b24" />
          <stop offset="55%" stopColor="#212633" />
          <stop offset="100%" stopColor="#1a1d28" />
        </linearGradient>
        <linearGradient id="srFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a3c29" />
          <stop offset="100%" stopColor="#3c261a" />
        </linearGradient>
        <linearGradient id="srCabGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b5cff" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.18} />
        </linearGradient>
      </defs>

      {/* Main Dark Architectural Wall */}
      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#srWall)" />

      {/* Subtle architectural groove lines across the charcoal panels */}
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={i * 170} y1={-40} x2={i * 170} y2={floorY} stroke="#11141c" strokeWidth={3} opacity={0.65} />
      ))}
      {[180, 355, 530].map((hy) => (
        <line key={hy} x1={-120} y1={hy} x2={W + 120} y2={hy} stroke="#11141c" strokeWidth={2.5} opacity={0.45} />
      ))}

      {/* Top Ceiling Cove Strip */}
      <rect x={-80} y={0} width={W + 160} height={24} fill="#10131a" stroke={INK} strokeWidth={3} />
      <rect x={20} y={24} width={640} height={7} fill="#00f5d4" opacity={0.75 * ledPulse} />
      <rect x={660} y={24} width={600} height={7} fill="#ffd166" opacity={0.75 * ledPulse} />
      <rect x={1260} y={24} width={640} height={7} fill="#a855f7" opacity={0.75 * ledPulse} />

      {/* LEFT FEATURE WALL: Iconic V-Shaped Warm-Amber Diagonal LED Bars (from real rambo_room_2.jpg!) */}
      <g opacity={0.95}>
        {/* Outer soft amber wall wash */}
        <polygon points="88,80 120,80 340,680 308,680" fill="#ffb703" opacity={0.14 * ledPulse} />
        <polygon points="560,80 592,80 340,680 308,680" fill="#ffb703" opacity={0.14 * ledPulse} />
        {/* Crisp glowing V LED tubes */}
        <line x1={96} y1={65} x2={324} y2={672} stroke="#ffcf5c" strokeWidth={13} strokeLinecap="round" opacity={ledPulse} />
        <line x1={96} y1={65} x2={324} y2={672} stroke="#fff8dc" strokeWidth={5} strokeLinecap="round" />
        <line x1={554} y1={65} x2={324} y2={672} stroke="#ffcf5c" strokeWidth={13} strokeLinecap="round" opacity={ledPulse} />
        <line x1={554} y1={65} x2={324} y2={672} stroke="#fff8dc" strokeWidth={5} strokeLinecap="round" />
        {/* Secondary small inner accent chevron */}
        <line x1={182} y1={65} x2={324} y2={446} stroke="#f59e0b" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
        <line x1={468} y1={65} x2={324} y2={446} stroke="#f59e0b" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      </g>

      {/* Neon Sign: TUI TÊN BÔ (cleanly framed, shifts left & slightly lower when right Polaroid is active!) */}
      <g transform={photoPos === "right" ? "translate(120, 134)" : "translate(680, 92)"}>
        <rect x={-6} y={-6} width={572} height={116} rx={24} fill="#ffd166" opacity={0.16 * ledPulse} />
        <rect x={0} y={0} width={560} height={104} rx={20} fill="#141824" stroke="#ffd166" strokeWidth={6} />
        <rect x={12} y={12} width={536} height={80} rx={12} fill="none" stroke="#ff6b6b" strokeWidth={2.5} opacity={0.75} />
        <circle cx={58} cy={52} r={14} fill="#e63946" opacity={recBlink} />
        <text x={306} y={67} textAnchor="middle" fill="#ffd166" fontFamily={FONT} fontWeight={900} fontSize={44} letterSpacing={2.2}>
          TUI TÊN BÔ
        </text>
        <text x={498} y={62} textAnchor="middle" fill="#ff8fa3" fontFamily={FONT} fontWeight={800} fontSize={14} letterSpacing={1.5}>
          LIVE
        </text>
      </g>

      {/* YouTube Gold & Silver Play Buttons (from real 2.3M sub studio!) */}
      {photoPos !== "right" && (
        <g transform="translate(115, 255)">
          {/* Gold Play Button */}
          <rect x={0} y={0} width={108} height={140} rx={8} fill="#d4af37" stroke={INK} strokeWidth={4} />
          <rect x={10} y={10} width={88} height={120} rx={5} fill="#f4d35e" stroke="#9e7b1c" strokeWidth={2.5} />
          <rect x={28} y={32} width={52} height={36} rx={9} fill="#fff3b0" stroke="#9e7b1c" strokeWidth={2.5} />
          <polygon points="48,41 48,59 64,50" fill="#9e7b1c" />
          <line x1={26} y1={90} x2={82} y2={90} stroke="#9e7b1c" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={34} y1={104} x2={74} y2={104} stroke="#9e7b1c" strokeWidth={2.5} strokeLinecap="round" />
          {/* Silver Play Button */}
          <g transform="translate(128, 12)">
            <rect x={0} y={0} width={92} height={120} rx={7} fill="#cbd5e1" stroke={INK} strokeWidth={4} />
            <rect x={8} y={8} width={76} height={104} rx={4} fill="#e2e8f0" stroke="#64748b" strokeWidth={2} />
            <rect x={22} y={28} width={48} height={32} rx={8} fill="#f8fafc" stroke="#64748b" strokeWidth={2} />
            <polygon points="41,36 41,52 54,44" fill="#64748b" />
            <line x1={22} y1={78} x2={70} y2={78} stroke="#64748b" strokeWidth={3} strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* CENTER-BACK: Deep Charcoal Pleated Curtains (from real rambo_room_1.jpg!) */}
      <g transform="translate(650, 222)">
        <rect x={0} y={0} width={610} height={325} fill="#1d2b44" stroke={INK} strokeWidth={4.5} />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect
            key={i}
            x={i * 43.5}
            y={0}
            width={43.5}
            height={325}
            fill={i % 2 === 0 ? "#243452" : "#18243b"}
            stroke="#0f172a"
            strokeWidth={1.8}
          />
        ))}
        {/* Top curtain rail */}
        <rect x={-16} y={-8} width={642} height={16} rx={6} fill="#334155" stroke={INK} strokeWidth={3.5} />
      </g>

      {/* RIGHT: Tall Illuminated Glass Collectible Display Cabinet (Blue-Purple LED glow + Bearbrick & Goku!) */}
      <g transform="translate(1355, 110)">
        <rect x={0} y={0} width={445} height={650} rx={12} fill="#111622" stroke={INK} strokeWidth={5.5} />
        {/* Inner LED blue-purple wash */}
        <rect x={16} y={16} width={413} height={618} rx={6} fill="url(#srCabGlow)" stroke="#38bdf8" strokeWidth={2.5} opacity={0.92} />
        {/* Horizontal glass shelves + strip lights */}
        {[178, 338, 498].map((sy, idx) => (
          <g key={idx}>
            <rect x={18} y={sy} width={409} height={10} fill="#1e293b" stroke={INK} strokeWidth={2.5} />
            <rect x={24} y={sy + 10} width={397} height={4} fill="#72efdd" opacity={0.75 * ledPulse} />
          </g>
        ))}
        {/* Shelf 1: Mini Trophy + Helmet + Gold Cap */}
        <g transform="translate(95, 115)">
          <path d="M -22 -24 L 22 -24 L 16 18 Q 0 28 -16 18 Z" fill="#ffd166" stroke={INK} strokeWidth={3.2} />
          <rect x={-8} y={24} width={16} height={24} fill="#f4a261" stroke={INK} strokeWidth={2.8} />
          <rect x={-24} y={46} width={48} height={14} rx={4} fill="#ffd166" stroke={INK} strokeWidth={2.8} />
        </g>
        {/* Level 3 Helmet */}
        <g transform="translate(228, 134)">
          <path d="M -32 22 C -32 -28 32 -28 32 22 L 28 38 L -28 38 Z" fill="#4b5563" stroke={INK} strokeWidth={3.5} />
          <rect x={-22} y={4} width={44} height={12} rx={3} fill="#111827" stroke={INK} strokeWidth={2.5} />
          <line x1={-16} y1={10} x2={16} y2={10} stroke="#72efdd" strokeWidth={3} opacity={0.7} />
        </g>
        {/* Refund miniature framed plaque */}
        <g transform="translate(348, 126)">
          <rect x={-36} y={-40} width={72} height={82} rx={6} fill="#1b1416" stroke="#a81d25" strokeWidth={3.5} />
          <image href={staticFile("tui_ten_bo/props/refund_wall_logo.png")} x={-28} y={-30} width={56} height={56} preserveAspectRatio="xMidYMid meet" />
        </g>

        {/* Shelf 2: Silver Chrome Bearbrick (from real rambo_room_2.jpg!) & Cute Goku Figure */}
        <g transform="translate(115, 256)">
          {/* Bear ears */}
          <circle cx={-16} cy={-38} r={9} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
          <circle cx={16} cy={-38} r={9} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
          <rect x={-22} y={-34} width={44} height={36} rx={14} fill="#e2e8f0" stroke={INK} strokeWidth={3} />
          <rect x={-20} y={4} width={40} height={46} rx={10} fill="#cbd5e1" stroke={INK} strokeWidth={3} />
          <rect x={-18} y={50} width={15} height={32} rx={6} fill="#94a3b8" stroke={INK} strokeWidth={3} />
          <rect x={3} y={50} width={15} height={32} rx={6} fill="#94a3b8" stroke={INK} strokeWidth={3} />
        </g>
        {/* Anime Spiky-Hair Goku Figure */}
        <g transform="translate(268, 256)">
          <polygon points="-24,-34 -10,-48 -4,-30 6,-52 14,-30 28,-40 20,-18 -20,-18" fill="#1e2026" stroke={INK} strokeWidth={2.8} />
          <circle cx={0} cy={-16} r={18} fill="#f7cfb0" stroke={INK} strokeWidth={3} />
          <rect x={-20} y={4} width={40} height={46} rx={8} fill="#f97316" stroke={INK} strokeWidth={3} />
          <rect x={-16} y={4} width={32} height={14} fill="#1d4ed8" />
          <rect x={-20} y={40} width={40} height={10} fill="#1d4ed8" />
          <rect x={-16} y={50} width={13} height={32} rx={5} fill="#f97316" stroke={INK} strokeWidth={3} />
          <rect x={3} y={50} width={13} height={32} rx={5} fill="#f97316" stroke={INK} strokeWidth={3} />
        </g>
        {/* Red Gundam / Iron Man bust */}
        <g transform="translate(366, 286)">
          <rect x={-24} y={-22} width={48} height={54} rx={12} fill="#dc2626" stroke={INK} strokeWidth={3} />
          <rect x={-14} y={-8} width={28} height={12} rx={4} fill="#ffd166" stroke={INK} strokeWidth={2.5} />
          <rect x={-28} y={32} width={56} height={20} rx={6} fill="#334155" stroke={INK} strokeWidth={3} />
        </g>

        {/* Shelf 3: Shoebox / Collectible Boxes */}
        <g transform="translate(46, 405)">
          <rect x={0} y={16} width={108} height={74} rx={6} fill="#f97316" stroke={INK} strokeWidth={3.2} />
          <rect x={122} y={8} width={118} height={82} rx={6} fill="#1e293b" stroke={INK} strokeWidth={3.2} />
          <rect x={136} y={24} width={90} height={14} rx={4} fill="#e63946" />
          <rect x={256} y={24} width={98} height={66} rx={6} fill="#38bdf8" stroke={INK} strokeWidth={3.2} />
        </g>

        {/* Shelf 4: Red/White Sneakers */}
        {[82, 224, 344].map((sx, i) => (
          <g key={i} transform={`translate(${sx}, 590)`}>
            <path d="M -38 0 L 28 0 Q 46 2 44 26 L -40 26 Z" fill={i === 0 ? "#dc2626" : i === 1 ? "#f8fafc" : "#111827"} stroke={INK} strokeWidth={3.2} />
            <rect x={-40} y={20} width={84} height={9} rx={3} fill="#fff" stroke={INK} strokeWidth={2.4} />
          </g>
        ))}

        {/* Vertical glass mullions + sheen */}
        <line x1={222} y1={16} x2={222} y2={634} stroke="#1f2937" strokeWidth={5} />
        <polygon points="48,18 118,18 42,480 18,480" fill="#ffffff" opacity={0.05} />
      </g>

      {/* Center Streamer Desk Setup with Dual Curved Monitors, Boom Mic & ROG Chair */}
      <g transform="translate(520, 442)">
        {/* Black & Crimson ASUS ROG Gaming Chair tucked cleanly behind desk */}
        <g transform="translate(435, -36)">
          <path d="M -68 20 C -68 -16 68 -16 68 20 L 76 185 L -76 185 Z" fill="#181b22" stroke={INK} strokeWidth={4.5} />
          <path d="M -52 12 L -28 18 L -34 148 L -58 148 Z" fill="#a81d25" />
          <path d="M 52 12 L 28 18 L 34 148 L 58 148 Z" fill="#a81d25" />
          <rect x={-36} y={20} width={72} height={36} rx={12} fill="#262a34" stroke={INK} strokeWidth={3.5} />
          <path d="M -12 38 L 12 30 L 4 44 Z" fill="#e63946" />
        </g>

        {/* Desk Body & Top Surface */}
        <rect x={0} y={178} width={870} height={140} fill="#2b1f1a" stroke={INK} strokeWidth={5} />
        <rect x={-18} y={156} width={906} height={28} rx={8} fill="#5c3e2e" stroke={INK} strokeWidth={5} />
        {/* Under-desk RGB strip */}
        <rect x={14} y={184} width={842} height={7} fill="#a855f7" opacity={0.85 * ledPulse} />

        {/* Left Monitor (PUBG Game HUD / Map) */}
        <rect x={125} y={14} width={285} height={138} rx={10} fill="#0e1118" stroke={INK} strokeWidth={5} />
        <rect x={137} y={26} width={261} height={114} rx={5} fill="#27473e" />
        <circle cx={266} cy={82} r={34} fill="none" stroke="#72efdd" strokeWidth={4} />
        <rect x={148} y={36} width={68} height={16} rx={3} fill="#ffd166" />
        <rect x={320} y={36} width={62} height={16} rx={3} fill="#e63946" />
        <rect x={252} y={150} width={30} height={12} fill="#334155" stroke={INK} strokeWidth={3} />

        {/* Right Monitor (Live Stream Chat & Audio Waveform) */}
        <rect x={455} y={14} width={285} height={138} rx={10} fill="#0e1118" stroke={INK} strokeWidth={5} />
        <rect x={467} y={26} width={261} height={114} rx={5} fill="#181c2e" />
        {[42, 62, 82, 102, 120].map((cy, i) => (
          <g key={i}>
            <circle cx={484} cy={cy} r={6} fill={["#ffd166", "#72efdd", "#ff8fa3", "#c77dff", "#4ade80"][i]} />
            <rect x={498} y={cy - 4} width={[142, 184, 126, 168, 112][i]} height={8} rx={4} fill="#cbd5e1" opacity={0.78} />
          </g>
        ))}
        <rect x={582} y={150} width={30} height={12} fill="#334155" stroke={INK} strokeWidth={3} />

        {/* Studio White Monitor Speakers */}
        <rect x={38} y={64} width={62} height={92} rx={8} fill="#e2e8f0" stroke={INK} strokeWidth={4} />
        <circle cx={69} cy={90} r={12} fill="#1e293b" />
        <circle cx={69} cy={126} r={20} fill="#334155" stroke="#1e293b" strokeWidth={3} />
        <rect x={766} y={64} width={62} height={92} rx={8} fill="#e2e8f0" stroke={INK} strokeWidth={4} />
        <circle cx={797} cy={90} r={12} fill="#1e293b" />
        <circle cx={797} cy={126} r={20} fill="#334155" stroke="#1e293b" strokeWidth={3} />

        {/* Articulated Boom Mic Arm */}
        <path d="M 432 156 L 432 98 L 412 84" fill="none" stroke="#475569" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={392} y={54} width={30} height={54} rx={15} fill="#1e293b" stroke={INK} strokeWidth={3.5} />
        <line x1={398} y1={72} x2={416} y2={72} stroke="#94a3b8" strokeWidth={2.5} />
        <line x1={398} y1={82} x2={416} y2={82} stroke="#94a3b8" strokeWidth={2.5} />

        {/* RGB Desk Mat & Mechanical Keyboard */}
        <rect x={290} y={160} width={285} height={14} rx={4} fill="#111827" stroke="#00f5d4" strokeWidth={2} />
      </g>

      {/* Architectural Baseboard Molding */}
      <rect x={-120} y={floorY - 22} width={W + 240} height={24} fill="#261c18" stroke={INK} strokeWidth={4} />

      {/* Rich Dark Walnut Perspective Wood Plank Floor (y = 760..1080) */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="url(#srFloor)" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      {/* Subtle ambient LED rim pool along baseboard */}
      <rect x={-120} y={floorY + 2} width={W + 240} height={22} fill="#ffcf5c" opacity={0.12} />
      {[825, 905, 995].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#2f1d13" strokeWidth={3} />
      ))}
      {Array.from({ length: 15 }).map((_, i) => {
        const topX = 40 + i * 136;
        const botX = 960 + (topX - 960) * 1.48;
        return <line key={i} x1={topX} y1={floorY} x2={botX} y2={1120} stroke="#2f1d13" strokeWidth={2.6} opacity={0.8} />;
      })}
    </g>
  );
};
