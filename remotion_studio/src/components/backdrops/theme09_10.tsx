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

export const BarbershopTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#14110f" />
      <rect x={W * 0.24} y={horY - 172} width={W * 0.52} height={172} fill="#1f1814" stroke="#0c0907" strokeWidth={3} />
      {/* Arched warm storefront window */}
      <path d={`M ${W * 0.34} ${horY - 22} L ${W * 0.34} ${horY - 96} A 110 46 0 0 1 ${W * 0.56} ${horY - 96} L ${W * 0.56} ${horY - 22} Z`} fill="#dca44c" stroke="#18100a" strokeWidth={3} />
      {/* Glowing striped barber pole */}
      <rect x={W * 0.295} y={horY - 108} width={18} height={64} rx={8} fill="#f2efe6" stroke="#18120e" strokeWidth={2.5} />
      <rect x={W * 0.295} y={horY - 98} width={18} height={14} fill="#d83636" />
      <rect x={W * 0.295} y={horY - 74} width={18} height={14} fill="#2e5ea8" />
    </g>
  );
};

export const RiverFerryTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c171c" />
      {/* River horizon mist */}
      <rect x={-40} y={horY - 10} width={W + 80} height={26} fill="rgba(165, 198, 206, 0.14)" />
      {/* Wide ferry hull silhouette & wheelhouse */}
      <polygon points={`${W * 0.16},${horY - 4} ${W * 0.22},${horY - 46} ${W * 0.78},${horY - 46} ${W * 0.84},${horY - 4}`} fill="#16242b" stroke="#081014" strokeWidth={3} />
      <rect x={W * 0.38} y={horY - 114} width={W * 0.22} height={68} fill="#1c2e36" stroke="#081014" strokeWidth={3} />
      <rect x={W * 0.42} y={horY - 100} width={W * 0.14} height={26} fill="#ecc064" />
      <circle cx={W * 0.49} cy={horY - 126} r={7} fill="#ffe08c" />
    </g>
  );
};

export const MidnightBarbershopBackdrop: React.FC<ThemeBackdropProps> = ({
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
  const poleShift = (t * 28) % 32;

  if (env === "barber_foggy_alley" || env === "barber_dawn_alley") {
    const dawn = env === "barber_dawn_alley" || isDawn;
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={dawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Tight old alley shophouses on left & right */}
        <rect x={-120 - camX * 0.28} y={H * 0.08} width={W * 0.28} height={H * 0.64} fill={dawn ? "#3a352c" : "#181715"} stroke="#0b0a08" strokeWidth={3.5} />
        <rect x={W * 0.78 - camX * 0.28} y={H * 0.10} width={W * 0.30} height={H * 0.62} fill={dawn ? "#3d362d" : "#171614"} stroke="#0b0a08" strokeWidth={3.5} />
        <rect x={-160} y={H * 0.70} width={W + 320} height={H * 0.36} fill={dawn ? "#342e28" : "#181614"} />

        {/* Vintage wooden barbershop storefront */}
        <rect x={W * 0.18 - camX * 0.4} y={H * 0.14} width={W * 0.60} height={H * 0.58} fill={dawn ? "#3e2d20" : "#241b15"} stroke="#0e0a07" strokeWidth={4} />
        {/* Striped vintage canvas awning */}
        <rect x={W * 0.16 - camX * 0.4} y={H * 0.24} width={W * 0.64} height={28} fill="#6e2226" stroke="#14080a" strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={W * (0.18 + i * 0.105) - camX * 0.4} y={H * 0.24} width={38} height={28} fill="#d8cfb8" />
        ))}
        <SignBox x={W * 0.29 - camX * 0.4} y={H * 0.155} w={330} h={44} text="TIỆM TÓC SAU 0 GIỜ" bg="#661f24" fg="#f6ead2" fs={19} />

        {/* Glowing arched storefront glass & vintage wood door */}
        <rect x={W * 0.28 - camX * 0.4} y={H * 0.32} width={W * 0.28} height={H * 0.28} rx={12} fill={dawn ? "#554a3c" : "#d89c44"} stroke="#18100a" strokeWidth={5} />
        <rect x={W * 0.60 - camX * 0.4} y={H * 0.32} width={W * 0.14} height={H * 0.40} fill="#3c2516" stroke="#140c07" strokeWidth={4} />

        {/* Spinning classic red-white-blue barber pole */}
        <rect x={W * 0.21 - camX * 0.4} y={H * 0.30} width={28} height={138} rx={12} fill="#ede9dc" stroke="#16100c" strokeWidth={3.5} />
        {!dawn && (
          <g>
            <rect x={W * 0.21 + 2 - camX * 0.4} y={H * 0.32 + poleShift * 0.6} width={24} height={22} fill="#d43030" />
            <rect x={W * 0.21 + 2 - camX * 0.4} y={H * 0.37 + poleShift * 0.6} width={24} height={22} fill="#2a5ca8" />
            <circle cx={W * 0.22 - camX * 0.4} cy={H * 0.37} r={62} fill="rgba(235, 92, 92, 0.16)" />
            <RainPuddleSvg cx={W * 0.46 - camX * 0.55} cy={H * 0.87} rx={138} ry={20} t={t} tint="rgba(218, 152, 74, 0.30)" />
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="vintage_barber_wood" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.06} w={22} col={crimson ? "#ff7070" : "#ffd888"} glowRgba="rgba(255, 204, 118, 0.20)" />

      {env === "barber_shop_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="arched_vintage"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#320b12" : "#0e1218"} />
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.72} width={windowRect.w} height={windowRect.h * 0.28} fill="#18181a" />
                {/* Glowing spinning red-white-blue barber pole right outside glass */}
                <rect x={windowRect.x + windowRect.w * 0.10} y={windowRect.y + windowRect.h * 0.24} width={22} height={116} rx={10} fill="#ebe6d8" stroke="#18120e" strokeWidth={2.5} />
                <rect x={windowRect.x + windowRect.w * 0.10 + 2} y={windowRect.y + windowRect.h * 0.28 + poleShift * 0.5} width={18} height={20} fill="#d63232" />
                <rect x={windowRect.x + windowRect.w * 0.10 + 2} y={windowRect.y + windowRect.h * 0.42 + poleShift * 0.5} width={18} height={20} fill="#2b5ca6" />
                {/* Warm old alley lamp */}
                <circle cx={windowRect.x + windowRect.w * 0.80} cy={windowRect.y + windowRect.h * 0.28} r={42} fill="rgba(255, 206, 122, 0.26)" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
          />
          {/* Right wall: vintage hair chart + analog clock stuck at 00:15 */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={245} h={42} text="ĐÈN XOAY TỰ BẬT 0H15" bg="#7c2026" fs={15} />
          <circle cx={W * 0.78 - camX * 0.38} cy={H * 0.34} r={44} fill="#e6dec6" stroke="#3c2616" strokeWidth={7} />
          <line x1={W * 0.78 - camX * 0.38} y1={H * 0.34} x2={W * 0.78 - camX * 0.38} y2={H * 0.34 - 26} stroke="#1a120c" strokeWidth={4} />
          <line x1={W * 0.78 - camX * 0.38} y1={H * 0.34} x2={W * 0.78 + 26 - camX * 0.38} y2={H * 0.34} stroke="#1a120c" strokeWidth={3.5} />
          <rect x={W * 0.58 - camX * 0.38} y={H * 0.25} width={132} height={155} fill="#251d17" stroke="#5e4328" strokeWidth={4} />
        </g>
      )}
      {env === "barber_glass_door" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={225} h={44} text="CỬA KÍNH RA HẺM" bg="#382518" fg="#f2dfc0" />
          {/* Wooden coat rack with white barber cape */}
          <line x1={W * 0.22 - camX * 0.36} y1={H * 0.34} x2={W * 0.22 - camX * 0.36} y2={H * 0.72} stroke="#442b1a" strokeWidth={10} />
          <path d={`M ${W * 0.22 - 28 - camX * 0.36} ${H * 0.62} L ${W * 0.22 - 14 - camX * 0.36} ${H * 0.36} L ${W * 0.22 + 16 - camX * 0.36} ${H * 0.36} L ${W * 0.22 + 30 - camX * 0.36} ${H * 0.62} Z`} fill="#d8d4c6" stroke="#181410" strokeWidth={3} />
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
            innerBg="#0e1015"
            spill="rgba(255, 200, 128, 0.24)"
            doorStyle="vintage_wood"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "barber_mirror_chairs" && (
        <g>
          {[0.18, 0.60].map((xr, idx) => {
            const mx = W * xr - camX * 0.38;
            return (
              <g key={idx}>
                {/* Ornate brass-framed barbershop wall mirror */}
                <rect x={mx} y={H * 0.14} width={215} height={245} rx={8} fill="#141e26" stroke="#9e7b3c" strokeWidth={8} />
                <polygon points={`${mx + 22},${H * 0.15} ${mx + 62},${H * 0.15} ${mx + 14},${H * 0.36} ${mx + 6},${H * 0.36}`} fill="rgba(220,238,255,0.08)" />
                {/* Shelf with glass tonic bottles */}
                <rect x={mx - 8} y={H * 0.40} width={231} height={14} fill="#462c1a" stroke="#140c06" strokeWidth={2.5} />
                {[0, 1, 2].map((b) => (
                  <rect key={b} x={mx + 18 + b * 44} y={H * 0.36} width={18} height={36} rx={4} fill={b === 0 ? "#2e7a56" : b === 1 ? "#b6802c" : "#3a6ea8"} stroke="#12100e" strokeWidth={2} />
                ))}
                {/* Classic burgundy leather barber chair */}
                <rect x={mx + 44} y={H * 0.48} width={126} height={H * 0.18} rx={14} fill="#5e1b22" stroke="#160a0c" strokeWidth={4} />
                <rect x={mx + 96} y={H * 0.66} width={22} height={H * 0.06} fill="#8a96a0" />
                <ellipse cx={mx + 107} cy={H * 0.72} rx={52} ry={10} fill="#5c6670" />
              </g>
            );
          })}
          <SignBox x={W * 0.21 - camX * 0.38} y={H * 0.08} w={150} h={36} text="GHẾ SỐ 01" bg="#8c2024" fs={16} />
        </g>
      )}
      {env === "barber_counter_drawer" && (
        <g>
          {/* Antique wood apothecary barber cabinet with bottom drawer cracked open ominously */}
          <rect x={W * 0.16 - camX * 0.38} y={H * 0.44} width={W * 0.54} height={H * 0.28} fill="#362216" stroke="#120a05" strokeWidth={4} />
          <rect x={W * 0.15 - camX * 0.38} y={H * 0.43} width={W * 0.56} height={16} fill="#523522" stroke="#120a05" strokeWidth={3} />
          {[0, 1].map((row) => (
            <g key={row}>
              <rect x={W * 0.19 - camX * 0.38} y={H * (0.48 + row * 0.08)} width={W * 0.48} height={58} fill="#2b1b11" stroke="#120a05" strokeWidth={3} />
              <circle cx={W * 0.43 - camX * 0.38} cy={H * (0.48 + row * 0.08) + 29} r={7} fill="#d6a84c" />
            </g>
          ))}
          {/* Bottom forbidden drawer slightly pulled open with black hair wisps */}
          <rect x={W * 0.18 - camX * 0.38} y={H * 0.64} width={W * 0.50} height={66} fill="#1c0d0e" stroke="#9e2828" strokeWidth={3.5} />
          {/* Blue barbicide comb sterilizer jar & ledger on counter */}
          <rect x={W * 0.22 - camX * 0.38} y={H * 0.36} width={38} height={64} rx={6} fill="rgba(54, 152, 212, 0.72)" stroke="#c8dce6" strokeWidth={3} />
          <rect x={W * 0.34 - camX * 0.38} y={H * 0.40} width={112} height={28} fill="#dcd2bc" stroke="#1c140e" strokeWidth={2.5} />
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.26} l1="SỔ CẮT TÓC 00:00" l2="KHÁCH KHÔNG CÓ GÁY" accent="#e09a52" />}
        </g>
      )}
      {env === "barber_dark_backroom" && (
        <g>
          {/* Rebuilt dim rear hair-washing room: ceramic washbasin, towel & glass hair-jar shelves, clogged floor drain */}
          <rect x={W * 0.14 - camX * 0.38} y={H * 0.16} width={W * 0.24} height={H * 0.36} fill="#241b15" stroke="#0e0a07" strokeWidth={4} />
          {[0.28, 0.42].map((yr, r) => (
            <g key={r}>
              <rect x={W * 0.14 - camX * 0.38} y={H * yr} width={W * 0.24} height={10} fill="#463222" />
              {[0, 1, 2].map((j) => (
                <rect key={j} x={W * 0.17 + j * 110 - camX * 0.38} y={H * yr - 44} width={44} height={44} rx={6} fill="rgba(195, 210, 200, 0.24)" stroke="#6c7a74" strokeWidth={2.5} />
              ))}
            </g>
          ))}
          {/* Ceramic hair-washing sink & chrome gooseneck faucet */}
          <rect x={W * 0.56 - camX * 0.38} y={H * 0.44} width={190} height={H * 0.28} rx={12} fill="#2e3538" stroke="#0d1114" strokeWidth={4} />
          <ellipse cx={W * 0.56 + 95 - camX * 0.38} cy={H * 0.45} rx={78} ry={22} fill="#c8d0d2" stroke="#182024" strokeWidth={4} />
          <path d={`M ${W * 0.56 + 150 - camX * 0.38} ${H * 0.44} L ${W * 0.56 + 150 - camX * 0.38} ${H * 0.36} A 20 20 0 0 0 ${W * 0.56 + 110 - camX * 0.38} ${H * 0.36}`} fill="none" stroke="#a6b6be" strokeWidth={7} />
          {/* Clogged floor drain with dark coiled hair */}
          <ellipse cx={W * 0.46 - camX * 0.44} cy={H * 0.84} rx={66} ry={15} fill="#0e1012" stroke="#525a60" strokeWidth={3.5} />
          <path d={`M ${W * 0.43 - camX * 0.44} ${H * 0.84} Q ${W * 0.46 - camX * 0.44} ${H * 0.80} ${W * 0.50 - camX * 0.44} ${H * 0.85}`} fill="none" stroke="#070709" strokeWidth={8} />
        </g>
      )}
    </g>
  );
};

export const RiverFerryBackdrop: React.FC<ThemeBackdropProps> = ({
  scene,
  W,
  H,
  camX,
  p,
  t,
  crimson,
  clue,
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

  if (env === "ferry_muddy_pier") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.56} fill="url(#skyNight)" />
        {/* Dark muddy river surface & swirling low fog */}
        <rect x={-160} y={H * 0.52} width={W + 320} height={H * 0.22} fill="#142126" />
        <ellipse cx={W * 0.5} cy={H * 0.54} rx={W * 0.7} ry={48} fill="rgba(162, 188, 194, 0.14)" />
        {/* Muddy sloped concrete ferry landing ramp */}
        <polygon points={`-160,${H} -160,${H * 0.68} ${W * 0.64 - camX * 0.45},${H * 0.72} ${W + 160},${H * 0.84} ${W + 160},${H}`} fill="#25221d" stroke="#100e0b" strokeWidth={4} />
        {/* Wooden mooring bollards + pier fog lantern pole */}
        {[0.14, 0.34, 0.54].map((xr, idx) => (
          <rect key={idx} x={W * xr - camX * 0.45} y={H * 0.62} width={28} height={82} rx={5} fill="#3c2c1e" stroke="#120c08" strokeWidth={3.5} />
        ))}
        <line x1={W * 0.22 - camX * 0.42} y1={H * 0.68} x2={W * 0.22 - camX * 0.42} y2={H * 0.22} stroke="#283238" strokeWidth={9} />
        <circle cx={W * 0.22 - camX * 0.42} cy={H * 0.23} r={12} fill="#ffda82" />
        <circle cx={W * 0.22 - camX * 0.42} cy={H * 0.23} r={96} fill="rgba(255, 212, 128, 0.16)" />
        {/* Docked dark ferry hull prow on right */}
        <polygon points={`${W * 0.66 - camX * 0.4},${H * 0.72} ${W * 0.74 - camX * 0.4},${H * 0.46} ${W + 140},${H * 0.46} ${W + 140},${H * 0.74}`} fill="#1a2c34" stroke="#0a1418" strokeWidth={4} />
        <rect x={W * 0.78 - camX * 0.4} y={H * 0.28} width={W * 0.24} height={H * 0.18} fill="#20353e" stroke="#0a1418" strokeWidth={4} />
        <rect x={W * 0.81 - camX * 0.4} y={H * 0.32} width={W * 0.12} height={H * 0.08} fill="#ecc064" />
        <SignBox x={W * 0.26 - camX * 0.42} y={H * 0.26} w={260} h={44} text="BẾN PHÀ SÔNG ĐỤC" bg="#1e3442" fg="#f4df9e" fs={18} />
        <RainPuddleSvg cx={W * 0.38 - camX * 0.55} cy={H * 0.88} rx={138} ry={20} t={t} tint="rgba(96, 86, 62, 0.42)" />
      </g>
    );
  }

  if (env === "ferry_open_deck") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.58} fill="url(#skyNight)" />
        {/* Mid-river pitch-black misty water visible over deck rail */}
        <rect x={-160} y={H * 0.48} width={W + 320} height={H * 0.24} fill="#101d22" />
        <ellipse cx={W * 0.5} cy={H * 0.52} rx={W * 0.75} ry={58} fill="rgba(165, 198, 206, 0.16)" />
        {/* Steel ferry open passenger deck + yellow safety perimeter stripe */}
        <rect x={-160} y={H * 0.70} width={W + 320} height={H * 0.36} fill="#1e2a30" />
        <rect x={-160} y={H * 0.70} width={W + 320} height={14} fill="#c4942a" />
        {/* Heavy steel ferry cable railing + hanging orange lifebuoys + brass ship bell */}
        <line x1={-160} y1={H * 0.52} x2={W + 160} y2={H * 0.52} stroke="#50626e" strokeWidth={6} />
        <line x1={-160} y1={H * 0.61} x2={W + 160} y2={H * 0.61} stroke="#3c4c56" strokeWidth={4} />
        {[0.08, 0.24, 0.40, 0.56, 0.72, 0.88].map((xr, idx) => (
          <rect key={idx} x={W * xr - camX * 0.45} y={H * 0.52} width={14} height={H * 0.18} fill="#2e3d46" stroke="#0c1418" strokeWidth={2.5} />
        ))}
        {/* Hanging orange lifebuoy on left rail & brass ferry bell on right mast */}
        <circle cx={W * 0.18 - camX * 0.45} cy={H * 0.58} r={34} fill="none" stroke="#d85828" strokeWidth={13} />
        <circle cx={W * 0.18 - camX * 0.45} cy={H * 0.58} r={34} fill="none" stroke="#f0ece0" strokeWidth={13} strokeDasharray="16 38" />
        <rect x={W * 0.80 - camX * 0.42} y={H * 0.14} width={16} height={H * 0.56} fill="#28363e" />
        <path d={`M ${W * 0.76 - camX * 0.42} ${H * 0.34} Q ${W * 0.78 - camX * 0.42} ${H * 0.26} ${W * 0.80 - camX * 0.42} ${H * 0.34} Z`} fill="#d8a842" stroke="#18120a" strokeWidth={3} />
        <SignBox x={W * 0.32 - camX * 0.4} y={H * 0.22} w={270} h={42} text="BOONG PHÀ · 7 KHÁCH" bg="#1c3442" fg="#f4dc98" fs={17} />
      </g>
    );
  }

  if (env === "ferry_dawn_riverbank") {
    return (
      <g>
        {/* Golden peaceful sunrise over wide muddy river & opposite bamboo shore */}
        <rect x={-160} y={-40} width={W + 320} height={H * 0.52} fill="url(#skyDawn)" />
        <circle cx={W * 0.68 - camX * 0.14} cy={H * 0.42} r={58} fill="rgba(255, 224, 152, 0.55)" />
        {/* Distant tree/bamboo shoreline */}
        <polygon points={`-160,${H * 0.48} ${W * 0.18},${H * 0.42} ${W * 0.44},${H * 0.46} ${W * 0.78},${H * 0.41} ${W + 160},${H * 0.47} ${W + 160},${H * 0.52} -160,${H * 0.52}`} fill="#263832" />
        {/* Calm wide morning river with golden sun reflections */}
        <rect x={-160} y={H * 0.48} width={W + 320} height={H * 0.26} fill="#3c5258" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={W * (0.62 - i * 0.02) - camX * 0.2} y={H * (0.51 + i * 0.05)} width={180 + i * 36} height={8} rx={4} fill="rgba(255, 214, 148, 0.42)" />
        ))}
        {/* Peaceful muddy grassy riverbank foreground + quiet wooden pier stakes */}
        <polygon points={`-160,${H} -160,${H * 0.70} ${W * 0.52},${H * 0.74} ${W + 160},${H * 0.68} ${W + 160},${H}`} fill="#2c3326" />
        {[0.14, 0.26, 0.84].map((xr, idx) => (
          <rect key={idx} x={W * xr - camX * 0.45} y={H * 0.64} width={22} height={74} rx={4} fill="#4a3826" stroke="#18120c" strokeWidth={3} />
        ))}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="riveted_hull" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.06} w={22} col={crimson ? "#ff7070" : "#ffd884"} glowRgba="rgba(255, 204, 118, 0.18)" caged />

      {env === "ferry_wheelhouse_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="angled_bridge"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#320b12" : "#0b1720"} />
                {/* Drifting muddy river horizon, fog banks & amber distant pier lantern */}
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.58} width={windowRect.w} height={windowRect.h * 0.42} fill="#16242a" />
                <ellipse cx={windowRect.x + windowRect.w * 0.48} cy={windowRect.y + windowRect.h * 0.58} rx={windowRect.w * 0.55} ry={28} fill="rgba(182, 208, 214, 0.22)" />
                <circle cx={windowRect.x + windowRect.w * 0.82} cy={windowRect.y + windowRect.h * 0.48} r={22} fill="rgba(255, 206, 116, 0.34)" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
          />
          {/* Right bulkhead: brass marine compass + hanging orange life vest */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={235} h={42} text="BUỒNG LÁI PHÀ ĐÊM" bg="#1c3544" fg="#f4dc96" />
          <rect x={W * 0.62 - camX * 0.38} y={H * 0.28} width={96} height={138} rx={14} fill="#d45622" stroke="#18100a" strokeWidth={4} />
          <rect x={W * 0.62 + 12 - camX * 0.38} y={H * 0.33} width={72} height={14} fill="#e8e6dc" />
          <circle cx={W * 0.80 - camX * 0.38} cy={H * 0.36} r={38} fill="#18262e" stroke="#b8903e" strokeWidth={6} />
          <line x1={W * 0.80 - camX * 0.38} y1={H * 0.36} x2={W * 0.80 + 18 - camX * 0.38} y2={H * 0.36 - 16} stroke="#e84a3c" strokeWidth={3.5} />
        </g>
      )}
      {env === "ferry_cabin_door" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={225} h={44} text="HẦM MÁY · KHÓA" bg="#8c2222" />
          {/* Red marine fire-axe box & hanging signal lantern */}
          <rect x={W * 0.14 - camX * 0.36} y={H * 0.30} width={118} height={165} fill="#6e1e20" stroke="#14080a" strokeWidth={4} />
          <line x1={W * 0.14 + 34 - camX * 0.36} y1={H * 0.34} x2={W * 0.14 + 86 - camX * 0.36} y2={H * 0.44} stroke="#c89a56" strokeWidth={8} />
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
            innerBg="#081218"
            spill="rgba(162, 226, 218, 0.24)"
            doorStyle="ship_bulkhead"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "ferry_engine_desk" && (
        <g>
          {/* Maritime helm console with spoked wooden ship wheel + brass engine telegraph */}
          <rect x={W * 0.16 - camX * 0.38} y={H * 0.48} width={W * 0.54} height={H * 0.24} fill="#25353f" stroke="#0c151a" strokeWidth={4} />
          {/* Spoked wooden ship wheel */}
          <g transform={`translate(${W * 0.34 - camX * 0.38}, ${H * 0.42})`}>
            <circle cx={0} cy={0} r={66} fill="none" stroke="#5a3b22" strokeWidth={12} />
            <circle cx={0} cy={0} r={16} fill="#b88d3a" stroke="#18120a" strokeWidth={3} />
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1={-82} y1={0} x2={82} y2={0} stroke="#5a3b22" strokeWidth={7} transform={`rotate(${a})`} />
            ))}
          </g>
          {/* Brass engine-order telegraph lever */}
          <rect x={W * 0.52 - camX * 0.38} y={H * 0.36} width={44} height={H * 0.16} fill="#36444e" stroke="#0c151a" strokeWidth={3} />
          <circle cx={W * 0.52 + 22 - camX * 0.38} cy={H * 0.35} r={34} fill="#e6dec6" stroke="#b88e3a" strokeWidth={7} />
          <line x1={W * 0.52 + 22 - camX * 0.38} y1={H * 0.35} x2={W * 0.52 + 48 - camX * 0.38} y2={H * 0.30} stroke="#1a1410" strokeWidth={6} />
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.26} l1="SỔ BẾN NĂM 1998" l2="7 LÊN · CHỈ 6 BÓNG" accent="#e0b254" />}
        </g>
      )}
      {env === "ferry_lower_hull" && (
        <g>
          {/* Rebuilt lower-hull marine diesel engine room: curved steel ribs, massive engine block, copper exhaust pipes & murky bilge */}
          {[0.12, 0.32, 0.52, 0.72, 0.90].map((xr, idx) => (
            <path key={idx} d={`M ${W * xr - camX * 0.36} 0 Q ${W * xr - 28 - camX * 0.36} ${H * 0.36} ${W * xr - camX * 0.36} ${H * 0.72}`} fill="none" stroke="#0d181e" strokeWidth={18} />
          ))}
          {/* Massive riveted marine diesel engine block */}
          <rect x={W * 0.22 - camX * 0.38} y={H * 0.28} width={W * 0.44} height={H * 0.44} rx={10} fill="#1f323b" stroke="#0b1418" strokeWidth={5} />
          {[0.28, 0.38, 0.48, 0.58].map((xr, idx) => (
            <rect key={idx} x={W * xr - camX * 0.38} y={H * 0.20} width={34} height={90} rx={4} fill="#4c3c30" stroke="#120e0a" strokeWidth={3} />
          ))}
          {/* Red overheating engine gauge */}
          <circle cx={W * 0.44 - camX * 0.38} cy={H * 0.44} r={32} fill="#e6dfd0" stroke="#9e2a24" strokeWidth={6} />
          <line x1={W * 0.44 - camX * 0.38} y1={H * 0.44} x2={W * 0.44 + 20 - camX * 0.38} y2={H * 0.44 - 12} stroke="#c82828" strokeWidth={4} />
          {/* Murky flooded bilge water under metal grate */}
          <rect x={-160} y={H * 0.74} width={W + 320} height={H * 0.32} fill="rgba(16, 36, 40, 0.76)" />
        </g>
      )}
    </g>
  );
};
