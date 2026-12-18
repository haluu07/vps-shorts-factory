import React from "react";
import {
  ClueCard,
  FONT,
  HangingFixtureSvg,
  RainPuddleSvg,
  SignBox,
  TexturedInteriorShell,
  ThemedDoorwaySvg,
  WindowPortal,
  WindowRainStreaks,
  type ThemeBackdropProps,
} from "./shared";

export const BasementB4TitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c1015" />
      <rect x={W * 0.14} y={horY - 178} width={W * 0.72} height={178} fill="#15191f" stroke="#080b0e" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={W * (0.20 + i * 0.105)} y={horY - 148} width={44} height={24} fill={i === 2 ? "#e2b254" : "#0e1217"} />
      ))}
      {/* Descending ramp mouth */}
      <polygon points={`${W * 0.28},${horY} ${W * 0.36},${horY - 88} ${W * 0.64},${horY - 88} ${W * 0.72},${horY}`} fill="#070a0d" stroke="#c89426" strokeWidth={3} />
      <rect x={W * 0.44} y={horY - 118} width={120} height={24} fill="#b82c26" />
    </g>
  );
};

export const ColdFlowerVaultTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c161e" />
      <rect x={W * 0.16} y={horY - 150} width={W * 0.68} height={150} fill="#14222c" stroke="#081016" strokeWidth={3} />
      <rect x={W * 0.40} y={horY - 110} width={W * 0.20} height={52} rx={8} fill="#88dcf4" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={W * (0.20 + i * 0.11)} y={horY - 38} width={38} height={36} fill="#223640" />
          <circle cx={W * (0.20 + i * 0.11) + 19} cy={horY - 42} r={14} fill="#eef2ea" />
        </g>
      ))}
    </g>
  );
};

export const BasementB4Backdrop: React.FC<ThemeBackdropProps> = ({
  scene,
  W,
  H,
  camX,
  p,
  t,
  crimson,
  clue,
  isDawn,
  knockShake,
  windowRect,
  renderWindowActors,
  renderDoorActors,
}) => {
  const env = scene.environment;
  const dx = W * 0.6 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;

  if (env === "b4_ramp_entrance" || env === "b4_dawn_courtyard") {
    const dawn = env === "b4_dawn_courtyard" || isDawn;
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill={dawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Old concrete apartment block facade behind courtyard */}
        <rect x={W * 0.04 - camX * 0.32} y={H * 0.06} width={W * 0.92} height={H * 0.64} fill={dawn ? "#343b42" : "#181d22"} stroke="#0a0e12" strokeWidth={4} />
        {/* Apartment balconies & windows */}
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <g key={c}>
            <rect x={W * (0.10 + c * 0.14) - camX * 0.34} y={H * 0.13} width={W * 0.09} height={H * 0.13} fill={dawn ? "#556878" : c === 4 ? "#d4a44e" : "#10151a"} stroke="#0c1014" strokeWidth={3} />
            <line x1={W * (0.10 + c * 0.14) - camX * 0.34} y1={H * 0.22} x2={W * (0.19 + c * 0.14) - camX * 0.34} y2={H * 0.22} stroke="#1d242a" strokeWidth={4} />
          </g>
        ))}
        {/* Courtyard concrete ground */}
        <rect x={-160} y={H * 0.70} width={W + 320} height={H * 0.36} fill={dawn ? "#2d3338" : "#171c20"} />

        {/* Underground garage concrete ramp portal */}
        <polygon
          points={`${W * 0.24 - camX * 0.4},${H * 0.70} ${W * 0.34 - camX * 0.4},${H * 0.34} ${W * 0.72 - camX * 0.4},${H * 0.34} ${W * 0.82 - camX * 0.4},${H * 0.70}`}
          fill="#0a0d11"
          stroke="#1d2228"
          strokeWidth={6}
        />
        {/* Concrete descending ramp floor ribs */}
        {[0.44, 0.52, 0.60, 0.68].map((yr, idx) => (
          <line key={idx} x1={W * 0.32 - camX * 0.4} y1={H * yr} x2={W * 0.74 - camX * 0.4} y2={H * yr} stroke="rgba(180,190,200,0.16)" strokeWidth={3} />
        ))}
        {/* Yellow-black height clearance beam */}
        <rect x={W * 0.32 - camX * 0.4} y={H * 0.32} width={W * 0.42} height={18} fill="#c99624" stroke="#0c0e12" strokeWidth={3} />
        <SignBox
          x={W * 0.42 - camX * 0.4}
          y={H * 0.24}
          w={230}
          h={42}
          text={dawn ? "LỐI RA HẦM B4 · SÁNG" : "HẦM GỬI XE · B4"}
          bg={dawn ? "#224438" : "#c99624"}
          fg={dawn ? "#e6f5ea" : "#141210"}
          fs={17}
        />

        {/* Guard booth box beside ramp + raised/lowered barrier arm */}
        <rect x={W * 0.08 - camX * 0.44} y={H * 0.42} width={W * 0.14} height={H * 0.28} fill={dawn ? "#39444c" : "#1e262e"} stroke="#0b0e12" strokeWidth={4} />
        <rect x={W * 0.10 - camX * 0.44} y={H * 0.47} width={W * 0.10} height={H * 0.11} fill={dawn ? "#6e8694" : "#dca84e"} />
        <line
          x1={W * 0.22 - camX * 0.44}
          y1={H * 0.62}
          x2={dawn ? W * 0.26 - camX * 0.44 : W * 0.52 - camX * 0.44}
          y2={dawn ? H * 0.38 : H * 0.62}
          stroke="#d93b34"
          strokeWidth={10}
          strokeDasharray="24 18"
        />
        {dawn ? (
          <g>
            {/* Morning trees & sunrise light ray */}
            <circle cx={W * 0.90 - camX * 0.44} cy={H * 0.54} r={74} fill="#253b2e" />
            <rect x={W * 0.89 - camX * 0.44} y={H * 0.60} width={18} height={H * 0.12} fill="#34261c" />
            <polygon points={`${W * 0.66},0 ${W},0 ${W * 0.84},${H} ${W * 0.34},${H}`} fill="rgba(255, 214, 152, 0.11)" />
          </g>
        ) : (
          <RainPuddleSvg cx={W * 0.48 - camX * 0.55} cy={H * 0.88} rx={155} ry={22} t={t} tint="rgba(165, 138, 68, 0.30)" />
        )}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="bunker_concrete" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.11} w={180} col={crimson ? "#ff7070" : "#e8f2c2"} glowRgba="rgba(218, 232, 165, 0.16)" />

      {env === "b4_guard_booth_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="barred_security"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#300a10" : "#111519"} />
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.66} width={windowRect.w} height={windowRect.h * 0.34} fill="#181c20" />
                {/* Parking bay concrete pillars with yellow stripes & parked dark sedan */}
                {[0.18, 0.72].map((xr, idx) => (
                  <g key={idx}>
                    <rect x={windowRect.x + windowRect.w * xr} y={windowRect.y + 8} width={38} height={windowRect.h * 0.62} fill="#252a30" />
                    <rect x={windowRect.x + windowRect.w * xr} y={windowRect.y + windowRect.h * 0.44} width={38} height={18} fill="#c49224" />
                  </g>
                ))}
                <rect x={windowRect.x + windowRect.w * 0.36} y={windowRect.y + windowRect.h * 0.54} width={118} height={42} rx={8} fill="#222a32" stroke="#0d1115" strokeWidth={2.5} />
                <circle cx={windowRect.x + windowRect.w * 0.39} cy={windowRect.y + windowRect.h * 0.61} r={5} fill="#ff4d42" />
              </g>
            }
          />
          {/* Right side: CCTV monitor rack & key board */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={230} h={42} text="CHỐT BẢO VỆ B4" bg="#2a3138" fg="#f0c862" />
          <rect x={W * 0.58 - camX * 0.38} y={H * 0.24} width={170} height={116} rx={4} fill="#14181c" stroke="#0a0d10" strokeWidth={4} />
          <rect x={W * 0.59 - camX * 0.38} y={H * 0.255} width={72} height={42} fill="#1b2a22" />
          <rect x={W * 0.635 - camX * 0.38} y={H * 0.255} width={72} height={42} fill="#1b262c" />
          <rect x={W * 0.59 - camX * 0.38} y={H * 0.305} width={72} height={42} fill="#261b1b" />
          <rect x={W * 0.635 - camX * 0.38} y={H * 0.305} width={72} height={42} fill="#1a2228" />
          {/* Barrier button box */}
          <rect x={W * 0.80 - camX * 0.4} y={H * 0.32} width={54} height={96} rx={5} fill="#2c3238" stroke="#0b0e12" strokeWidth={3} />
          <circle cx={W * 0.80 + 27 - camX * 0.4} cy={H * 0.355} r={10} fill="#3cc868" />
          <circle cx={W * 0.80 + 27 - camX * 0.4} cy={H * 0.39} r={10} fill="#e03a34" />
        </g>
      )}
      {env === "b4_barrier_gate" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={220} h={44} text="CỔNG HẦM CỤT" bg="#942424" />
          {/* Convex parking mirror on concrete wall */}
          <circle cx={W * 0.24 - camX * 0.36} cy={H * 0.38} r={46} fill="#2c3742" stroke="#d85426" strokeWidth={8} />
          <ellipse cx={W * 0.23 - camX * 0.36} cy={H * 0.36} rx={18} ry={10} fill="rgba(220,240,255,0.22)" />
          <ThemedDoorwaySvg
            sceneId={scene.id}
            dx={dx}
            dy={dy}
            dw={dw}
            dh={dh}
            W={W}
            H={H}
            p={p}
            t={t}
            doorOpen={scene.door_open}
            knockShake={knockShake}
            innerBg="#070a0e"
            spill="rgba(218, 226, 175, 0.20)"
            doorStyle="roller_shutter"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "b4_pillar_corridor" && (
        <g>
          {/* Massive concrete parking columns + parked car silhouette */}
          {[0.14, 0.46, 0.78].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.10} width={104} height={H * 0.62} fill="#2d323a" stroke="#101318" strokeWidth={4} />
              <rect x={W * xr - camX * 0.38} y={H * 0.46} width={104} height={32} fill="#c89424" />
              <SignBox x={W * xr + 10 - camX * 0.38} y={H * 0.28} w={84} h={34} text={`B4-0${idx + 7}`} bg="#14181e" fg="#f2ebd6" fs={15} />
            </g>
          ))}
          <rect x={W * 0.25 - camX * 0.42} y={H * 0.56} width={W * 0.18} height={H * 0.16} rx={14} fill="#141920" stroke="#090c10" strokeWidth={3.5} />
          <circle cx={W * 0.27 - camX * 0.42} cy={H * 0.64} r={7} fill="#a82a26" />
          <circle cx={W * 0.41 - camX * 0.42} cy={H * 0.64} r={7} fill="#a82a26" />
        </g>
      )}
      {env === "b4_elevator_lobby" && (
        <g>
          {/* Red fire-hose cabinet + directory plaque on left */}
          <rect x={W * 0.14 - camX * 0.36} y={H * 0.26} width={120} height={180} fill="#7e1e20" stroke="#14080a" strokeWidth={4} />
          <SignBox x={W * 0.15 - camX * 0.36} y={H * 0.28} w={100} h={30} text="PCCC" bg="#141010" fg="#f2e6d0" fs={14} />
          <SignBox x={W * 0.34 - camX * 0.36} y={H * 0.22} w={135} h={120} text="B1 · B2 · B3 · B4" bg="#181e24" fg="#d6dce2" fs={13} />
          {/* Stainless freight elevator doors + glowing B5 indicator */}
          <rect x={W * 0.54 - camX * 0.38} y={H * 0.18} width={W * 0.28} height={H * 0.54} fill="#363f48" stroke="#0d1115" strokeWidth={7} />
          <line x1={W * 0.68 - camX * 0.38} y1={H * 0.18} x2={W * 0.68 - camX * 0.38} y2={H * 0.72} stroke="#0d1115" strokeWidth={6} />
          <SignBox x={W * 0.62 - camX * 0.38} y={H * 0.10} w={134} h={42} text="TẦNG B5" bg="#101418" fg="#ff3c32" fs={20} border="#3c444c" />
          <rect x={W * 0.84 - camX * 0.38} y={H * 0.42} width={34} height={68} rx={4} fill="#252c34" stroke="#0b0e12" strokeWidth={2.5} />
          <circle cx={W * 0.84 + 17 - camX * 0.38} cy={H * 0.445} r={6} fill="#ff483d" />
        </g>
      )}
      {env === "b4_phantom_level_b5" && (
        <g>
          {/* Submerged forbidden B5 floor water & drowned white sedan */}
          <rect x={-160} y={H * 0.68} width={W + 320} height={H * 0.38} fill={crimson ? "rgba(85, 16, 22, 0.78)" : "rgba(22, 48, 60, 0.78)"} />
          {[0, 1, 2, 3].map((i) => (
            <ellipse
              key={i}
              cx={W * (0.20 + i * 0.22) - camX * 0.45}
              cy={H * (0.76 + (i % 2) * 0.08)}
              rx={110}
              ry={12}
              fill="none"
              stroke="rgba(160, 215, 232, 0.22)"
              strokeWidth={2}
            />
          ))}
          {/* Submerged white sedan 29A-004.09 */}
          <path
            d={`M ${W * 0.12 - camX * 0.4} ${H * 0.70} L ${W * 0.16 - camX * 0.4} ${H * 0.54} L ${W * 0.24 - camX * 0.4} ${H * 0.44} L ${W * 0.40 - camX * 0.4} ${H * 0.44} L ${W * 0.46 - camX * 0.4} ${H * 0.55} L ${W * 0.50 - camX * 0.4} ${H * 0.70} Z`}
            fill="#6c787e"
            stroke="#10181d"
            strokeWidth={4}
          />
          <polygon points={`${W * 0.25 - camX * 0.4},${H * 0.46} ${W * 0.39 - camX * 0.4},${H * 0.46} ${W * 0.43 - camX * 0.4},${H * 0.55} ${W * 0.21 - camX * 0.4},${H * 0.55}`} fill="#142630" />
          <circle cx={W * 0.47 - camX * 0.4} cy={H * 0.62} r={10} fill="#d4f0ff" />
          <polygon points={`${W * 0.48 - camX * 0.4},${H * 0.62} ${W * 0.70 - camX * 0.4},${H * 0.54} ${W * 0.70 - camX * 0.4},${H * 0.72}`} fill="rgba(175, 232, 255, 0.18)" />
          <SignBox x={W * 0.12 - camX * 0.36} y={H * 0.20} w={175} h={42} text="B5 · NGẬP NƯỚC" bg="#6e1a1e" />
          {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.28} l1="BIỂN 29A-004.09" l2="NƯỚC NGẬP KÍN KÍNH" />}
        </g>
      )}
    </g>
  );
};

export const ColdFlowerVaultBackdrop: React.FC<ThemeBackdropProps> = ({
  scene,
  W,
  H,
  camX,
  p,
  t,
  crimson,
  clue,
  isDawn,
  knockShake,
  windowRect,
  renderWindowActors,
  renderDoorActors,
}) => {
  const env = scene.environment;
  const dx = W * 0.6 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;

  if (env === "flower_market_rain" || env === "flower_market_dawn") {
    const dawn = env === "flower_market_dawn" || isDawn;
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill={dawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        <rect x={-160} y={H * 0.66} width={W + 320} height={H * 0.40} fill={dawn ? "#2b353b" : "#151e24"} />

        {/* Wholesale market corrugated roof + cold-storage building */}
        <polygon points={`${W * 0.04 - camX * 0.4},${H * 0.22} ${W * 0.60 - camX * 0.4},${H * 0.16} ${W * 0.62 - camX * 0.4},${H * 0.24} ${W * 0.02 - camX * 0.4},${H * 0.28}`} fill="#20323e" stroke="#0c151c" strokeWidth={3.5} />
        <rect x={W * 0.06 - camX * 0.4} y={H * 0.24} width={W * 0.52} height={H * 0.48} fill={dawn ? "#293d4a" : "#182834"} stroke="#0a1218" strokeWidth={4} />
        {/* Stainless insulated freezer door on exterior wall */}
        <rect x={W * 0.38 - camX * 0.4} y={H * 0.34} width={W * 0.14} height={H * 0.38} fill="#667b8a" stroke="#0d1820" strokeWidth={4} />
        <SignBox x={W * 0.10 - camX * 0.4} y={H * 0.28} w={290} h={44} text="KHO LẠNH HOA TƯƠI -4°C" bg="#143244" fg="#bfefff" fs={17} />

        {/* Styrofoam crates & overflowing white chrysanthemum buckets */}
        {[0, 1, 2, 3].map((i) => {
          const bx = W * (0.62 + i * 0.085) - camX * 0.45;
          return (
            <g key={i}>
              <rect x={bx} y={H * 0.54} width={66} height={88} rx={4} fill="#cfd8dc" stroke="#182228" strokeWidth={3} />
              <circle cx={bx + 18} cy={H * 0.53} r={16} fill="#f2f4ec" stroke="#9aa8a4" strokeWidth={2} />
              <circle cx={bx + 36} cy={H * 0.51} r={18} fill="#f8faf4" stroke="#9aa8a4" strokeWidth={2} />
              <circle cx={bx + 50} cy={H * 0.54} r={15} fill="#edf0e6" stroke="#9aa8a4" strokeWidth={2} />
            </g>
          );
        })}
        {!dawn && <RainPuddleSvg cx={W * 0.42 - camX * 0.55} cy={H * 0.87} rx={135} ry={20} t={t} tint="rgba(130, 210, 240, 0.32)" />}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="cold_steel_panel" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.04} w={195} col={crimson ? "#ff7272" : "#cdf4ff"} glowRgba="rgba(175, 236, 255, 0.20)" />

      {env === "coldroom_viewport" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="frosted_freezer"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#300d16" : "#152a38"} />
                {/* Icy flower crates & mist seen through frosted glass */}
                {[0.14, 0.46, 0.74].map((xr, idx) => (
                  <g key={idx}>
                    <rect x={windowRect.x + windowRect.w * xr} y={windowRect.y + windowRect.h * 0.56} width={72} height={94} fill="#3c5a6c" />
                    <circle cx={windowRect.x + windowRect.w * xr + 36} cy={windowRect.y + windowRect.h * 0.54} r={22} fill="rgba(235,244,242,0.75)" />
                  </g>
                ))}
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.65} width={windowRect.w} height={windowRect.h * 0.35} fill="rgba(185, 234, 255, 0.16)" />
              </g>
            }
          />
          {/* Digital temperature panel & insulated parka on hook */}
          <SignBox x={W * 0.56 - camX * 0.38} y={H * 0.18} w={230} h={52} text={clue ? "NHIỆT ĐỘ: +38°C" : "NHIỆT ĐỘ: -4°C"} bg="#0e202c" fg={clue ? "#ff5244" : "#80ecff"} fs={20} border="#5e869c" />
          {/* Ceiling frost condenser blower */}
          <rect x={W * 0.56 - camX * 0.38} y={H * 0.30} width={220} height={86} rx={6} fill="#364c5a" stroke="#0d1820" strokeWidth={4} />
          <circle cx={W * 0.56 + 64 - camX * 0.38} cy={H * 0.30 + 43} r={28} fill="#14222c" stroke="#8ab4c8" strokeWidth={3} />
          <circle cx={W * 0.56 + 156 - camX * 0.38} cy={H * 0.30 + 43} r={28} fill="#14222c" stroke="#8ab4c8" strokeWidth={3} />
        </g>
      )}
      {env === "coldroom_heavy_door" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={225} h={44} text="CỬA KHO ĐÔNG · -4°C" bg="#1e4258" fg="#e8f8ff" fs={16} />
          {/* Red emergency exit push-mushroom button + white chalk line on floor threshold */}
          <rect x={W * 0.44 - camX * 0.38} y={H * 0.42} width={54} height={68} rx={5} fill="#c49a24" stroke="#0c151c" strokeWidth={3} />
          <circle cx={W * 0.44 + 27 - camX * 0.38} cy={H * 0.42 + 34} r={16} fill="#e0342e" stroke="#180a0a" strokeWidth={3} />
          <line x1={dx - 24} y1={H * 0.75} x2={dx + dw + 24} y2={H * 0.75} stroke="rgba(242, 248, 252, 0.85)" strokeWidth={5} strokeDasharray="16 8" />
          <ThemedDoorwaySvg
            sceneId={scene.id}
            dx={dx}
            dy={dy}
            dw={dw}
            dh={dh}
            W={W}
            H={H}
            p={p}
            t={t}
            doorOpen={scene.door_open}
            knockShake={knockShake}
            innerBg="#0c1822"
            spill="rgba(182, 236, 255, 0.30)"
            doorStyle="freezer_vault"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "coldroom_aisle_shelves" && (
        <g>
          {[0.08, 0.62].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.14} width={W * 0.28} height={H * 0.58} fill="#253b4a" stroke="#0e1c24" strokeWidth={4} />
              {[0.24, 0.42, 0.60].map((yr, j) => (
                <g key={j}>
                  <rect x={W * xr + 10 - camX * 0.38} y={H * yr} width={W * 0.28 - 20} height={12} fill="#6b8899" />
                  {[0, 1, 2].map((k) => (
                    <g key={k}>
                      <rect x={W * xr + 22 + k * 140 - camX * 0.38} y={H * yr - 48} width={110} height={48} rx={4} fill="#3a5260" stroke="#101d26" strokeWidth={2.5} />
                      <circle cx={W * xr + 54 + k * 140 - camX * 0.38} cy={H * yr - 50} r={14} fill="#f0f4ee" />
                      <circle cx={W * xr + 84 + k * 140 - camX * 0.38} cy={H * yr - 52} r={15} fill="#e6eee8" />
                    </g>
                  ))}
                </g>
              ))}
            </g>
          ))}
        </g>
      )}
      {env === "coldroom_packing_desk" && (
        <g>
          {/* Stainless flower packing table + piles of white chrysanthemums + clipboard */}
          <rect x={W * 0.16 - camX * 0.38} y={H * 0.48} width={W * 0.56} height={H * 0.24} fill="#2d4250" stroke="#0c1820" strokeWidth={4} />
          <rect x={W * 0.15 - camX * 0.38} y={H * 0.47} width={W * 0.58} height={18} fill="#7692a2" stroke="#0c1820" strokeWidth={3} />
          {[0.22, 0.31, 0.40].map((xr, idx) => (
            <g key={idx}>
              <ellipse cx={W * xr - camX * 0.38} cy={H * 0.455} rx={36} ry={16} fill="#3b5e4a" />
              <circle cx={W * xr - 14 - camX * 0.38} cy={H * 0.445} r={13} fill="#f6f8f0" />
              <circle cx={W * xr + 12 - camX * 0.38} cy={H * 0.44} r={14} fill="#eef4ec" />
            </g>
          ))}
          <rect x={W * 0.52 - camX * 0.38} y={H * 0.41} width={74} height={52} fill="#e2d9c4" stroke="#181c20" strokeWidth={2.5} />
          <circle cx={W * 0.56 - camX * 0.38} cy={H * 0.44} r={10} fill="#b82424" />
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.26} l1="PHIẾU XUẤT 04/07" l2="TRONG THÙNG: 38°C" accent="#6ee0ff" />}
        </g>
      )}
      {env === "coldroom_deep_freezer" && (
        <g>
          {/* Frosted evaporator coils with icicles + forbidden glowing unsealed crate */}
          <rect x={W * 0.20 - camX * 0.38} y={H * 0.10} width={W * 0.60} height={74} rx={8} fill="#2d4758" stroke="#0c1820" strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <polygon
              key={i}
              points={`${W * (0.24 + i * 0.085) - camX * 0.38},${H * 0.17} ${W * (0.25 + i * 0.085) - camX * 0.38},${H * 0.26 + (i % 3) * 16} ${W * (0.26 + i * 0.085) - camX * 0.38},${H * 0.17}`}
              fill="rgba(210, 244, 255, 0.72)"
            />
          ))}
          <rect x={W * 0.28 - camX * 0.38} y={H * 0.34} width={W * 0.42} height={H * 0.38} rx={6} fill="#182b38" stroke="#7ab8d0" strokeWidth={4} />
          {/* Eerie upside-down blooming chrysanthemum petals & warm mist */}
          <ellipse cx={W * 0.49 - camX * 0.38} cy={H * 0.34} rx={140} ry={34} fill="rgba(255, 195, 165, 0.18)" />
          {[0.38, 0.48, 0.58].map((xr, idx) => (
            <circle key={idx} cx={W * xr - camX * 0.38} cy={H * 0.33} r={22} fill="#f4f2ea" stroke="#c84848" strokeWidth={2.5} />
          ))}
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.26} l1="BUỒNG LẠNH CẤM" l2="CÚC TRẮNG NỞ NGƯỢC" accent="#6ee0ff" />}
        </g>
      )}
    </g>
  );
};
