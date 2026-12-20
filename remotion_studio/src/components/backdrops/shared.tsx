import React from "react";
import type { SceneSpec } from "../../types";

export const FONT = '"Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';

export interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
  shape?: "rect" | "circle" | "arch";
  rx?: number;
}

export interface DoorRect {
  x: number;
  y: number;
  w: number;
  h: number;
  slideMode?: boolean;
}

export interface ThemeBackdropProps {
  scene: SceneSpec;
  W: number;
  H: number;
  camX: number;
  p: number;
  t: number;
  crimson: boolean;
  clue: boolean;
  isDawn: boolean;
  knockShake: boolean;
  windowRect: WindowRect | null;
  renderWindowActors?: () => React.ReactNode;
  renderDoorActors?: () => React.ReactNode;
}

export function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

export function smoothstep(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

export const SignBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  bg?: string;
  fg?: string;
  fs?: number;
  rx?: number;
  border?: string;
}> = ({ x, y, w, h, text, bg = "#8a2222", fg = "#f4ede0", fs = 16, rx = 2, border = "#0c1015" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={bg} stroke={border} strokeWidth={3.5} />
    <text x={x + w * 0.5} y={y + h * 0.5 + fs * 0.36} textAnchor="middle" fill={fg} fontSize={fs} fontWeight={800} fontFamily={FONT}>
      {text}
    </text>
  </g>
);

export const ClueCard: React.FC<{ cx: number; cy: number; l1: string; l2: string; accent?: string }> = ({
  cx,
  cy,
  l1,
  l2,
  accent = "#e06c48",
}) => (
  <g>
    <rect x={cx - 122} y={cy - 44} width={244} height={88} rx={4} fill="#141112" stroke={accent} strokeWidth={3} />
    <rect x={cx - 116} y={cy - 38} width={232} height={76} rx={2} fill="none" stroke="rgba(255,220,160,0.18)" strokeWidth={1.2} />
    <text x={cx} y={cy - 10} textAnchor="middle" fill="#f5cc82" fontSize={14} fontWeight={800} fontFamily={FONT}>
      {l1}
    </text>
    <text x={cx} y={cy + 20} textAnchor="middle" fill="#ff7868" fontSize={14} fontWeight={800} fontFamily={FONT}>
      {l2}
    </text>
  </g>
);

export const HangingFixtureSvg: React.FC<{
  x: number;
  y: number;
  w: number;
  col: string;
  glowRgba: string;
  caged?: boolean;
}> = ({ x, y, w, col, glowRgba, caged = false }) => (
  <g>
    {w > 28 ? (
      <g>
        <line x1={x - w * 0.36} y1={0} x2={x - w * 0.36} y2={y} stroke="#10151b" strokeWidth={3} />
        <line x1={x + w * 0.36} y1={0} x2={x + w * 0.36} y2={y} stroke="#10151b" strokeWidth={3} />
        <rect x={x - w * 0.5 - 6} y={y - 5} width={w + 12} height={14} rx={4} fill="#1b222a" stroke="#0b0e12" strokeWidth={2} />
        <rect x={x - w * 0.5} y={y + 2} width={w} height={8} rx={3} fill={col} />
      </g>
    ) : (
      <g>
        <line x1={x} y1={0} x2={x} y2={y} stroke="#0e1217" strokeWidth={3.5} />
        <polygon points={`${x - 20},${y + 6} ${x + 20},${y + 6} ${x + 9},${y - 6} ${x - 9},${y - 6}`} fill="#1c2228" stroke="#0b0e12" strokeWidth={2} />
        <circle cx={x} cy={y + 11} r={9} fill={col} />
        {caged && <circle cx={x} cy={y + 11} r={14} fill="none" stroke="#2c343e" strokeWidth={2} strokeDasharray="4 3" />}
      </g>
    )}
    <ellipse cx={x} cy={y + 65} rx={210} ry={145} fill={glowRgba} />
  </g>
);

export const RainPuddleSvg: React.FC<{ cx: number; cy: number; rx: number; ry: number; t: number; tint?: string }> = ({
  cx,
  cy,
  rx,
  ry,
  t,
  tint = "rgba(95, 138, 170, 0.42)",
}) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={tint} stroke="rgba(180, 218, 245, 0.22)" strokeWidth={1.8} />
    {[0, 1].map((k) => {
      const cyc = (t * 1.1 + k * 0.5 + cx * 0.01) % 1.0;
      const a = ((1 - cyc) * 0.44).toFixed(2);
      return (
        <ellipse
          key={k}
          cx={cx + (k === 0 ? -rx * 0.16 : rx * 0.2)}
          cy={cy}
          rx={rx * (0.16 + cyc * 0.56)}
          ry={ry * (0.16 + cyc * 0.56)}
          fill="none"
          stroke={`rgba(215, 238, 255, ${a})`}
          strokeWidth={1.5}
        />
      );
    })}
  </g>
);

export const WindowRainStreaks: React.FC<{ x: number; y: number; w: number; h: number; t: number; count?: number }> = ({
  x,
  y,
  w,
  h,
  t,
  count = 12,
}) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const rx = x + ((i * 67 + t * 58) % (w + 20)) - 10;
      const ry = y + ((i * 89 + t * 310) % (h + 20)) - 10;
      return <line key={i} x1={rx} y1={ry} x2={rx - 7} y2={ry + 18} stroke="rgba(188, 222, 248, 0.28)" strokeWidth={1.6} />;
    })}
  </g>
);

export type InteriorMaterial =
  | "corrugated_steel"
  | "subway_tile"
  | "bunker_concrete"
  | "cold_steel_panel"
  | "pool_mosaic"
  | "cinema_velvet"
  | "raw_brick"
  | "granite_stone"
  | "vintage_barber_wood"
  | "riveted_hull"
  // Season 2 architectural interior materials
  | "quarantine_concrete"
  | "school_plaster_tile"
  | "ancient_wood_brick"
  | "log_cabin_timber"
  | "decayed_mansion_damask"
  | "cavern_limestone";

export const TexturedInteriorShell: React.FC<{
  material: InteriorMaterial;
  W: number;
  H: number;
  camX: number;
  crimson: boolean;
}> = ({ material, W, H, camX, crimson }) => {
  const wallBot = H * 0.72;
  const dadoTop = H * 0.55;

  if (material === "corrugated_steel") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2b1012" : "#222922"} />
        {Array.from({ length: 34 }).map((_, i) => (
          <rect
            key={i}
            x={-140 + i * 68 - (camX * 0.3) % 68}
            y={-40}
            width={24}
            height={dadoTop + 40}
            fill={crimson ? "rgba(65,16,20,0.35)" : "rgba(12,18,14,0.34)"}
          />
        ))}
        <rect x={-160} y={dadoTop} width={W + 320} height={wallBot - dadoTop} fill={crimson ? "#1e0a0c" : "#181e19"} />
        {/* Yellow-black safety hazard trim */}
        <rect x={-160} y={dadoTop - 10} width={W + 320} height={14} fill="#c99b26" />
        {Array.from({ length: 38 }).map((_, i) => (
          <polygon
            key={i}
            points={`${-160 + i * 62 - (camX * 0.35) % 62},${dadoTop - 10} ${-132 + i * 62 - (camX * 0.35) % 62},${dadoTop - 10} ${-144 + i * 62 - (camX * 0.35) % 62},${dadoTop + 4} ${-172 + i * 62 - (camX * 0.35) % 62},${dadoTop + 4}`}
            fill="#141814"
          />
        ))}
        {/* Oil-stained concrete weigh-booth floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#1f2320" />
        {[-5, -3, -1, 1, 3, 5].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.095 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.21 - camX * 0.65} y2={H + 40} stroke="rgba(8,10,8,0.52)" strokeWidth={2.5} />
        ))}
        <ellipse cx={W * 0.32 - camX * 0.5} cy={H * 0.88} rx={95} ry={18} fill="rgba(10,12,10,0.42)" />
      </g>
    );
  }

  if (material === "subway_tile") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2b1216" : "#1c3336"} />
        {/* Ceramic subway tile horizontal & staggered vertical grout */}
        {Array.from({ length: 12 }).map((_, r) => {
          const y = 12 + r * 48;
          return (
            <g key={r}>
              <line x1={-160} y1={y} x2={W + 160} y2={y} stroke="rgba(135, 222, 218, 0.14)" strokeWidth={1.8} />
              {Array.from({ length: 18 }).map((__, c) => {
                const vx = -140 + c * 124 + (r % 2) * 62 - (camX * 0.32) % 124;
                return <line key={c} x1={vx} y1={y} x2={vx} y2={y + 48} stroke="rgba(135, 222, 218, 0.12)" strokeWidth={1.6} />;
              })}
            </g>
          );
        })}
        <rect x={-160} y={dadoTop} width={W + 320} height={12} fill="#3f8f8c" />
        <rect x={-160} y={dadoTop + 12} width={W + 320} height={wallBot - dadoTop - 12} fill={crimson ? "#1e0b0f" : "#142629"} />
        {/* Linoleum teal/cream tiled floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#182a2d" />
        {[-6, -4, -2, 0, 2, 4, 6].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.08 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.19 - camX * 0.65} y2={H + 40} stroke="rgba(140, 232, 225, 0.16)" strokeWidth={2} />
        ))}
        <line x1={-160} y1={H * 0.80} x2={W + 160} y2={H * 0.80} stroke="rgba(140, 232, 225, 0.14)" strokeWidth={2} />
        <line x1={-160} y1={H * 0.90} x2={W + 160} y2={H * 0.90} stroke="rgba(140, 232, 225, 0.14)" strokeWidth={2} />
      </g>
    );
  }

  if (material === "bunker_concrete") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#281113" : "#24262a"} />
        {/* Overhead galvanized fire & drainage pipes */}
        <rect x={-160} y={H * 0.04} width={W + 320} height={14} fill="#171a1e" stroke="#0c0e10" strokeWidth={2} />
        <rect x={-160} y={H * 0.08} width={W + 320} height={10} fill="#5e2424" stroke="#0c0e10" strokeWidth={2} />
        {/* Concrete expansion joints & damp seepage */}
        {Array.from({ length: 8 }).map((_, i) => {
          const jx = -80 + i * 280 - (camX * 0.34) % 280;
          return (
            <g key={i}>
              <line x1={jx} y1={0} x2={jx} y2={wallBot} stroke="rgba(10,12,14,0.52)" strokeWidth={3} />
              <ellipse cx={jx + 90} cy={H * 0.34} rx={48} ry={86} fill="rgba(12,15,16,0.22)" />
            </g>
          );
        })}
        {/* Yellow-black parking garage wall stripe */}
        <rect x={-160} y={dadoTop} width={W + 320} height={wallBot - dadoTop} fill={crimson ? "#1c0a0d" : "#1b1d21"} />
        <rect x={-160} y={dadoTop - 6} width={W + 320} height={24} fill="#c29224" />
        <rect x={-160} y={dadoTop + 18} width={W + 320} height={8} fill="#111316" />
        {/* Damp garage floor with yellow bay lines */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#191c20" />
        <line x1={W * 0.22 - camX * 0.35} y1={wallBot} x2={W * 0.06 - camX * 0.65} y2={H + 40} stroke="rgba(218, 174, 48, 0.45)" strokeWidth={7} />
        <line x1={W * 0.78 - camX * 0.35} y1={wallBot} x2={W * 0.94 - camX * 0.65} y2={H + 40} stroke="rgba(218, 174, 48, 0.45)" strokeWidth={7} />
      </g>
    );
  }

  if (material === "cold_steel_panel") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#28141c" : "#1f3442"} />
        {/* Brushed stainless insulated coldroom vertical seams + frost rim */}
        {Array.from({ length: 14 }).map((_, i) => {
          const sx = -100 + i * 165 - (camX * 0.34) % 165;
          return (
            <g key={i}>
              <rect x={sx} y={-40} width={72} height={wallBot + 40} fill="rgba(210, 240, 255, 0.045)" />
              <line x1={sx} y1={-40} x2={sx} y2={wallBot} stroke="rgba(10, 22, 30, 0.58)" strokeWidth={3} />
              <line x1={sx + 3} y1={-40} x2={sx + 3} y2={wallBot} stroke="rgba(205, 242, 255, 0.24)" strokeWidth={1.6} />
            </g>
          );
        })}
        {/* Frost accumulation along floor baseboard */}
        <rect x={-160} y={wallBot - 18} width={W + 320} height={20} fill="rgba(180, 232, 250, 0.22)" />
        {/* Diamond-plate chilled aluminum floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#182934" />
        {[-5, -3, -1, 1, 3, 5].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.09 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.2 - camX * 0.65} y2={H + 40} stroke="rgba(175, 232, 255, 0.18)" strokeWidth={2} />
        ))}
        <ellipse cx={W * 0.5} cy={H * 0.94} rx={W * 0.6} ry={H * 0.12} fill="rgba(188, 236, 255, 0.14)" />
      </g>
    );
  }

  if (material === "pool_mosaic") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2a1016" : "#113344"} />
        {/* Fine cerulean mosaic grid */}
        {Array.from({ length: 14 }).map((_, r) => (
          <line key={r} x1={-160} y1={r * 42} x2={W + 160} y2={r * 42} stroke="rgba(120, 225, 248, 0.15)" strokeWidth={1.5} />
        ))}
        {Array.from({ length: 28 }).map((_, c) => {
          const vx = -140 + c * 82 - (camX * 0.34) % 82;
          return <line key={c} x1={vx} y1={-40} x2={vx} y2={wallBot} stroke="rgba(120, 225, 248, 0.13)" strokeWidth={1.5} />;
        })}
        {/* Turquoise & white poolside ceramic trim */}
        <rect x={-160} y={dadoTop} width={W + 320} height={14} fill="#46b8d2" />
        <rect x={-160} y={dadoTop + 14} width={W + 320} height={wallBot - dadoTop - 14} fill={crimson ? "#1d090e" : "#0c2533"} />
        {/* Wet anti-slip tile poolside deck */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#143242" />
        {[-6, -4, -2, 0, 2, 4, 6].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.085 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.19 - camX * 0.65} y2={H + 40} stroke="rgba(125, 232, 250, 0.24)" strokeWidth={2} />
        ))}
        <ellipse cx={W * 0.5} cy={H * 0.82} rx={W * 0.45} ry={H * 0.08} fill="rgba(70, 212, 238, 0.12)" />
      </g>
    );
  }

  if (material === "cinema_velvet") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#360a12" : "#2a0e16"} />
        {/* Fluted acoustic velvet vertical panels + antique brass molding */}
        {Array.from({ length: 24 }).map((_, i) => (
          <rect
            key={i}
            x={-140 + i * 94 - (camX * 0.32) % 94}
            y={-40}
            width={42}
            height={dadoTop + 40}
            fill="rgba(16, 4, 8, 0.32)"
          />
        ))}
        {/* Gold deco dado rail & dark walnut base */}
        <rect x={-160} y={dadoTop} width={W + 320} height={10} fill="#b88b3b" />
        <rect x={-160} y={dadoTop + 10} width={W + 320} height={wallBot - dadoTop - 10} fill="#1a080d" />
        {/* Wall sconces */}
        {[0.14, 0.5, 0.86].map((xr, idx) => (
          <g key={idx}>
            <circle cx={W * xr - camX * 0.34} cy={H * 0.22} r={54} fill="rgba(255, 194, 110, 0.14)" />
            <polygon points={`${W * xr - 12 - camX * 0.34},${H * 0.24} ${W * xr + 12 - camX * 0.34},${H * 0.24} ${W * xr + 17 - camX * 0.34},${H * 0.19} ${W * xr - 17 - camX * 0.34},${H * 0.19}`} fill="#e6b86a" stroke="#180a0c" strokeWidth={2} />
          </g>
        ))}
        {/* Plush burgundy cinema carpet */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#361018" />
        <polygon
          points={`${W * 0.38 - camX * 0.35},${wallBot} ${W * 0.62 - camX * 0.35},${wallBot} ${W * 0.78 - camX * 0.65},${H + 20} ${W * 0.22 - camX * 0.65},${H + 20}`}
          fill="#4f1622"
          stroke="#c29547"
          strokeWidth={3}
        />
      </g>
    );
  }

  if (material === "raw_brick") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#301212" : "#2c221c"} />
        {/* Staggered exposed factory brick masonry */}
        {Array.from({ length: 14 }).map((_, r) => {
          const y = 14 + r * 42;
          return (
            <g key={r}>
              <line x1={-160} y1={y} x2={W + 160} y2={y} stroke="rgba(16, 12, 9, 0.56)" strokeWidth={2.2} />
              {Array.from({ length: 18 }).map((__, c) => {
                const vx = -140 + c * 116 + (r % 2) * 58 - (camX * 0.34) % 116;
                return (
                  <g key={c}>
                    <line x1={vx} y1={y} x2={vx} y2={y + 42} stroke="rgba(16, 12, 9, 0.52)" strokeWidth={2} />
                    {(r + c) % 5 === 0 && <rect x={vx + 3} y={y + 3} width={110} height={36} fill="rgba(85, 58, 42, 0.18)" />}
                  </g>
                );
              })}
            </g>
          );
        })}
        {/* Chalk/plaster dust streak along lower wall */}
        <rect x={-160} y={wallBot - 32} width={W + 320} height={34} fill="rgba(218, 212, 198, 0.12)" />
        {/* Dusty raw workshop concrete floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#25211d" />
        {[-5, -3, -1, 1, 3, 5].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.095 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.21 - camX * 0.65} y2={H + 40} stroke="rgba(12, 10, 8, 0.52)" strokeWidth={2} />
        ))}
        <ellipse cx={W * 0.48 - camX * 0.45} cy={H * 0.87} rx={170} ry={24} fill="rgba(225, 220, 208, 0.14)" />
      </g>
    );
  }

  if (material === "granite_stone") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#261014" : "#1e272e"} />
        {/* Heavy curved stone tower blocks + sea-moss shadow */}
        {Array.from({ length: 10 }).map((_, r) => {
          const y = r * 62;
          return (
            <g key={r}>
              <line x1={-160} y1={y} x2={W + 160} y2={y} stroke="rgba(8, 12, 16, 0.65)" strokeWidth={3.5} />
              {Array.from({ length: 13 }).map((__, c) => {
                const vx = -140 + c * 172 + (r % 2) * 86 - (camX * 0.34) % 172;
                return (
                  <g key={c}>
                    <line x1={vx} y1={y} x2={vx} y2={y + 62} stroke="rgba(8, 12, 16, 0.6)" strokeWidth={3} />
                    {(r * 3 + c) % 4 === 0 && <rect x={vx + 4} y={y + 4} width={164} height={54} fill="rgba(55, 76, 86, 0.18)" />}
                  </g>
                );
              })}
            </g>
          );
        })}
        {/* Curved tower shading left/right edges */}
        <rect x={-160} y={-40} width={W * 0.18 + 160} height={wallBot + 40} fill="rgba(4, 8, 12, 0.34)" />
        <rect x={W * 0.82} y={-40} width={W * 0.18 + 160} height={wallBot + 40} fill="rgba(4, 8, 12, 0.34)" />
        {/* Flagstone floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#182026" />
        {[-5, -3, -1, 1, 3, 5].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.1 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.22 - camX * 0.65} y2={H + 40} stroke="rgba(6, 10, 14, 0.72)" strokeWidth={3} />
        ))}
        <line x1={-160} y1={H * 0.83} x2={W + 160} y2={H * 0.83} stroke="rgba(6, 10, 14, 0.55)" strokeWidth={2.5} />
      </g>
    );
  }

  if (material === "vintage_barber_wood") {
    return (
      <g>
        {/* Faded vintage sage-cream striped wallpaper upper half */}
        <rect x={-160} y={-40} width={W + 320} height={dadoTop + 40} fill={crimson ? "#2f1115" : "#2f3328"} />
        {Array.from({ length: 30 }).map((_, i) => (
          <rect
            key={i}
            x={-140 + i * 74 - (camX * 0.32) % 74}
            y={-40}
            width={28}
            height={dadoTop + 40}
            fill={crimson ? "rgba(80,18,22,0.3)" : "rgba(182, 174, 138, 0.08)"}
          />
        ))}
        {/* Dark mahogany wood wainscoting lower wall */}
        <rect x={-160} y={dadoTop - 10} width={W + 320} height={14} fill="#4a311f" stroke="#140c07" strokeWidth={2.5} />
        <rect x={-160} y={dadoTop + 4} width={W + 320} height={wallBot - dadoTop} fill={crimson ? "#230b0d" : "#2b1c12"} />
        {Array.from({ length: 16 }).map((_, i) => (
          <rect
            key={i}
            x={-100 + i * 136 - (camX * 0.34) % 136}
            y={dadoTop + 20}
            width={108}
            height={wallBot - dadoTop - 34}
            rx={3}
            fill="none"
            stroke="#160d08"
            strokeWidth={3}
          />
        ))}
        {/* Classic black-and-cream checkerboard barbershop floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#181512" />
        {[0, 1, 2, 3].map((row) => {
          const y1 = wallBot + row * ((H - wallBot) / 4);
          const y2 = wallBot + (row + 1) * ((H - wallBot) / 4);
          return (
            <g key={row}>
              {[-6, -4, -2, 0, 2, 4, 6].map((c) => {
                const shift = (row % 2) * 1;
                const x1a = W * 0.5 + (c + shift) * W * (0.075 + row * 0.018) - camX * (0.35 + row * 0.07);
                const x1b = W * 0.5 + (c + shift + 1) * W * (0.075 + row * 0.018) - camX * (0.35 + row * 0.07);
                const x2b = W * 0.5 + (c + shift + 1) * W * (0.075 + (row + 1) * 0.018) - camX * (0.35 + (row + 1) * 0.07);
                const x2a = W * 0.5 + (c + shift) * W * (0.075 + (row + 1) * 0.018) - camX * (0.35 + (row + 1) * 0.07);
                return (
                  <polygon
                    key={c}
                    points={`${x1a},${y1} ${x1b},${y1} ${x2b},${y2} ${x2a},${y2}`}
                    fill="rgba(218, 204, 174, 0.24)"
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    );
  }

  if (material === "quarantine_concrete") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2b1012" : "#222926"} />
        {Array.from({ length: 10 }).map((_, i) => {
          const jx = -120 + i * 230 - (camX * 0.34) % 230;
          return (
            <g key={i}>
              <line x1={jx} y1={-20} x2={jx} y2={wallBot} stroke="rgba(10,14,12,0.45)" strokeWidth={3} />
              <path d={`M ${jx + 42} ${H * 0.22} L ${jx + 74} ${H * 0.34} L ${jx + 56} ${H * 0.44}`} fill="none" stroke="rgba(12,16,14,0.52)" strokeWidth={2.4} />
            </g>
          );
        })}
        <rect x={-160} y={dadoTop} width={W + 320} height={wallBot - dadoTop} fill={crimson ? "#1f0b0d" : "#18211d"} />
        <rect x={-160} y={dadoTop - 8} width={W + 320} height={10} fill="#a82626" opacity="0.82" />
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#1b201e" />
        {[-6, -4, -2, 0, 2, 4, 6].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.085 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.19 - camX * 0.65} y2={H + 40} stroke="rgba(8,10,9,0.58)" strokeWidth={2.2} />
        ))}
        <ellipse cx={W * 0.36 - camX * 0.48} cy={H * 0.88} rx={118} ry={18} fill="rgba(54, 72, 66, 0.36)" />
      </g>
    );
  }

  if (material === "school_plaster_tile") {
    return (
      <g>
        {/* Classic Vietnamese school weathered yellow-olive plaster upper + dark teal-green lower */}
        <rect x={-160} y={-40} width={W + 320} height={dadoTop + 40} fill={crimson ? "#2f1416" : "#2f3328"} />
        <rect x={-160} y={dadoTop} width={W + 320} height={wallBot - dadoTop} fill={crimson ? "#210c0e" : "#1a2e28"} />
        <rect x={-160} y={dadoTop - 6} width={W + 320} height={8} fill="#14221d" />
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse key={i} cx={-40 + i * 280 - (camX * 0.3) % 280} cy={H * 0.25 + (i % 2) * 45} rx={58} ry={40} fill="rgba(16,20,14,0.22)" />
        ))}
        {/* Vintage floral cement tile floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#252320" />
        {[-6, -4, -2, 0, 2, 4, 6].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.08 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.19 - camX * 0.65} y2={H + 40} stroke="rgba(180,170,145,0.14)" strokeWidth={2} />
        ))}
        <line x1={-160} y1={H * 0.81} x2={W + 160} y2={H * 0.81} stroke="rgba(180,170,145,0.14)" strokeWidth={2} />
        <line x1={-160} y1={H * 0.90} x2={W + 160} y2={H * 0.90} stroke="rgba(180,170,145,0.14)" strokeWidth={2} />
      </g>
    );
  }

  if (material === "ancient_wood_brick") {
    return (
      <g>
        {/* Old Vietnamese village lime-brick wall + dark ironwood (gỗ lim) columns */}
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2f110f" : "#2b221a"} />
        {Array.from({ length: 7 }).map((_, i) => {
          const cx = -40 + i * 330 - (camX * 0.34) % 330;
          return (
            <g key={i}>
              <rect x={cx} y={-40} width={34} height={wallBot + 40} fill="#1b120c" stroke="#0d0805" strokeWidth={3} />
              <rect x={cx + 8} y={-40} width={6} height={wallBot + 40} fill="rgba(145,98,58,0.16)" />
            </g>
          );
        })}
        <rect x={-160} y={H * 0.05} width={W + 320} height={24} fill="#18100b" stroke="#0b0604" strokeWidth={3} />
        {/* Terracotta Bat Trang brick floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#2a1914" />
        {[-6, -4, -2, 0, 2, 4, 6].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.08 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.19 - camX * 0.65} y2={H + 40} stroke="rgba(14,8,6,0.52)" strokeWidth={2.5} />
        ))}
        <line x1={-160} y1={H * 0.82} x2={W + 160} y2={H * 0.82} stroke="rgba(14,8,6,0.45)" strokeWidth={2.5} />
      </g>
    );
  }

  if (material === "log_cabin_timber") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2d110e" : "#2b1d14"} />
        {Array.from({ length: 12 }).map((_, r) => {
          const ly = -20 + r * 66;
          return (
            <g key={r}>
              <rect x={-160} y={ly} width={W + 320} height={64} fill={r % 2 === 0 ? "rgba(56,36,22,0.45)" : "rgba(38,24,14,0.45)"} />
              <line x1={-160} y1={ly + 64} x2={W + 160} y2={ly + 64} stroke="#120b07" strokeWidth={4} />
            </g>
          );
        })}
        {/* Wide plank pine floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#23160f" />
        {[-5, -3, -1, 1, 3, 5].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.095 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.21 - camX * 0.65} y2={H + 40} stroke="rgba(10,6,4,0.62)" strokeWidth={3} />
        ))}
      </g>
    );
  }

  if (material === "decayed_mansion_damask") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2b0d18" : "#1d1b2b"} />
        {/* Ornate faded damask vertical stripes & diamond motifs */}
        {Array.from({ length: 16 }).map((_, i) => {
          const sx = -120 + i * 140 - (camX * 0.32) % 140;
          return (
            <g key={i}>
              <rect x={sx} y={-40} width={32} height={dadoTop + 40} fill="rgba(128,108,162,0.08)" />
              {[0.16, 0.32, 0.48].map((yr, k) => (
                <polygon
                  key={k}
                  points={`${sx + 16},${H * yr - 14} ${sx + 28},${H * yr} ${sx + 16},${H * yr + 14} ${sx + 4},${H * yr}`}
                  fill="rgba(165,142,196,0.10)"
                />
              ))}
            </g>
          );
        })}
        <rect x={-160} y={dadoTop} width={W + 320} height={14} fill="#34263a" stroke="#0d0a12" strokeWidth={2.5} />
        <rect x={-160} y={dadoTop + 14} width={W + 320} height={wallBot - dadoTop - 14} fill="#14111c" />
        {/* Aged mansion dark parquet floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#17121b" />
        {[-6, -4, -2, 0, 2, 4, 6].map((i) => (
          <line key={i} x1={W * 0.5 + i * W * 0.085 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.2 - camX * 0.65} y2={H + 40} stroke="rgba(6,4,8,0.62)" strokeWidth={2.5} />
        ))}
      </g>
    );
  }

  if (material === "cavern_limestone") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#270e10" : "#151a1f"} />
        {/* Hanging limestone stalactites across ceiling */}
        {Array.from({ length: 14 }).map((_, i) => {
          const sx = -80 + i * 165 - (camX * 0.28) % 165;
          const sh = 75 + (i % 3) * 48;
          return <polygon key={i} points={`${sx - 44},-20 ${sx + 44},-20 ${sx + (i % 2 ? 12 : -10)},${sh}`} fill="#0d1115" stroke="#080a0d" strokeWidth={2} />;
        })}
        {/* Craggy wet limestone wall strata */}
        {Array.from({ length: 7 }).map((_, i) => {
          const rx = -100 + i * 310 - (camX * 0.36) % 310;
          return (
            <polygon
              key={i}
              points={`${rx},${wallBot} ${rx + 46},${H * 0.24} ${rx + 148},${H * 0.16} ${rx + 230},${H * 0.32} ${rx + 265},${wallBot}`}
              fill={i % 2 === 0 ? "rgba(32,42,50,0.42)" : "rgba(22,30,36,0.48)"}
              stroke="rgba(8,12,16,0.65)"
              strokeWidth={3}
            />
          );
        })}
        {/* Damp rocky cavern floor */}
        <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#14191d" />
        <ellipse cx={W * 0.44 - camX * 0.46} cy={H * 0.87} rx={180} ry={24} fill="rgba(48, 92, 108, 0.32)" />
        <ellipse cx={W * 0.72 - camX * 0.52} cy={H * 0.91} rx={125} ry={16} fill="rgba(42, 80, 96, 0.26)" />
      </g>
    );
  }

  // riveted_hull (Movie 10 Ferry)
  return (
    <g>
      <rect x={-160} y={-40} width={W + 320} height={wallBot + 40} fill={crimson ? "#2a0e12" : "#1a2b30"} />
      {/* Vertical riveted steel bulkhead plates with rust streaks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const px = -100 + i * 188 - (camX * 0.34) % 188;
        return (
          <g key={i}>
            <line x1={px} y1={-40} x2={px} y2={wallBot} stroke="#0c1518" strokeWidth={4} />
            {[0.14, 0.28, 0.42, 0.56, 0.68].map((yr, r) => (
              <g key={r}>
                <circle cx={px + 12} cy={H * yr} r={3.5} fill="#2e4248" stroke="#0c1518" strokeWidth={1.5} />
                <circle cx={px - 12} cy={H * yr} r={3.5} fill="#2e4248" stroke="#0c1518" strokeWidth={1.5} />
              </g>
            ))}
            {i % 2 === 0 && <rect x={px + 6} y={H * 0.48} width={16} height={H * 0.24} fill="rgba(128, 62, 30, 0.22)" />}
          </g>
        );
      })}
      {/* Yellow marine hull stripe */}
      <rect x={-160} y={dadoTop} width={W + 320} height={10} fill="#b8882d" />
      <rect x={-160} y={dadoTop + 10} width={W + 320} height={wallBot - dadoTop - 10} fill="#132126" />
      {/* Ribbed dark steel deck floor */}
      <rect x={-160} y={wallBot} width={W + 320} height={H - wallBot + 60} fill="#162126" />
      {[-5, -3, -1, 1, 3, 5].map((i) => (
        <line key={i} x1={W * 0.5 + i * W * 0.095 - camX * 0.35} y1={wallBot} x2={W * 0.5 + i * W * 0.21 - camX * 0.65} y2={H + 40} stroke="rgba(8, 12, 14, 0.62)" strokeWidth={2.5} />
      ))}
      <ellipse cx={W * 0.62 - camX * 0.5} cy={H * 0.88} rx={115} ry={18} fill="rgba(78, 62, 42, 0.35)" />
    </g>
  );
};

export type DoorStyle =
  | "industrial_steel"
  | "glass_storefront"
  | "roller_shutter"
  | "freezer_vault"
  | "pool_fiberglass"
  | "cinema_velvet"
  | "garage_corrugated"
  | "watertight_hatch"
  | "vintage_wood"
  | "ship_bulkhead";

export const ThemedDoorwaySvg: React.FC<{
  sceneId: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  W: number;
  H: number;
  p: number;
  t: number;
  doorOpen?: string;
  knockShake?: boolean;
  innerBg: string;
  spill: string;
  doorStyle: DoorStyle;
  renderDoorActors?: () => React.ReactNode;
}> = ({
  sceneId,
  dx,
  dy,
  dw,
  dh,
  W,
  H,
  p,
  t,
  doorOpen = "closed",
  knockShake = false,
  innerBg,
  spill,
  doorStyle,
  renderDoorActors,
}) => {
  const openAmt = doorOpen === "open" ? 1 : doorOpen === "opening" ? smoothstep(p / 0.42) : 0;
  const rattle = doorOpen === "closed" && knockShake && (t * 1.4) % 1.0 < 0.28 ? Math.sin(t * 48) * 3.5 : 0;
  const knockPulse = doorOpen === "closed" && knockShake ? Math.pow(Math.max(0, Math.sin(t * 6.5)), 2) : 0;
  const slideMode = doorStyle === "roller_shutter" || doorStyle === "garage_corrugated";
  const slideX = dx + rattle + dw * 0.84 * openAmt;
  const lw = Math.max(24, dw * (1 - openAmt * 0.84));
  const rollH = Math.max(26, dh * (1 - openAmt * 0.76));
  const entryClipId = `doorActorClip-${sceneId}`;

  const renderDoorLeaf = () => {
    if (slideMode) {
      const col = doorStyle === "roller_shutter" ? "#343b44" : "#444a50";
      return (
        <g>
          <rect x={dx + rattle} y={dy} width={dw} height={rollH} fill={col} stroke="#0b0e12" strokeWidth={4} />
          {[0.16, 0.32, 0.48, 0.64, 0.8].map((r) => (
            <line key={r} x1={dx + rattle + 6} y1={dy + rollH * r} x2={dx + dw + rattle - 6} y2={dy + rollH * r} stroke="#14181e" strokeWidth={3} />
          ))}
          {doorStyle === "roller_shutter" && (
            <rect x={dx + rattle + 6} y={dy + rollH - 22} width={dw - 12} height={16} fill="#c49424" />
          )}
          {doorStyle === "garage_corrugated" && (
            <line x1={dx + dw + 14} y1={dy} x2={dx + dw + 14} y2={dy + dh * 0.82} stroke="#88929c" strokeWidth={4} strokeDasharray="6 4" />
          )}
        </g>
      );
    }

    if (doorStyle === "glass_storefront") {
      return (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} fill="#384d56" stroke="#0c1317" strokeWidth={4} />
          {lw > 46 && (
            <g>
              <rect x={slideX + 14} y={dy + 18} width={lw - 28} height={dh * 0.72} fill="rgba(115, 224, 220, 0.24)" stroke="#182b32" strokeWidth={3} />
              <line x1={slideX + 20} y1={dy + dh * 0.48} x2={slideX + lw - 20} y2={dy + dh * 0.48} stroke="#d6f4f0" strokeWidth={4} />
              <rect x={slideX + 14} y={dy + dh * 0.56} width={10} height={58} rx={4} fill="#cfd8dc" stroke="#0c1317" strokeWidth={2} />
            </g>
          )}
        </g>
      );
    }

    if (doorStyle === "freezer_vault") {
      return (
        <g>
          {/* PVC cold strips visible inside doorway */}
          {openAmt > 0.1 &&
            [0.14, 0.32, 0.5, 0.68, 0.84].map((sr, i) => (
              <rect key={i} x={dx + dw * sr - 12} y={dy} width={22} height={dh} fill="rgba(190, 236, 255, 0.16)" stroke="rgba(160,220,245,0.22)" strokeWidth={1} />
            ))}
          <rect x={slideX} y={dy} width={lw} height={dh} fill="#768996" stroke="#18222a" strokeWidth={5} />
          {lw > 54 && (
            <g>
              <rect x={slideX + 14} y={dy + 20} width={lw - 28} height={dh - 40} fill="#889aa6" stroke="#4c5d69" strokeWidth={3} />
              <rect x={slideX + 16} y={dy + dh * 0.45} width={22} height={74} rx={4} fill="#d2e0e8" stroke="#162028" strokeWidth={3} />
              <rect x={slideX + 24} y={dy + dh * 0.48} width={44} height={14} rx={4} fill="#d2e0e8" stroke="#162028" strokeWidth={2.5} />
            </g>
          )}
        </g>
      );
    }

    if (doorStyle === "pool_fiberglass") {
      return (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} fill="#1f4c5e" stroke="#0b1a22" strokeWidth={4} />
          {lw > 54 && (
            <g>
              <circle cx={slideX + lw * 0.5} cy={dy + dh * 0.30} r={Math.min(46, lw * 0.32)} fill="#0d2a38" stroke="#78b6c8" strokeWidth={5} />
              <rect x={slideX + 14} y={dy + dh * 0.54} width={lw - 28} height={14} rx={4} fill="#c8d8e0" stroke="#0b1a22" strokeWidth={2} />
            </g>
          )}
        </g>
      );
    }

    if (doorStyle === "cinema_velvet") {
      return (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} fill="#5e1620" stroke="#140608" strokeWidth={4} />
          {lw > 54 && (
            <g>
              <rect x={slideX + 14} y={dy + 22} width={lw - 28} height={dh - 44} fill="#701c28" stroke="#c89c46" strokeWidth={3} />
              {[0.24, 0.44, 0.64, 0.8].map((yr, idx) => (
                <circle key={idx} cx={slideX + lw * 0.5} cy={dy + dh * yr} r={4.5} fill="#e0b860" />
              ))}
              <rect x={slideX + 18} y={dy + dh * 0.5} width={14} height={58} rx={5} fill="#d8ae56" stroke="#18080a" strokeWidth={2} />
            </g>
          )}
        </g>
      );
    }

    if (doorStyle === "watertight_hatch") {
      return (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} rx={18} fill="#44525e" stroke="#0d141a" strokeWidth={5} />
          {lw > 58 && (
            <g>
              <rect x={slideX + 16} y={dy + 24} width={lw - 32} height={dh - 48} rx={12} fill="#36424d" stroke="#18222a" strokeWidth={3} />
              {/* Marine locking handwheel */}
              <circle cx={slideX + lw * 0.44} cy={dy + dh * 0.52} r={Math.min(36, lw * 0.26)} fill="none" stroke="#c99e44" strokeWidth={6} />
              <line x1={slideX + lw * 0.44 - 28} y1={dy + dh * 0.52} x2={slideX + lw * 0.44 + 28} y2={dy + dh * 0.52} stroke="#c99e44" strokeWidth={4} />
              <line x1={slideX + lw * 0.44} y1={dy + dh * 0.52 - 28} x2={slideX + lw * 0.44} y2={dy + dh * 0.52 + 28} stroke="#c99e44" strokeWidth={4} />
            </g>
          )}
        </g>
      );
    }

    if (doorStyle === "vintage_wood") {
      return (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} fill="#462b1a" stroke="#140b06" strokeWidth={4} />
          {lw > 54 && (
            <g>
              <rect x={slideX + 16} y={dy + 22} width={lw - 32} height={dh * 0.42} fill="rgba(225, 195, 138, 0.22)" stroke="#24150c" strokeWidth={3.5} />
              <rect x={slideX + 16} y={dy + dh * 0.68} width={lw - 32} height={dh * 0.24} fill="#352013" stroke="#1d1109" strokeWidth={3} />
              <circle cx={slideX + 18} cy={dy + dh * 0.55} r={7} fill="#e0b65c" stroke="#140b06" strokeWidth={2} />
            </g>
          )}
        </g>
      );
    }

    if (doorStyle === "ship_bulkhead") {
      return (
        <g>
          <rect x={slideX} y={dy} width={lw} height={dh} rx={10} fill="#2a4048" stroke="#0c1518" strokeWidth={5} />
          {lw > 54 && (
            <g>
              <circle cx={slideX + lw * 0.5} cy={dy + dh * 0.28} r={Math.min(34, lw * 0.24)} fill="#102028" stroke="#a88038" strokeWidth={5} />
              <rect x={slideX + 14} y={dy + dh * 0.52} width={lw - 28} height={10} fill="#c4942e" />
              <rect x={slideX + 14} y={dy + dh * 0.62} width={22} height={10} rx={3} fill="#b85a30" />
            </g>
          )}
        </g>
      );
    }

    // industrial_steel (Movie 01 Weigh Booth)
    return (
      <g>
        <rect x={slideX} y={dy} width={lw} height={dh} fill="#353f38" stroke="#0c100d" strokeWidth={4} />
        {lw > 54 && (
          <g>
            <rect x={slideX + 14} y={dy + 28} width={lw - 28} height={dh * 0.26} fill="rgba(220, 175, 92, 0.24)" stroke="#141a16" strokeWidth={3} />
            <rect x={slideX + 16} y={dy + dh * 0.62} width={lw - 32} height={dh * 0.24} fill="#252c27" stroke="#101411" strokeWidth={2.5} />
            {[0, 1, 2, 3].map((k) => (
              <line key={k} x1={slideX + 24} y1={dy + dh * 0.66 + k * 24} x2={slideX + lw - 24} y2={dy + dh * 0.66 + k * 24} stroke="#101411" strokeWidth={3} />
            ))}
            <rect x={slideX + 14} y={dy + dh * 0.50} width={lw - 28} height={14} rx={3} fill="#c99b2a" stroke="#0c100d" strokeWidth={2} />
          </g>
        )}
      </g>
    );
  };

  return (
    <g>
      <defs>
        <clipPath id={entryClipId}>
          <rect x={openAmt < 0.92 ? dx : dx - W * 0.08} y={dy - 60} width={W - dx + 220} height={H - dy + 120} />
        </clipPath>
      </defs>
      {/* Perspective interior corridor behind doorway */}
      <rect x={dx} y={dy} width={dw} height={dh} fill={innerBg} />
      <polygon points={`${dx},${dy} ${dx + dw * 0.22},${dy + dh * 0.16} ${dx + dw * 0.22},${dy + dh * 0.84} ${dx},${dy + dh}`} fill="rgba(0,0,0,0.34)" />
      <polygon points={`${dx + dw},${dy} ${dx + dw * 0.78},${dy + dh * 0.16} ${dx + dw * 0.78},${dy + dh * 0.84} ${dx + dw},${dy + dh}`} fill="rgba(0,0,0,0.34)" />
      {openAmt > 0.05 && (
        <polygon
          points={`${dx},${dy + dh} ${dx + dw * Math.max(0.25, openAmt)},${dy + dh} ${dx + dw + 140},${dy + dh + 320} ${dx - 220 * openAmt},${dy + dh + 320}`}
          fill={spill}
        />
      )}
      {renderDoorActors && <g clipPath={`url(#${entryClipId})`}>{renderDoorActors()}</g>}
      {renderDoorLeaf()}
      {knockPulse > 0.05 && (
        <g transform={`translate(${dx + dw * 0.48 + rattle}, ${dy + dh * 0.46})`} opacity={knockPulse}>
          <circle cx={0} cy={0} r={16 + (1 - knockPulse) * 26} fill="none" stroke="#ffbe68" strokeWidth={3} />
          <circle cx={0} cy={0} r={30 + (1 - knockPulse) * 34} fill="none" stroke="#ff7a52" strokeWidth={2} />
        </g>
      )}
      <rect x={dx} y={dy} width={dw} height={dh} rx={doorStyle === "watertight_hatch" ? 18 : 0} fill="none" stroke="#090c10" strokeWidth={8} />
    </g>
  );
};

export type WindowFrameStyle =
  | "booth_slider"
  | "neon_storefront"
  | "barred_security"
  | "frosted_freezer"
  | "lifeguard_wide"
  | "projection_slit"
  | "factory_grid"
  | "brass_porthole"
  | "arched_vintage"
  | "angled_bridge";

export const WindowPortal: React.FC<{
  sceneId: number;
  windowRect: WindowRect;
  frameStyle: WindowFrameStyle;
  exterior: React.ReactNode;
  renderWindowActors?: () => React.ReactNode;
}> = ({ sceneId, windowRect: wr, frameStyle, exterior, renderWindowActors }) => {
  const cx = wr.x + wr.w * 0.5;
  const cy = wr.y + wr.h * 0.5;
  const r = Math.min(wr.w, wr.h) * 0.5;

  return (
    <g>
      <g clipPath={`url(#winClip-${sceneId})`}>
        {exterior}
        {renderWindowActors && renderWindowActors()}
        <rect x={wr.x} y={wr.y} width={wr.w} height={wr.h} fill={frameStyle === "frosted_freezer" ? "rgba(175, 226, 248, 0.20)" : "rgba(16, 30, 44, 0.18)"} />
        <polygon
          points={`${wr.x + wr.w * 0.12},${wr.y} ${wr.x + wr.w * 0.28},${wr.y} ${wr.x + wr.w * 0.06},${wr.y + wr.h} ${wr.x - wr.w * 0.08},${wr.y + wr.h}`}
          fill="rgba(215, 240, 255, 0.09)"
        />
        {frameStyle === "frosted_freezer" && (
          <g fill="rgba(225, 246, 255, 0.34)">
            <polygon points={`${wr.x},${wr.y} ${wr.x + 84},${wr.y} ${wr.x},${wr.y + 72}`} />
            <polygon points={`${wr.x + wr.w},${wr.y} ${wr.x + wr.w - 76},${wr.y} ${wr.x + wr.w},${wr.y + 66}`} />
            <polygon points={`${wr.x},${wr.y + wr.h} ${wr.x + 92},${wr.y + wr.h} ${wr.x},${wr.y + wr.h - 58}`} />
            <polygon points={`${wr.x + wr.w},${wr.y + wr.h} ${wr.x + wr.w - 86},${wr.y + wr.h} ${wr.x + wr.w},${wr.y + wr.h - 54}`} />
          </g>
        )}
      </g>

      {frameStyle === "brass_porthole" ? (
        <g>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#8a6c34" strokeWidth={18} />
          <circle cx={cx} cy={cy} r={r + 9} fill="none" stroke="#18130c" strokeWidth={4} />
          <circle cx={cx} cy={cy} r={r - 9} fill="none" stroke="#241c10" strokeWidth={3} />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            return (
              <circle
                key={i}
                cx={cx + Math.cos(ang) * r}
                cy={cy + Math.sin(ang) * r}
                r={5.5}
                fill="#c8a454"
                stroke="#1c150c"
                strokeWidth={1.8}
              />
            );
          })}
        </g>
      ) : frameStyle === "arched_vintage" ? (
        <g>
          <line x1={cx} y1={wr.y} x2={cx} y2={wr.y + wr.h} stroke="#362113" strokeWidth={5} />
          <line x1={wr.x} y1={wr.y + wr.h * 0.56} x2={wr.x + wr.w} y2={wr.y + wr.h * 0.56} stroke="#362113" strokeWidth={5} />
          <path
            d={`M ${wr.x} ${wr.y + wr.h} L ${wr.x} ${wr.y + wr.w * 0.34} A ${wr.w * 0.5} ${wr.w * 0.34} 0 0 1 ${wr.x + wr.w} ${wr.y + wr.w * 0.34} L ${wr.x + wr.w} ${wr.y + wr.h} Z`}
            fill="none"
            stroke="#3d2516"
            strokeWidth={11}
          />
          <rect x={wr.x - 14} y={wr.y + wr.h - 4} width={wr.w + 28} height={16} rx={3} fill="#4a2d1a" stroke="#160c06" strokeWidth={3} />
        </g>
      ) : (
        <g>
          {frameStyle === "booth_slider" && (
            <g>
              <line x1={wr.x + wr.w * 0.58} y1={wr.y} x2={wr.x + wr.w * 0.58} y2={wr.y + wr.h} stroke="#5d6962" strokeWidth={7} />
              <rect x={wr.x - 16} y={wr.y + wr.h - 2} width={wr.w + 32} height={18} fill="#4a544e" stroke="#0d120f" strokeWidth={3} />
              <rect x={wr.x + wr.w * 0.42} y={wr.y + wr.h - 6} width={wr.w * 0.22} height={10} rx={3} fill="#96a49d" stroke="#0d120f" strokeWidth={2} />
            </g>
          )}
          {frameStyle === "neon_storefront" && (
            <g>
              <rect x={wr.x + 8} y={wr.y + 8} width={wr.w - 16} height={wr.h - 16} fill="none" stroke="rgba(110, 244, 232, 0.55)" strokeWidth={3} />
              <rect x={wr.x - 8} y={wr.y + wr.h - 4} width={wr.w + 16} height={14} fill="#253e44" stroke="#0a1418" strokeWidth={3} />
            </g>
          )}
          {frameStyle === "barred_security" && (
            <g>
              {[0.2, 0.4, 0.6, 0.8].map((xr, idx) => (
                <line key={idx} x1={wr.x + wr.w * xr} y1={wr.y} x2={wr.x + wr.w * xr} y2={wr.y + wr.h} stroke="#14181c" strokeWidth={5} />
              ))}
              <line x1={wr.x} y1={wr.y + wr.h * 0.5} x2={wr.x + wr.w} y2={wr.y + wr.h * 0.5} stroke="#14181c" strokeWidth={4} />
              <rect x={wr.x - 12} y={wr.y + wr.h - 4} width={wr.w + 24} height={16} fill="#2a3036" stroke="#0d1014" strokeWidth={3} />
            </g>
          )}
          {frameStyle === "frosted_freezer" && (
            <rect x={wr.x} y={wr.y} width={wr.w} height={wr.h} rx={wr.rx ?? 14} fill="none" stroke="#8097a6" strokeWidth={12} />
          )}
          {frameStyle === "lifeguard_wide" && (
            <g>
              <line x1={wr.x + wr.w * 0.33} y1={wr.y} x2={wr.x + wr.w * 0.33} y2={wr.y + wr.h} stroke="#1c4456" strokeWidth={5} />
              <line x1={wr.x + wr.w * 0.67} y1={wr.y} x2={wr.x + wr.w * 0.67} y2={wr.y + wr.h} stroke="#1c4456" strokeWidth={5} />
              <rect x={wr.x - 10} y={wr.y + wr.h - 4} width={wr.w + 20} height={14} fill="#2d5f72" stroke="#0b1820" strokeWidth={3} />
            </g>
          )}
          {frameStyle === "projection_slit" && (
            <g>
              <rect x={wr.x - 14} y={wr.y - 12} width={wr.w + 28} height={wr.h + 24} fill="none" stroke="#180a0d" strokeWidth={16} />
              <rect x={wr.x - 6} y={wr.y - 4} width={wr.w + 12} height={wr.h + 8} fill="none" stroke="#a67c32" strokeWidth={3} />
            </g>
          )}
          {frameStyle === "factory_grid" && (
            <g>
              {[0.33, 0.67].map((xr, idx) => (
                <line key={idx} x1={wr.x + wr.w * xr} y1={wr.y} x2={wr.x + wr.w * xr} y2={wr.y + wr.h} stroke="#1c1816" strokeWidth={5} />
              ))}
              <line x1={wr.x} y1={wr.y + wr.h * 0.5} x2={wr.x + wr.w} y2={wr.y + wr.h * 0.5} stroke="#1c1816" strokeWidth={5} />
              <rect x={wr.x - 10} y={wr.y + wr.h - 4} width={wr.w + 20} height={14} fill="#362c26" stroke="#100c0a" strokeWidth={3} />
            </g>
          )}
          {frameStyle === "angled_bridge" && (
            <g>
              <line x1={wr.x + wr.w * 0.5} y1={wr.y} x2={wr.x + wr.w * 0.5} y2={wr.y + wr.h} stroke="#1a2c34" strokeWidth={7} />
              {/* Ship windshield wiper blade */}
              <line x1={wr.x + wr.w * 0.25} y1={wr.y + wr.h - 4} x2={wr.x + wr.w * 0.14} y2={wr.y + wr.h * 0.34} stroke="#0d151a" strokeWidth={4} />
              <rect x={wr.x - 12} y={wr.y + wr.h - 4} width={wr.w + 24} height={16} fill="#253a44" stroke="#0c151a" strokeWidth={3} />
            </g>
          )}
          {frameStyle !== "frosted_freezer" && frameStyle !== "projection_slit" && (
            <rect x={wr.x} y={wr.y} width={wr.w} height={wr.h} rx={wr.rx ?? 0} fill="none" stroke="#0d1217" strokeWidth={9} />
          )}
        </g>
      )}
    </g>
  );
};
