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

/* ============================================================================
 * S2-03: PHONG TỤC ĐÁM CƯỚI ĐÊM LÀNG GÒ (village_folklore) — 10 Environments
 * ============================================================================ */

export const VillageFolkloreTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.72;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0e0c0a" />
      {/* Curved ancient Vietnamese village gate (Cổng Làng Gò) */}
      <path d={`M ${W * 0.26} ${horY - 175} Q ${W * 0.50} ${horY - 235} ${W * 0.74} ${horY - 175} L ${W * 0.70} ${horY - 140} L ${W * 0.30} ${horY - 140} Z`} fill="#3b1b14" stroke="#0c0705" strokeWidth={4} />
      <rect x={W * 0.30} y={horY - 140} width={W * 0.40} height={140} fill="#261c16" stroke="#0c0705" strokeWidth={4} />
      <path d={`M ${W * 0.42} ${horY} L ${W * 0.42} ${horY - 82} A ${W * 0.08} 56 0 0 1 ${W * 0.58} ${horY - 82} L ${W * 0.58} ${horY} Z`} fill="#0c0806" />
      {/* Glowing crimson wedding lanterns flanking gate */}
      {[0.35, 0.65].map((xr, i) => (
        <g key={i}>
          <ellipse cx={W * xr} cy={horY - 104} rx={16} ry={22} fill="#d82c24" stroke="#180806" strokeWidth={3} />
          <circle cx={W * xr} cy={horY - 104} r={54} fill="rgba(255, 72, 48, 0.22)" />
        </g>
      ))}
    </g>
  );
};

export const VillageFolkloreBackdrop: React.FC<ThemeBackdropProps> = ({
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
  const dx = W * 0.60 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;
  const sway = Math.sin(t * 1.9) * 8;

  // 5 Exterior Village Folklore Worlds
  if (
    env === "flk_village_gate" ||
    env === "flk_stone_well" ||
    env === "flk_communal_yard" ||
    env === "flk_bamboo_dike" ||
    env === "flk_dawn_paddy"
  ) {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {!isDawn && <circle cx={W * 0.78 - camX * 0.10} cy={H * 0.18} r={44} fill={crimson ? "rgba(220,62,48,0.68)" : "rgba(244,232,196,0.52)"} />}
        <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.44} fill={isDawn ? "#2b3824" : "#161a14"} />

        {env === "flk_village_gate" && (
          <g>
            {/* Ancient brick gate with curved mossy roof & red wedding lanterns */}
            <path d={`M ${W * 0.16 - camX * 0.36} ${H * 0.24} Q ${W * 0.48 - camX * 0.36} ${H * 0.12} ${W * 0.80 - camX * 0.36} ${H * 0.24} L ${W * 0.74 - camX * 0.36} ${H * 0.32} L ${W * 0.22 - camX * 0.36} ${H * 0.32} Z`} fill="#482018" stroke="#100806" strokeWidth={4} />
            <rect x={W * 0.22 - camX * 0.36} y={H * 0.32} width={W * 0.52} height={H * 0.36} fill="#36281e" stroke="#100806" strokeWidth={4} />
            <path d={`M ${W * 0.38 - camX * 0.36} ${H * 0.68} L ${W * 0.38 - camX * 0.36} ${H * 0.46} A ${W * 0.10} 86 0 0 1 ${W * 0.58 - camX * 0.36} ${H * 0.46} L ${W * 0.58 - camX * 0.36} ${H * 0.68} Z`} fill="#0e0a08" />
            <SignBox x={W * 0.39 - camX * 0.36} y={H * 0.33} w={W * 0.18} h={42} text="LÀNG GÒ CỔ" bg="#5a1c14" fg="#f6d884" fs={19} />
            {[0.28, 0.68].map((xr, idx) => (
              <g key={idx} transform={`translate(${W * xr - camX * 0.36}, ${H * 0.38}) rotate(${sway * 0.4})`}>
                <circle cx={0} cy={24} r={76} fill="rgba(255, 68, 42, 0.22)" />
                <ellipse cx={0} cy={24} rx={20} ry={28} fill="#d62820" stroke="#180604" strokeWidth={3} />
                <line x1={0} y1={52} x2={0} y2={82} stroke="#e6b64c" strokeWidth={4} />
              </g>
            ))}
          </g>
        )}

        {env === "flk_stone_well" && (
          <g>
            {/* Swaying dark bamboo grove behind ancient mossy stone well */}
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1={W * 0.04 + i * 168 - camX * 0.28} y1={H * 0.66} x2={W * 0.06 + i * 168 + sway - camX * 0.28} y2={H * 0.06} stroke="#142218" strokeWidth={12} />
            ))}
            <g transform={`translate(${W * 0.62 - camX * 0.42}, ${H * 0.58})`}>
              <rect x={-125} y={-20} width={250} height={112} rx={12} fill="#363834" stroke="#0d100e" strokeWidth={5} />
              <ellipse cx={0} cy={-20} rx={125} ry={32} fill="#0e1a1c" stroke="#4e524a" strokeWidth={8} />
              <ellipse cx={0} cy={-20} rx={92} ry={18} fill={crimson ? "rgba(215, 42, 42, 0.35)" : "rgba(128, 224, 212, 0.22)"} />
              <line x1={-110} y1={-195} x2={-110} y2={-16} stroke="#3c2618" strokeWidth={10} />
              <line x1={110} y1={-195} x2={110} y2={-16} stroke="#3c2618" strokeWidth={10} />
              <line x1={-128} y1={-188} x2={128} y2={-188} stroke="#4a301e" strokeWidth={12} />
              <line x1={0} y1={-188} x2={0} y2={-30} stroke="#a0885c" strokeWidth={4} />
            </g>
          </g>
        )}

        {env === "flk_communal_yard" && (
          <g>
            {/* Village communal house roof (Đình Làng) + crimson wedding palanquin (Kiệu Cưới Đỏ) */}
            <path d={`M ${W * 0.06 - camX * 0.32} ${H * 0.26} Q ${W * 0.50 - camX * 0.32} ${H * 0.10} ${W * 0.94 - camX * 0.32} ${H * 0.26} L ${W * 0.86 - camX * 0.32} ${H * 0.36} L ${W * 0.14 - camX * 0.32} ${H * 0.36} Z`} fill="#4a1d15" stroke="#120705" strokeWidth={4} />
            <rect x={W * 0.16 - camX * 0.32} y={H * 0.36} width={W * 0.68} height={H * 0.28} fill="#261812" stroke="#100906" strokeWidth={4} />
            {/* Crimson bridal palanquin resting in center yard */}
            <g transform={`translate(${W * 0.66 - camX * 0.44}, ${H * 0.56})`}>
              <line x1={-210} y1={72} x2={210} y2={72} stroke="#5e3418" strokeWidth={12} strokeLinecap="round" />
              <rect x={-96} y={-56} width={192} height={154} fill="#8a1a18" stroke="#180605" strokeWidth={4} />
              <rect x={-64} y={-24} width={128} height={106} fill="#380a0a" stroke="#d8a846" strokeWidth={3} />
              <polygon points="-118,-56 0,-118 118,-56" fill="#a8241e" stroke="#d8a846" strokeWidth={4} />
            </g>
          </g>
        )}

        {env === "flk_bamboo_dike" && (
          <g>
            {/* Winding dirt dike with tall bending bamboo & floating procession lanterns */}
            <polygon points={`${W * 0.42 - camX * 0.34},${H * 0.62} ${W * 0.58 - camX * 0.34},${H * 0.62} ${W * 0.86 - camX * 0.68},${H} ${W * 0.14 - camX * 0.68},${H}`} fill="#2d251b" />
            {[0.08, 0.16, 0.24, 0.76, 0.84, 0.92].map((xr, i) => (
              <path key={i} d={`M ${W * xr - camX * 0.38} ${H * 0.68} Q ${W * xr + sway * 1.4 - camX * 0.38} ${H * 0.36} ${W * xr + (i < 3 ? 65 : -65) + sway - camX * 0.38} ${H * 0.06}`} fill="none" stroke="#192a1b" strokeWidth={12} />
            ))}
            {[0.38, 0.48, 0.58].map((xr, idx) => (
              <g key={idx}>
                <circle cx={W * xr - camX * 0.30} cy={H * 0.54 + Math.sin(t * 2.2 + idx) * 8} r={34} fill="rgba(255, 68, 42, 0.25)" />
                <ellipse cx={W * xr - camX * 0.30} cy={H * 0.54 + Math.sin(t * 2.2 + idx) * 8} rx={11} ry={16} fill="#e63226" />
              </g>
            ))}
          </g>
        )}

        {env === "flk_dawn_paddy" && (
          <g>
            <circle cx={W * 0.74 - camX * 0.12} cy={H * 0.22} r={58} fill="rgba(255, 214, 142, 0.40)" />
            {/* Sunlit terraced rice paddies */}
            <polygon points={`-160,${H * 0.62} ${W + 160},${H * 0.62} ${W + 160},${H} -160,${H}`} fill="#2f4228" />
            {[0.68, 0.76, 0.86].map((yr, i) => (
              <line key={i} x1={-160} y1={H * yr} x2={W + 160} y2={H * yr} stroke="#4e6840" strokeWidth={5} />
            ))}
            <ellipse cx={W * 0.48 - camX * 0.32} cy={H * 0.72} rx={240} ry={16} fill="rgba(255, 224, 165, 0.22)" />
          </g>
        )}
      </g>
    );
  }

  // 5 Interior Folklore Environments
  return (
    <g>
      <TexturedInteriorShell material="ancient_wood_brick" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "flk_ancestral_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="barred_security"
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#100b0a" />
                <circle cx={windowRect.x + windowRect.w * 0.35} cy={windowRect.y + windowRect.h * 0.55} r={85} fill="rgba(235, 58, 38, 0.26)" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
            renderWindowActors={renderWindowActors}
          />
          <SignBox x={W * 0.58 - camX * 0.36} y={H * 0.16} w={250} h={46} text="ĐÓNG THEN · CẤM NHÌN RA" bg="#6e1a14" fg="#f6d680" fs={16} />
          <HangingFixtureSvg x={W * 0.70 - camX * 0.32} y={H * 0.12} w={24} col="#ffb856" glowRgba="rgba(255, 165, 72, 0.18)" />
        </g>
      )}

      {env === "flk_wooden_door" && (
        <g>
          {/* Yellow Daoist talisman pasted above ancient wooden door */}
          <rect x={dx + dw * 0.44} y={dy - 66} width={36} height={62} fill="#e6ba44" stroke="#160c06" strokeWidth={3} />
          <line x1={dx + dw * 0.44 + 18} y1={dy - 58} x2={dx + dw * 0.44 + 18} y2={dy - 14} stroke="#b8201c" strokeWidth={4} />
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
            innerBg="#100908"
            spill={crimson ? "rgba(235, 42, 36, 0.28)" : "rgba(255, 132, 68, 0.20)"}
            doorStyle="vintage_wood"
            renderDoorActors={renderDoorActors}
          />
          <HangingFixtureSvg x={W * 0.26 - camX * 0.32} y={H * 0.12} w={24} col="#ffbe62" glowRgba="rgba(255, 168, 76, 0.18)" />
        </g>
      )}

      {env === "flk_altar_hall" && (
        <g>
          {/* Traditional lacquered ancestral altar + red Song Hỷ wedding scroll + smoking incense */}
          <rect x={W * 0.24 - camX * 0.36} y={H * 0.36} width={W * 0.52} height={H * 0.36} fill="#3d1810" stroke="#120705" strokeWidth={5} />
          <rect x={W * 0.22 - camX * 0.36} y={H * 0.35} width={W * 0.56} height={22} fill="#5e2416" stroke="#d4a03e" strokeWidth={3} />
          {/* Crimson wedding calligraphy banner (HỶ) */}
          <rect x={W * 0.43 - camX * 0.36} y={H * 0.11} width={W * 0.14} height={H * 0.22} fill="#8e1816" stroke="#e0b248" strokeWidth={4} />
          <text x={W * 0.50 - camX * 0.36} y={H * 0.25} textAnchor="middle" fill="#f8d876" fontSize={44} fontWeight={900} fontFamily={FONT}>囍</text>
          {/* Brass incense urn + glowing red candles */}
          <ellipse cx={W * 0.50 - camX * 0.36} cy={H * 0.33} rx={42} ry={18} fill="#b88834" stroke="#1c1208" strokeWidth={3} />
          {[-165, 165].map((ox, i) => (
            <g key={i}>
              <rect x={W * 0.50 + ox - 8 - camX * 0.36} y={H * 0.26} width={16} height={64} fill="#b82420" stroke="#180605" strokeWidth={2} />
              <ellipse cx={W * 0.50 + ox - camX * 0.36} cy={H * 0.24} rx={7} ry={13} fill="#ffdf7a" />
              <circle cx={W * 0.50 + ox - camX * 0.36} cy={H * 0.24} r={54} fill="rgba(255, 185, 76, 0.20)" />
            </g>
          ))}
          {clue && <ClueCard cx={W * 0.50 - camX * 0.36} cy={H * 0.52} l1="GIA PHẢ GHI CHÉP 1968" l2="CÔ DÂU KHÔNG CÓ TÊN" accent="#e0a63e" />}
        </g>
      )}

      {env === "flk_mud_kitchen" && (
        <g>
          {/* Rustic clay wood stove with glowing orange embers + ceramic water jars */}
          <rect x={W * 0.10 - camX * 0.40} y={H * 0.46} width={W * 0.28} height={H * 0.26} fill="#3c2b22" stroke="#120c08" strokeWidth={4} />
          <path d={`M ${W * 0.19 - camX * 0.40} ${H * 0.72} L ${W * 0.19 - camX * 0.40} ${H * 0.58} A 44 40 0 0 1 ${W * 0.28 - camX * 0.40} ${H * 0.58} L ${W * 0.28 - camX * 0.40} ${H * 0.72} Z`} fill="#1c0804" />
          <ellipse cx={W * 0.235 - camX * 0.40} cy={H * 0.68} rx={36} ry={14} fill="rgba(255, 118, 36, 0.65)" />
          <ellipse cx={W * 0.235 - camX * 0.40} cy={H * 0.64} rx={110} ry={66} fill="rgba(255, 112, 42, 0.18)" />
          {/* Earthenware pickle jars on right */}
          {[0.70, 0.80].map((xr, i) => (
            <ellipse key={i} cx={W * xr - camX * 0.42} cy={H * 0.64} rx={48} ry={64} fill="#523020" stroke="#140a06" strokeWidth={4} />
          ))}
          <HangingFixtureSvg x={W * 0.50 - camX * 0.32} y={H * 0.12} w={24} col="#ffb856" glowRgba="rgba(255, 162, 68, 0.16)" />
        </g>
      )}

      {env === "flk_abandoned_shrine" && (
        <g>
          {/* Overgrown decrepit roadside shrine interior with cracked stone stele & candles */}
          <rect x={W * 0.28 - camX * 0.36} y={H * 0.18} width={W * 0.44} height={H * 0.54} fill="#211815" stroke="#0c0807" strokeWidth={5} />
          <path d={`M ${W * 0.42 - camX * 0.36} ${H * 0.58} L ${W * 0.42 - camX * 0.36} ${H * 0.32} A 110 85 0 0 1 ${W * 0.58 - camX * 0.36} ${H * 0.32} L ${W * 0.58 - camX * 0.36} ${H * 0.58} Z`} fill="#3a3632" stroke="#100e0d" strokeWidth={4} />
          <text x={W * 0.50 - camX * 0.36} y={H * 0.42} textAnchor="middle" fill="#c83028" fontSize={22} fontWeight={900} fontFamily={FONT}>MIẾU CÔ ĐẦU LÀNG</text>
          {/* Red tattered bridal veil draped beside stele */}
          <polygon points={`${W * 0.58 - camX * 0.36},${H * 0.34} ${W * 0.67 - camX * 0.36},${H * 0.42} ${W * 0.64 - camX * 0.36},${H * 0.68} ${W * 0.56 - camX * 0.36},${H * 0.66}`} fill="#8c1c1a" opacity="0.82" />
          {[0.38, 0.62].map((xr, i) => (
            <circle key={i} cx={W * xr - camX * 0.36} cy={H * 0.56} r={42} fill="rgba(255, 128, 48, 0.22)" />
          ))}
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * S2-04: KẺ GIẢ DẠNG TRONG NHÀ GỖ ĐỒI MÙ SƯƠNG (mimic_cabin) — 10 Envs
 * ============================================================================ */

export const MimicCabinTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.72;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c1014" />
      {/* Tall pine forest silhouettes */}
      {[0.08, 0.18, 0.28, 0.74, 0.84, 0.92].map((xr, i) => (
        <polygon key={i} points={`${W * xr - 55},${horY} ${W * xr},${horY - 240 - (i % 2) * 55} ${W * xr + 55},${horY}`} fill="#0d1715" />
      ))}
      {/* Isolated A-frame wooden cabin with glowing amber window */}
      <polygon points={`${W * 0.32},${horY - 120} ${W * 0.50},${horY - 245} ${W * 0.68},${horY - 120}`} fill="#24160f" stroke="#0a0604" strokeWidth={4} />
      <rect x={W * 0.35} y={horY - 120} width={W * 0.30} height={120} fill="#2d1c12" stroke="#0a0604" strokeWidth={4} />
      <rect x={W * 0.40} y={horY - 88} width={64} height={54} fill="#e8ae4a" stroke="#120a06" strokeWidth={3} />
      <rect x={W * 0.54} y={horY - 88} width={64} height={54} fill="#b83428" stroke="#120a06" strokeWidth={3} />
    </g>
  );
};

export const MimicCabinBackdrop: React.FC<ThemeBackdropProps> = ({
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
  const dx = W * 0.60 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;
  const firePulse = 0.86 + 0.14 * Math.sin(t * 11.4);

  if (env === "mim_storm_trail" || env === "mim_woodshed_storm" || env === "mim_dawn_hilltop") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {Array.from({ length: 9 }).map((_, i) => (
          <polygon
            key={i}
            points={`${-40 + i * 240 - camX * 0.20},${H * 0.64} ${40 + i * 240 - camX * 0.20},${H * (0.20 + (i % 3) * 0.08)} ${120 + i * 240 - camX * 0.20},${H * 0.64}`}
            fill={isDawn ? "#243634" : "#0c1415"}
          />
        ))}
        <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.44} fill={isDawn ? "#2b362f" : "#151a18"} />

        {env === "mim_storm_trail" && (
          <g>
            <polygon points={`${W * 0.42 - camX * 0.34},${H * 0.62} ${W * 0.58 - camX * 0.34},${H * 0.62} ${W * 0.84 - camX * 0.66},${H} ${W * 0.16 - camX * 0.66},${H}`} fill="#241f19" />
            <rect x={W * 0.72 - camX * 0.44} y={H * 0.44} width={14} height={H * 0.26} fill="#3d281a" />
            <SignBox x={W * 0.64 - camX * 0.44} y={H * 0.40} w={250} h={42} text="ĐỒI MÙ SƯƠNG · NHÀ GỖ 04" bg="#422a1b" fg="#f0dab2" fs={15} />
            <RainPuddleSvg cx={W * 0.46 - camX * 0.52} cy={H * 0.88} rx={155} ry={20} t={t} />
          </g>
        )}

        {env === "mim_woodshed_storm" && (
          <g>
            <rect x={W * 0.56 - camX * 0.40} y={H * 0.28} width={W * 0.34} height={H * 0.40} fill="#261810" stroke="#0c0705" strokeWidth={4} />
            <polygon points={`${W * 0.52 - camX * 0.40},${H * 0.28} ${W * 0.73 - camX * 0.40},${H * 0.16} ${W * 0.94 - camX * 0.40},${H * 0.28}`} fill="#1c120b" stroke="#0c0705" strokeWidth={4} />
            {/* Stacked chopped firewood logs */}
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <circle key={`${r}-${c}`} cx={W * 0.62 + c * 52 - camX * 0.40} cy={H * 0.62 - r * 42} r={20} fill="#5e3e26" stroke="#180e08" strokeWidth={3} />
              )),
            )}
            <circle cx={W * 0.58 - camX * 0.40} cy={H * 0.30} r={12} fill="#ffe08e" />
            <polygon points={`${W * 0.58 - camX * 0.40},${H * 0.30} ${W * 0.36 - camX * 0.40},${H * 0.78} ${W * 0.74 - camX * 0.40},${H * 0.78}`} fill="rgba(255, 214, 128, 0.14)" />
          </g>
        )}

        {env === "mim_dawn_hilltop" && (
          <g>
            <circle cx={W * 0.76 - camX * 0.12} cy={H * 0.20} r={56} fill="rgba(255, 224, 168, 0.42)" />
            <ellipse cx={W * 0.42 - camX * 0.22} cy={H * 0.62} rx={420} ry={46} fill="rgba(218, 232, 240, 0.22)" />
          </g>
        )}
      </g>
    );
  }

  // 7 Cabin Interior Rooms
  return (
    <g>
      <TexturedInteriorShell material="log_cabin_timber" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "mim_living_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="factory_grid"
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#0c1518" />
                <polygon points={`${windowRect.x + 20},${windowRect.y + windowRect.h} ${windowRect.x + 95},${windowRect.y + 42} ${windowRect.x + 170},${windowRect.y + windowRect.h}`} fill="#081012" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
            renderWindowActors={renderWindowActors}
          />
          <HangingFixtureSvg x={W * 0.70 - camX * 0.34} y={H * 0.11} w={24} col="#ffd07c" glowRgba="rgba(255, 185, 92, 0.18)" />
        </g>
      )}

      {env === "mim_cabin_door" && (
        <g>
          <SignBox x={dx + 34} y={dy - 58} w={250} h={40} text="CỬA CHÍNH NHÀ GỖ · CHỐT SẮT" bg="#3b2314" fg="#f4daa4" fs={15} />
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
            innerBg="#0a1014"
            spill={crimson ? "rgba(225, 42, 42, 0.26)" : "rgba(162, 206, 232, 0.18)"}
            doorStyle="vintage_wood"
            renderDoorActors={renderDoorActors}
          />
          <HangingFixtureSvg x={W * 0.26 - camX * 0.34} y={H * 0.12} w={24} col="#ffd07c" glowRgba="rgba(255, 182, 88, 0.16)" />
        </g>
      )}

      {env === "mim_fireplace_hall" && (
        <g>
          {/* Stone hearth fireplace with flickering fire + mantlepiece clock & family photo */}
          <rect x={W * 0.34 - camX * 0.38} y={H * 0.18} width={W * 0.32} height={H * 0.54} fill="#363230" stroke="#141110" strokeWidth={5} />
          <rect x={W * 0.32 - camX * 0.38} y={H * 0.36} width={W * 0.36} height={24} fill="#4a2e1a" stroke="#140c06" strokeWidth={4} />
          <path d={`M ${W * 0.42 - camX * 0.38} ${H * 0.72} L ${W * 0.42 - camX * 0.38} ${H * 0.52} A 140 84 0 0 1 ${W * 0.58 - camX * 0.38} ${H * 0.52} L ${W * 0.58 - camX * 0.38} ${H * 0.72} Z`} fill="#140906" />
          <ellipse cx={W * 0.50 - camX * 0.38} cy={H * 0.65} rx={68 * firePulse} ry={42 * firePulse} fill="#ff7c24" opacity="0.82" />
          <ellipse cx={W * 0.50 - camX * 0.38} cy={H * 0.67} rx={36 * firePulse} ry={24 * firePulse} fill="#ffe47a" />
          <ellipse cx={W * 0.50 - camX * 0.38} cy={H * 0.60} rx={240 * firePulse} ry={145 * firePulse} fill="rgba(255, 140, 48, 0.20)" />
          {clue && <ClueCard cx={W * 0.50 - camX * 0.38} cy={H * 0.26} l1="ẢNH GIA ĐÌNH 4 NGƯỜI" l2="NHƯNG CÓ 5 BÓNG NGƯỜI" accent="#e88c42" />}
        </g>
      )}

      {env === "mim_dark_kitchen" && (
        <g>
          {/* Wooden cabin counter, hanging cast-iron pans & fogged kitchen window */}
          <rect x={W * 0.08 - camX * 0.40} y={H * 0.48} width={W * 0.46} height={H * 0.24} fill="#362216" stroke="#120a06" strokeWidth={4} />
          <rect x={W * 0.62 - camX * 0.38} y={H * 0.16} width={W * 0.24} height={H * 0.30} fill="#101a20" stroke="#3c2618" strokeWidth={8} />
          {[0.18, 0.28, 0.38].map((xr, i) => (
            <g key={i}>
              <line x1={W * xr - camX * 0.38} y1={H * 0.16} x2={W * xr - camX * 0.38} y2={H * 0.28} stroke="#1a1c20" strokeWidth={4} />
              <circle cx={W * xr - camX * 0.38} cy={H * 0.32} r={26} fill="#1f2428" stroke="#0a0c0e" strokeWidth={3} />
            </g>
          ))}
          <HangingFixtureSvg x={W * 0.44 - camX * 0.32} y={H * 0.10} w={24} col="#ffd688" glowRgba="rgba(255, 188, 96, 0.16)" />
        </g>
      )}

      {env === "mim_upper_hallway" && (
        <g>
          {/* Three shadowy bedroom doors along narrow timber corridor */}
          {[0.12, 0.42, 0.72].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.20} width={W * 0.16} height={H * 0.52} fill="#2a1a11" stroke="#100906" strokeWidth={5} />
              <circle cx={W * (xr + 0.13) - camX * 0.38} cy={H * 0.48} r={7} fill="#d4a64c" />
              <SignBox x={W * (xr + 0.03) - camX * 0.38} y={H * 0.25} w={110} h={32} text={idx === 0 ? "PHÒNG BỐ" : idx === 1 ? "PHÒNG MẸ" : "PHÒNG EM"} bg="#1d140e" fg="#e6cea2" fs={14} />
            </g>
          ))}
          <HangingFixtureSvg x={W * 0.50 - camX * 0.32} y={H * 0.09} w={24} col={crimson ? "#ff5248" : "#ffcf76"} glowRgba="rgba(255, 178, 86, 0.15)" />
        </g>
      )}

      {env === "mim_bedroom_mirror" && (
        <g>
          {/* Tall oval antique dressing mirror + wooden guest bed */}
          <rect x={W * 0.08 - camX * 0.40} y={H * 0.52} width={W * 0.34} height={H * 0.20} fill="#3b261a" stroke="#120b07" strokeWidth={4} />
          <rect x={W * 0.10 - camX * 0.40} y={H * 0.48} width={W * 0.30} height={H * 0.10} rx={10} fill="#5c2828" stroke="#1c0c0c" strokeWidth={3} />
          <ellipse cx={W * 0.72 - camX * 0.36} cy={H * 0.42} rx={94} ry={178} fill="#18262e" stroke="#5a3b20" strokeWidth={12} />
          {clue && (
            <g opacity="0.82">
              <circle cx={W * 0.72 - camX * 0.36} cy={H * 0.36} r={34} fill="#0c1016" />
              <circle cx={W * 0.72 - 12 - camX * 0.36} cy={H * 0.35} r={5} fill="#ff4842" />
              <circle cx={W * 0.72 + 12 - camX * 0.36} cy={H * 0.35} r={5} fill="#ff4842" />
            </g>
          )}
          <HangingFixtureSvg x={W * 0.48 - camX * 0.32} y={H * 0.10} w={24} col="#ffd482" glowRgba="rgba(255, 190, 102, 0.14)" />
        </g>
      )}

      {env === "mim_cellar_trap" && (
        <g>
          {/* Dim stone-and-timber cellar with wooden ladder ascending to trapdoor */}
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill="#161414" opacity="0.65" />
          {/* Wooden hatch ladder on right */}
          <line x1={W * 0.72 - camX * 0.38} y1={H * 0.04} x2={W * 0.64 - camX * 0.38} y2={H * 0.74} stroke="#5a3b22" strokeWidth={10} />
          <line x1={W * 0.80 - camX * 0.38} y1={H * 0.04} x2={W * 0.72 - camX * 0.38} y2={H * 0.74} stroke="#5a3b22" strokeWidth={10} />
          {[0.14, 0.24, 0.34, 0.44, 0.54, 0.64].map((yr, i) => (
            <line key={i} x1={W * (0.71 - i * 0.013) - camX * 0.38} y1={H * yr} x2={W * (0.79 - i * 0.013) - camX * 0.38} y2={H * yr} stroke="#482e1a" strokeWidth={8} />
          ))}
          {clue && <ClueCard cx={W * 0.34 - camX * 0.36} cy={H * 0.38} l1="NGƯỜI THẬT ĐANG BỊ NHỐT" l2="Ở DƯỚI HẦM TỪ 19 GIỜ" accent="#e05648" />}
          <HangingFixtureSvg x={W * 0.36 - camX * 0.32} y={H * 0.12} w={24} col="#ffbe62" glowRgba="rgba(255, 165, 76, 0.16)" caged />
        </g>
      )}
    </g>
  );
};
