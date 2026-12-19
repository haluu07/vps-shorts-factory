import React from "react";

const INK = "#241914";
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

export const Cloud: React.FC<{ x: number; y: number; s?: number; fill?: string; opacity?: number }> = ({
  x,
  y,
  s = 1,
  fill = "#ffffff",
  opacity = 0.92,
}) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s})`} opacity={opacity}>
    <path
      d="M -68 20 C -88 20 -96 0 -78 -10 C -80 -32 -50 -42 -32 -28 C -20 -52 24 -52 38 -26 C 60 -36 86 -18 76 4 C 90 12 82 28 64 28 L -58 28 C -64 28 -68 24 -68 20 Z"
      fill={fill}
      stroke={INK}
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
  </g>
);

export const PalmTree: React.FC<{ x: number; y: number; s?: number; flip?: boolean; swayDeg?: number }> = ({
  x,
  y,
  s = 1,
  flip = false,
  swayDeg = 0,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${flip ? -s : s}, ${s})`}>
    <path d="M -18 0 C -8 -90 14 -195 44 -300 L 66 -296 C 42 -192 26 -90 18 0 Z" fill="#9c6b44" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {[55, 115, 175, 235].map((hy, i) => (
      <path key={i} d={`M ${-8 + i * 10} ${-hy} Q ${12 + i * 10} ${-hy + 8} ${24 + i * 10} ${-hy}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.55} />
    ))}
    <g transform={`translate(56, -298) rotate(${swayDeg.toFixed(2)})`}>
      {[
        { rot: -145, len: 150, col: "#43a047" },
        { rot: -102, len: 168, col: "#56b858" },
        { rot: -55, len: 145, col: "#3d8f40" },
        { rot: -8, len: 165, col: "#4ea850" },
        { rot: 36, len: 142, col: "#357f38" },
        { rot: 85, len: 120, col: "#43a047" },
      ].map((f, idx) => (
        <path key={idx} d={`M 0 0 Q ${f.len * 0.45} -42 ${f.len} 18 Q ${f.len * 0.5} 12 0 12 Z`} fill={f.col} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${f.rot})`} />
      ))}
      <circle cx={-8} cy={12} r={14} fill="#7b4f2b" stroke={INK} strokeWidth={3.5} />
      <circle cx={12} cy={14} r={13} fill="#6b4423" stroke={INK} strokeWidth={3.5} />
    </g>
  </g>
);

const LotusCluster: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${s})`}>
    <ellipse cx={-34} cy={10} rx={36} ry={12} fill="#4fa858" stroke={INK} strokeWidth={3.5} />
    <ellipse cx={30} cy={14} rx={42} ry={13} fill="#3f9447" stroke={INK} strokeWidth={3.5} />
    <ellipse cx={0} cy={2} rx={32} ry={10} fill="#5ec266" stroke={INK} strokeWidth={3.5} />
    <g transform="translate(2, -16)">
      <path d="M 0 18 C -22 14 -26 -6 -10 -12 C -4 -20 4 -20 10 -12 C 26 -6 22 14 0 18 Z" fill="#ff99b8" stroke={INK} strokeWidth={3.5} />
      <path d="M 0 16 C -10 10 -12 -10 0 -22 C 12 -10 10 10 0 16 Z" fill="#ffc2d4" stroke={INK} strokeWidth={3.2} />
    </g>
  </g>
);

interface BaseProps {
  W: number;
  t: number;
  photoPos?: "left" | "right" | "center";
}

// 1. CAO LÃNH MEKONG RIVER SUNSET (polished with hanging riverside lanterns & bridge rails!)
export const CaoLanhRiverBackdrop: React.FC<BaseProps> = ({ W, t }) => {
  const floorY = 760;
  const cloudDrift = (t * 14) % 2200;
  const boatBob1 = Math.sin(t * 2.1) * 4;
  const boatBob2 = Math.cos(t * 1.8) * 3.5;
  const sway = Math.sin(t * 1.4) * 2.6;
  return (
    <g>
      <defs>
        <linearGradient id="boSkySunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff8e58" />
          <stop offset="52%" stopColor="#ffcf75" />
          <stop offset="100%" stopColor="#ffeab8" />
        </linearGradient>
        <linearGradient id="boWaterSunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffb76b" />
          <stop offset="48%" stopColor="#e89a66" />
          <stop offset="100%" stopColor="#7f756b" />
        </linearGradient>
      </defs>
      <rect x={-120} y={-80} width={W + 240} height={600} fill="url(#boSkySunset)" />
      <circle cx={960} cy={430} r={122} fill="#fff3c4" opacity={0.95} stroke="#ffcf70" strokeWidth={8} />
      <Cloud x={-120 + (cloudDrift % 2160)} y={170} s={1.2} fill="#fff7e2" />
      <Cloud x={1480 - (cloudDrift * 0.45) % 1800} y={240} s={0.95} fill="#ffe9be" />
      <Cloud x={560 + (cloudDrift * 0.25) % 1500} y={130} s={0.85} fill="#fff3d1" opacity={0.82} />

      <path d="M -100 495 Q 180 415 410 475 Q 600 430 820 492 L 820 535 L -100 535 Z" fill="#4a7c4e" stroke={INK} strokeWidth={4} />
      <path d="M 1100 492 Q 1340 420 1560 470 Q 1780 410 2020 485 L 2020 535 L 1100 535 Z" fill="#426e45" stroke={INK} strokeWidth={4} />
      <g transform="translate(275, 446)">
        <rect x={0} y={26} width={82} height={38} fill="#e6c79c" stroke={INK} strokeWidth={3.5} />
        <polygon points="-12,28 41,-4 94,28" fill="#a85b3a" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <rect x={28} y={38} width={22} height={26} fill="#5c3e2e" />
      </g>
      <g transform="translate(1520, 440)">
        <rect x={0} y={26} width={86} height={42} fill="#d9b78a" stroke={INK} strokeWidth={3.5} />
        <polygon points="-12,28 43,-6 98,28" fill="#9c4f31" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <rect x={30} y={42} width={24} height={26} fill="#5c3e2e" />
      </g>

      <rect x={-120} y={502} width={W + 240} height={265} fill="url(#boWaterSunset)" stroke={INK} strokeWidth={4} />
      {[535, 570, 610, 650, 695].map((ry, i) => (
        <rect key={ry} x={820 + Math.sin(t * 2 + i) * 16 + i * 18} y={ry} width={280 - i * 36} height={11} rx={6} fill="#fff3c4" opacity={0.75 - i * 0.1} />
      ))}

      {/* Arched Wooden Mekong Bridge w/ Railing Posts */}
      <g>
        <path d="M 650 515 Q 960 408 1270 515 L 1270 534 Q 960 428 650 534 Z" fill="#8b5a34" stroke={INK} strokeWidth={4} />
        <path d="M 650 492 Q 960 385 1270 492" fill="none" stroke="#6e4425" strokeWidth={5} />
        {[740, 845, 960, 1075, 1180].map((px) => (
          <rect key={px} x={px - 7} y={452 + Math.abs(px - 960) * 0.14} width={14} height={86} fill="#6e4425" stroke={INK} strokeWidth={3} />
        ))}
      </g>

      <g transform={`translate(560, ${595 + boatBob1})`}>
        <path d="M -92 0 L 92 0 C 74 32 -74 32 -92 0 Z" fill="#7a4c28" stroke={INK} strokeWidth={4} />
        <path d="M -68 -8 Q -20 -48 28 -8 Z" fill="#c9a573" stroke={INK} strokeWidth={3.5} />
        <line x1={30} y1={-4} x2={86} y2={24} stroke="#5c3a21" strokeWidth={5} strokeLinecap="round" />
      </g>
      <g transform={`translate(1355, ${622 + boatBob2}) scale(0.86)`}>
        <path d="M -92 0 L 92 0 C 74 32 -74 32 -92 0 Z" fill="#6b4122" stroke={INK} strokeWidth={4} />
        <path d="M -60 -6 Q -10 -42 36 -6 Z" fill="#b89362" stroke={INK} strokeWidth={3.5} />
      </g>

      <LotusCluster x={180} y={718} s={1.15} />
      <LotusCluster x={390} y={734} s={0.85} />
      <LotusCluster x={1560} y={730} s={0.92} />
      <LotusCluster x={1755} y={716} s={1.15} />
      <PalmTree x={92} y={760} s={1.26} swayDeg={sway} />
      <PalmTree x={1835} y={760} s={1.18} flip swayDeg={-sway} />

      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#b87e4b" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      <rect x={-120} y={floorY} width={W + 240} height={18} fill="#d49c68" stroke={INK} strokeWidth={3.5} />
      {Array.from({ length: 17 }).map((_, i) => {
        const topX = -60 + i * 128;
        const botX = 960 + (topX - 960) * 1.48;
        return <line key={i} x1={topX} y1={floorY + 18} x2={botX} y2={1120} stroke={INK} strokeWidth={3.2} opacity={0.65} />;
      })}
      {[835, 920, 1015].map((hy) => (
        <line key={hy} x1={-120} y1={hy} x2={W + 120} y2={hy} stroke="#7c4e2a" strokeWidth={2.5} opacity={0.5} />
      ))}
    </g>
  );
};

// 2. FLOWER STALL CAO LÃNH (upgraded with shophouse roofs/balconies, cute parked scooter, AC box & richer flowers!)
export const FlowerStallBackdrop: React.FC<BaseProps> = ({ W, t, photoPos }) => {
  const floorY = 760;
  const cloudX = (t * 16) % 2100;
  return (
    <g>
      <rect x={-120} y={-80} width={W + 240} height={850} fill="#7acaff" />
      <Cloud x={210 + (cloudX * 0.4) % 1600} y={130} s={1.05} />
      <Cloud x={1480 - (cloudX * 0.35) % 1400} y={175} s={0.9} />

      {/* Distant Vietnamese Pastel Shophouses w/ Terracotta Roofs & Balconies */}
      {(photoPos === "left"
        ? [{ x: 180, w: 210, h: 430, col: "#f7e0b5" }, { x: 410, w: 230, h: 495, col: "#f2cfb0" }, { x: 660, w: 220, h: 415, col: "#d9e8cb" }]
        : [{ x: 1180, w: 210, h: 430, col: "#f7e0b5" }, { x: 1410, w: 240, h: 495, col: "#f2cfb0" }, { x: 1670, w: 280, h: 415, col: "#d9e8cb" }]
      ).map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={floorY - b.h} width={b.w} height={b.h} fill={b.col} stroke={INK} strokeWidth={4} />
          <polygon points={`${b.x - 10},${floorY - b.h} ${b.x + b.w / 2},${floorY - b.h - 42} ${b.x + b.w + 10},${floorY - b.h}`} fill="#c85a32" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={b.x + 36} y={floorY - b.h + 70} width={52} height={74} rx={4} fill="#89b8d4" stroke={INK} strokeWidth={3.5} />
          <rect x={b.x + 112} y={floorY - b.h + 70} width={52} height={74} rx={4} fill="#89b8d4" stroke={INK} strokeWidth={3.5} />
          {/* Iron balcony railing */}
          <rect x={b.x + 20} y={floorY - b.h + 178} width={b.w - 40} height={42} fill="none" stroke={INK} strokeWidth={3.5} />
          <line x1={b.x + 20} y1={floorY - b.h + 198} x2={b.x + b.w - 20} y2={floorY - b.h + 198} stroke={INK} strokeWidth={2.5} />
          {/* Little street rolling shutter door */}
          <rect x={b.x + 32} y={floorY - 140} width={b.w - 64} height={140} fill="#9ca3af" stroke={INK} strokeWidth={3.5} />
        </g>
      ))}

      {/* Big Lush Cartoon Tree on Far Left */}
      <g transform="translate(86, 0)">
        <rect x={-38} y={320} width={76} height={445} fill="#8c5a32" stroke={INK} strokeWidth={5} />
        <circle cx={-35} cy={290} r={115} fill="#4fae55" stroke={INK} strokeWidth={5} />
        <circle cx={75} cy={260} r={105} fill="#5ec266" stroke={INK} strokeWidth={5} />
        <circle cx={20} cy={185} r={120} fill="#469e4d" stroke={INK} strokeWidth={5} />
      </g>

      {/* Main Yellow Hometown Shophouse ("HOA TƯƠI CAO LÃNH") */}
      <g transform={photoPos === "left" ? "translate(900, 195)" : "translate(275, 195)"}>
        <rect x={0} y={0} width={845} height={565} fill="#f7d06b" stroke={INK} strokeWidth={5.5} />
        <rect x={-18} y={-28} width={881} height={42} rx={8} fill="#d97b43" stroke={INK} strokeWidth={5} />
        {/* Tiny blue Vietnamese street plaque */}
        <rect x={28} y={34} width={118} height={34} rx={4} fill="#1d4ed8" stroke="#ffffff" strokeWidth={3} />
        <text x={87} y={57} textAnchor="middle" fill="#ffffff" fontFamily={FONT} fontWeight={800} fontSize={15}>
          CAO LÃNH
        </text>
        {/* Louvered wooden window & planter */}
        <g transform="translate(65, 155)">
          <rect x={0} y={0} width={155} height={195} rx={6} fill="#3d7a64" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={i} x1={14} y1={22 + i * 24} x2={141} y2={22 + i * 24} stroke={INK} strokeWidth={3} opacity={0.7} />
          ))}
          <line x1={77.5} y1={0} x2={77.5} y2={195} stroke={INK} strokeWidth={4.5} />
          <rect x={-12} y={190} width={179} height={28} rx={5} fill="#a85b3a" stroke={INK} strokeWidth={4} />
          <circle cx={26} cy={186} r={14} fill="#52b75b" stroke={INK} strokeWidth={3} />
          <circle cx={72} cy={182} r={16} fill="#ff6b6b" stroke={INK} strokeWidth={3} />
          <circle cx={118} cy={186} r={14} fill="#ffd166" stroke={INK} strokeWidth={3} />
        </g>

        {/* Teal & White Striped Awning */}
        <g transform="translate(290, 82)">
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={`M ${i * 48} 0 L ${(i + 1) * 48} 0 L ${(i + 1) * 48 + 8} 64 L ${i * 48 - 8} 64 Z`} fill={i % 2 === 0 ? "#2a9d8f" : "#fffdf5"} stroke={INK} strokeWidth={4} />
          ))}
        </g>

        {/* Signboard */}
        <rect x={274} y={168} width={520} height={112} rx={16} fill="#fffdf5" stroke="#d63f36" strokeWidth={7} />
        <text x={534} y={236} textAnchor="middle" fill="#d63f36" fontFamily={FONT} fontWeight={900} fontSize={36} letterSpacing={0.6}>
          HOA TƯƠI CAO LÃNH
        </text>

        {/* Stepped Wooden Flower Rack with Marigolds, Daisies & Roses */}
        <g transform="translate(295, 378)">
          <rect x={0} y={76} width={480} height={110} fill="#9c6639" stroke={INK} strokeWidth={4.5} />
          <rect x={18} y={36} width={444} height={46} fill="#b57a49" stroke={INK} strokeWidth={4.5} />
          {[
            { x: 52, col: "#ffb703", pot: "#577590" },
            { x: 138, col: "#ffd166", pot: "#8d6e63" },
            { x: 228, col: "#e63946", pot: "#457b9d" },
            { x: 318, col: "#ffffff", pot: "#6d597a" },
            { x: 404, col: "#ff9f1c", pot: "#577590" },
          ].map((fl, i) => (
            <g key={i} transform={`translate(${fl.x}, 46)`}>
              <polygon points="-24,0 24,0 18,46 -18,46" fill={fl.pot} stroke={INK} strokeWidth={3.5} />
              <circle cx={-12} cy={-16} r={18} fill="#4caf50" stroke={INK} strokeWidth={3.5} />
              <circle cx={14} cy={-14} r={18} fill="#43a047" stroke={INK} strokeWidth={3.5} />
              <circle cx={0} cy={-26} r={16} fill={fl.col} stroke={INK} strokeWidth={3.5} />
              <circle cx={-16} cy={-8} r={12} fill={fl.col} stroke={INK} strokeWidth={3} />
              <circle cx={16} cy={-8} r={12} fill={fl.col} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </g>
      </g>

      {/* Cute Parked Red Honda Wave Scooter beside the shop */}
      {photoPos !== "left" && (
        <g transform="translate(1285, 676)">
          <ellipse cx={64} cy={86} rx={72} ry={10} fill="#9c8f78" opacity={0.45} />
          <circle cx={22} cy={68} r={22} fill="#1f2937" stroke={INK} strokeWidth={4} />
          <circle cx={112} cy={68} r={22} fill="#1f2937" stroke={INK} strokeWidth={4} />
          <circle cx={22} cy={68} r={8} fill="#cbd5e1" />
          <circle cx={112} cy={68} r={8} fill="#cbd5e1" />
          <path d="M 10 56 L 44 42 L 88 42 L 106 20 L 122 24 L 116 58 Z" fill="#dc2626" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={38} y={32} width={44} height={12} rx={5} fill="#1f2937" stroke={INK} strokeWidth={3} />
        </g>
      )}

      {/* Utility Pole with Loa Phường */}
      <g transform={photoPos === "left" ? "translate(1790, 120)" : "translate(1530, 120)"}>
        <rect x={-16} y={0} width={32} height={640} fill="#c4c4be" stroke={INK} strokeWidth={4.5} />
        <line x1={-65} y1={95} x2={65} y2={95} stroke={INK} strokeWidth={5} />
        <polygon points="-14,120 -68,94 -68,158 -14,136" fill="#ecebe4" stroke={INK} strokeWidth={4} />
        <polygon points="14,120 68,94 68,158 14,136" fill="#ecebe4" stroke={INK} strokeWidth={4} />
        <path d="M -410 78 Q -190 120 -16 95" fill="none" stroke={INK} strokeWidth={3} opacity={0.75} />
        <path d="M 16 95 Q 240 130 460 72" fill="none" stroke={INK} strokeWidth={3} opacity={0.75} />
        <rect x={-26} y={240} width={52} height={62} rx={6} fill="#9e9ea6" stroke={INK} strokeWidth={4} />
        <rect x={-18} y={395} width={36} height={18} fill="#ffd166" stroke={INK} strokeWidth={3} />
      </g>

      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#e8dcc4" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      {[830, 912, 1005].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#b8ab92" strokeWidth={3} />
      ))}
      {Array.from({ length: 13 }).map((_, i) => {
        const topX = 120 + i * 140;
        const botX = 960 + (topX - 960) * 1.45;
        return <line key={i} x1={topX} y1={floorY} x2={botX} y2={1120} stroke="#b8ab92" strokeWidth={3} />;
      })}
    </g>
  );
};

// 3. SAIGON EVENING STREET & BÁNH TRÁNG TRỘN STALL (upgraded with plastic street stools & neon café glow!)
export const SaigonBanhTrangBackdrop: React.FC<BaseProps> = ({ W, t }) => {
  const floorY = 760;
  const twinkle = 0.72 + Math.sin(t * 4.5) * 0.28;
  return (
    <g>
      <defs>
        <linearGradient id="sgSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b305c" />
          <stop offset="56%" stopColor="#724f82" />
          <stop offset="100%" stopColor="#f4978e" />
        </linearGradient>
      </defs>
      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#sgSky)" />

      {/* Detailed Saigon Shophouses w/ Glowing Windows & Balconies */}
      <rect x={60} y={240} width={310} height={520} fill="#f2d6b3" stroke={INK} strokeWidth={4.5} />
      <rect x={1410} y={195} width={440} height={565} fill="#d7c2e8" stroke={INK} strokeWidth={4.5} />
      {[1480, 1615, 1730].map((wx) => (
        <rect key={wx} x={wx} y={270} width={76} height={106} rx={8} fill="#ffd166" stroke={INK} strokeWidth={4} opacity={0.88} />
      ))}
      <rect x={1460} y={425} width={340} height={58} rx={12} fill="#1e1b2e" stroke="#f472b6" strokeWidth={4.5} />
      <text x={1630} y={463} textAnchor="middle" fill="#f9a8d4" fontFamily={FONT} fontWeight={900} fontSize={24} letterSpacing={2}>
        SÀI GÒN
      </text>

      {/* Cute Snack Stall: BÁNH TRÁNG TRỘN TRÂN MÈO */}
      <g transform="translate(175, 225)">
        <rect x={0} y={0} width={810} height={535} fill="#ffe6cc" stroke={INK} strokeWidth={5.5} />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M ${i * 67.5} 0 L ${(i + 1) * 67.5} 0 L ${(i + 1) * 67.5 + 8} 74 L ${i * 67.5 - 8} 74 Z`} fill={i % 2 === 0 ? "#ff6b6b" : "#fffdf5"} stroke={INK} strokeWidth={4} />
        ))}
        <rect x={54} y={108} width={702} height={104} rx={16} fill="#fffdf5" stroke="#ff6b6b" strokeWidth={7} />
        <text x={405} y={173} textAnchor="middle" fill="#c9364e" fontFamily={FONT} fontWeight={900} fontSize={32} letterSpacing={0.6}>
          BÁNH TRÁNG TRỘN TRÂN MÈO
        </text>
        <rect x={60} y={345} width={690} height={190} fill="#f4a261" stroke={INK} strokeWidth={5} />
        <rect x={44} y={325} width={722} height={28} rx={6} fill="#fffdf5" stroke={INK} strokeWidth={4.5} />
        {[140, 246, 352, 458, 564, 670].map((jx, i) => (
          <g key={i} transform={`translate(${jx}, 288)`}>
            <rect x={-26} y={-20} width={52} height={58} rx={8} fill="#fffdf5" stroke={INK} strokeWidth={3.5} />
            <rect x={-22} y={8} width={44} height={26} rx={4} fill={["#ffb703", "#e63946", "#52b788", "#f4a261", "#fb8500", "#ffd166"][i]} />
            <rect x={-28} y={-26} width={56} height={12} rx={4} fill="#ff6b6b" stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>

      {/* Iconic Vietnamese Red & Blue Plastic Street Stools */}
      {[{ x: 1058, col: "#dc2626" }, { x: 1138, col: "#2563eb" }].map((st, i) => (
        <g key={i} transform={`translate(${st.x}, 702)`}>
          <rect x={-26} y={0} width={52} height={16} rx={4} fill={st.col} stroke={INK} strokeWidth={3.5} />
          <line x1={-18} y1={16} x2={-24} y2={58} stroke={st.col} strokeWidth={10} strokeLinecap="round" />
          <line x1={18} y1={16} x2={24} y2={58} stroke={st.col} strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}

      {/* Overhead Twinkling Café String Lights */}
      <path d="M -20 110 Q 960 220 1940 100" fill="none" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 13 }).map((_, i) => {
        const lx = 100 + i * 144;
        const tNorm = (lx + 20) / 1960;
        const ly = (1 - tNorm) * (1 - tNorm) * 110 + 2 * (1 - tNorm) * tNorm * 220 + tNorm * tNorm * 100;
        return (
          <g key={i} transform={`translate(${lx}, ${ly + 14})`}>
            <circle cx={0} cy={0} r={22} fill="#ffd166" opacity={0.28 * twinkle} />
            <circle cx={0} cy={0} r={10} fill="#fff3c4" stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}

      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#d9cbbd" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      {[830, 912, 1005].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#b3a191" strokeWidth={3} />
      ))}
      {Array.from({ length: 13 }).map((_, i) => {
        const topX = 120 + i * 140;
        const botX = 960 + (topX - 960) * 1.45;
        return <line key={i} x1={topX} y1={floorY} x2={botX} y2={1120} stroke="#b3a191" strokeWidth={3} />;
      })}
    </g>
  );
};

// 4. GOLDEN-HOUR WORLD TRAVEL (LONDON) & HOMETOWN (ĐỒNG THÁP) OUTRO TERRACE — Major Architectural Upgrade!
export const WorldTravelOutroBackdrop: React.FC<BaseProps> = ({ W, t }) => {
  const floorY = 760;
  const cDrift = (t * 12) % 2100;
  return (
    <g>
      <defs>
        <linearGradient id="outroSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5278cc" />
          <stop offset="50%" stopColor="#ffa57d" />
          <stop offset="100%" stopColor="#ffe5a5" />
        </linearGradient>
      </defs>
      <rect x={-120} y={-80} width={W + 240} height={850} fill="url(#outroSky)" />
      <circle cx={960} cy={420} r={120} fill="#fff8d6" opacity={0.94} />
      <Cloud x={180 + (cDrift * 0.35) % 1600} y={145} s={1.08} fill="#fff8e8" />
      <Cloud x={1440 - (cDrift * 0.3) % 1400} y={205} s={0.92} fill="#ffe9c8" />

      {/* Left Horizon: Detailed London Eye Wheel + Elizabeth Tower (Big Ben) + Tower Bridge */}
      <g opacity={0.92}>
        {/* Misty London Eye Wheel */}
        <g transform="translate(765, 445)" stroke="#3e4d70" fill="none">
          <circle cx={0} cy={0} r={138} strokeWidth={7} />
          <circle cx={0} cy={0} r={118} strokeWidth={3} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI) / 6;
            return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 136} y2={Math.sin(a) * 136} strokeWidth={2.5} opacity={0.6} />;
          })}
          <line x1={-40} y1={170} x2={0} y2={0} strokeWidth={6} />
          <line x1={40} y1={170} x2={0} y2={0} strokeWidth={6} />
        </g>

        {/* Detailed Big Ben (Elizabeth Tower) */}
        <g transform="translate(150, 225)" fill="#4c5c7d" stroke={INK} strokeWidth={4} strokeLinejoin="round">
          <rect x={28} y={118} width={86} height={340} />
          <polygon points="20,118 71,24 122,118" />
          <line x1={71} y1={24} x2={71} y2={-6} strokeWidth={5} />
          <rect x={22} y={150} width={98} height={84} fill="#5c6e91" />
          <circle cx={71} cy={192} r={28} fill="#fff3b0" stroke="#d4af37" strokeWidth={5} />
          <line x1={71} y1={192} x2={71} y2={174} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={71} y1={192} x2={86} y2={198} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {[260, 310, 360].map((wy) => (
            <g key={wy} fill="#ffd166" opacity={0.6}>
              <rect x={44} y={wy} width={14} height={28} rx={3} />
              <rect x={84} y={wy} width={14} height={28} rx={3} />
            </g>
          ))}
        </g>

        {/* Detailed Tower Bridge (twin Victorian towers, walkways, suspension cables) */}
        <g transform="translate(305, 325)" fill="#56688a" stroke={INK} strokeWidth={4} strokeLinejoin="round">
          <rect x={20} y={108} width={68} height={265} />
          <polygon points="14,108 54,32 94,108" />
          <rect x={265} y={108} width={68} height={265} />
          <polygon points="259,108 299,32 339,108" />
          {/* Twin high-level walkways */}
          <rect x={88} y={136} width={177} height={18} fill="#3f4e6b" />
          <rect x={88} y={162} width={177} height={10} fill="#3f4e6b" />
          {/* Main road deck */}
          <rect x={-40} y={248} width={440} height={18} fill="#334155" />
          {/* Curved suspension cables */}
          <path d="M -36 248 Q 10 185 54 128" fill="none" stroke={INK} strokeWidth={4.5} />
          <path d="M 396 248 Q 350 185 299 128" fill="none" stroke={INK} strokeWidth={4.5} />
          {/* Warm gothic tower windows */}
          <rect x={42} y={176} width={24} height={36} rx={10} fill="#ffe5a5" opacity={0.75} />
          <rect x={287} y={176} width={24} height={36} rx={10} fill="#ffe5a5" opacity={0.75} />
        </g>
      </g>

      {/* Right Horizon: Warm Đồng Tháp Palm Grove & Stilt Roofs */}
      <g transform="translate(1330, 500)">
        <rect x={0} y={55} width={120} height={60} fill="#e6c79c" stroke={INK} strokeWidth={4} />
        <polygon points="-14,58 60,12 134,58" fill="#a85b3a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <PalmTree x={1560} y={695} s={1.14} flip swayDeg={Math.sin(t * 1.4) * 2.2} />
      <PalmTree x={1745} y={695} s={0.96} flip swayDeg={-Math.sin(t * 1.6) * 2.5} />

      <path d="M -120 620 Q 480 545 960 615 Q 1440 540 2020 620 L 2020 715 L -120 715 Z" fill="#5e7a62" stroke={INK} strokeWidth={4} />

      {/* Classical Ornate Stone Terrace Balustrade + Marigold Flower Pots */}
      <rect x={-120} y={662} width={W + 240} height={24} fill="#f2e9d8" stroke={INK} strokeWidth={4.5} />
      <rect x={-120} y={686} width={W + 240} height={74} fill="#dfd2bc" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 18 }).map((_, i) => (
        <rect key={i} x={30 + i * 110} y={694} width={44} height={58} rx={10} fill="#f7f1e6" stroke={INK} strokeWidth={3.5} />
      ))}
      {[84, 1835].map((px, i) => (
        <g key={i} transform={`translate(${px}, 662)`}>
          <polygon points="-24,0 24,0 18,-38 -18,-38" fill="#c86b42" stroke={INK} strokeWidth={3.5} />
          <circle cx={-12} cy={-48} r={14} fill="#ffb703" stroke={INK} strokeWidth={3} />
          <circle cx={12} cy={-48} r={14} fill="#ffd166" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-60} r={15} fill="#fb8500" stroke={INK} strokeWidth={3} />
        </g>
      ))}

      {/* Clean Cream Stone Terrace Floor */}
      <rect x={-120} y={floorY} width={W + 240} height={360} fill="#e8dcc8" />
      <line x1={-120} y1={floorY} x2={W + 120} y2={floorY} stroke={INK} strokeWidth={5} />
      {[830, 912, 1005].map((ty) => (
        <line key={ty} x1={-120} y1={ty} x2={W + 120} y2={ty} stroke="#bfb097" strokeWidth={3} />
      ))}
      {Array.from({ length: 13 }).map((_, i) => {
        const topX = 120 + i * 140;
        const botX = 960 + (topX - 960) * 1.45;
        return <line key={i} x1={topX} y1={floorY} x2={botX} y2={1120} stroke="#bfb097" strokeWidth={3} />;
      })}
    </g>
  );
};
