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
 * S2-05: LIVESTREAM 0 GIỜ TẠI BIỆT THỰ SỐ 19 (analog_livestream) — 10 Envs
 * ============================================================================ */

export const AnalogLivestreamTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.72;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0a0a12" />
      {/* Decaying French Colonial Haunted Mansion #19 with arched spire */}
      <rect x={W * 0.22} y={horY - 210} width={W * 0.56} height={210} fill="#181624" stroke="#090810" strokeWidth={4} />
      <polygon points={`${W * 0.20},${horY - 210} ${W * 0.50},${horY - 305} ${W * 0.80},${horY - 210}`} fill="#12101c" stroke="#08070e" strokeWidth={4} />
      {[0.28, 0.40, 0.56, 0.68].map((xr, i) => (
        <path
          key={i}
          d={`M ${W * xr} ${horY - 90} L ${W * xr} ${horY - 148} A 26 24 0 0 1 ${W * xr + 52} ${horY - 148} L ${W * xr + 52} ${horY - 90} Z`}
          fill={i === 2 ? "#c42a3c" : "#100e18"}
          stroke="#2c283e"
          strokeWidth={3}
        />
      ))}
      <circle cx={W * 0.50} cy={horY - 248} r={22} fill="#e8c87a" opacity="0.72" />
    </g>
  );
};

export const AnalogLivestreamBackdrop: React.FC<ThemeBackdropProps> = ({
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

  if (env === "anl_mansion_gate" || env === "anl_dawn_garden") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.44} fill={isDawn ? "#2c342e" : "#14131c"} />
        {env === "anl_mansion_gate" ? (
          <g>
            {/* Wrought-iron Gothic mansion gate & stone gateposts */}
            <rect x={W * 0.14 - camX * 0.40} y={H * 0.18} width={82} height={H * 0.50} fill="#262432" stroke="#0c0b12" strokeWidth={4} />
            <rect x={W * 0.78 - camX * 0.40} y={H * 0.18} width={82} height={H * 0.50} fill="#262432" stroke="#0c0b12" strokeWidth={4} />
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={i} x1={W * 0.20 + i * 80 - camX * 0.40} y1={H * 0.22} x2={W * 0.20 + i * 80 - camX * 0.40} y2={H * 0.68} stroke="#14131c" strokeWidth={6} />
            ))}
            <SignBox x={W * 0.36 - camX * 0.40} y={H * 0.14} w={W * 0.28} h={46} text="BIỆT THỰ SỐ 19 · BỎ HOANG" bg="#2a1626" fg="#f0c8d8" fs={18} />
            <RainPuddleSvg cx={W * 0.50 - camX * 0.52} cy={H * 0.89} rx={165} ry={22} t={t} tint="rgba(128, 96, 152, 0.32)" />
          </g>
        ) : (
          <g>
            <circle cx={W * 0.76 - camX * 0.12} cy={H * 0.20} r={54} fill="rgba(255, 214, 156, 0.38)" />
            {/* Broken colonial stone fountain in morning garden */}
            <ellipse cx={W * 0.64 - camX * 0.40} cy={H * 0.66} rx={140} ry={34} fill="#3d4240" stroke="#181c1a" strokeWidth={4} />
            <rect x={W * 0.64 - 22 - camX * 0.40} y={H * 0.48} width={44} height={H * 0.18} fill="#4a504e" stroke="#181c1a" strokeWidth={3} />
            <ellipse cx={W * 0.64 - camX * 0.40} cy={H * 0.48} rx={72} ry={18} fill="#525a58" stroke="#181c1a" strokeWidth={3} />
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="decayed_mansion_damask" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "anl_parlor_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="arched_vintage"
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#0e0d1a" />
                <circle cx={windowRect.x + windowRect.w * 0.65} cy={windowRect.y + 80} r={34} fill="rgba(218, 224, 248, 0.45)" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
            renderWindowActors={renderWindowActors}
          />
          <HangingFixtureSvg x={W * 0.72 - camX * 0.34} y={H * 0.11} w={24} col="#c8b8f4" glowRgba="rgba(168, 148, 232, 0.16)" />
        </g>
      )}

      {env === "anl_foyer_door" && (
        <g>
          <SignBox x={dx + 32} y={dy - 58} w={260} h={42} text="ĐẠI SẢNH BIỆT THỰ 19" bg="#34182a" fg="#f0d4e2" fs={16} />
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
            innerBg="#0a0812"
            spill={crimson ? "rgba(225, 42, 62, 0.26)" : "rgba(170, 152, 224, 0.18)"}
            doorStyle="vintage_wood"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}

      {env === "anl_grand_staircase" && (
        <g>
          {/* Sweeping tattered red-carpet grand mansion staircase + swaying chandelier */}
          <polygon points={`${W * 0.34 - camX * 0.36},${H * 0.24} ${W * 0.66 - camX * 0.36},${H * 0.24} ${W * 0.76 - camX * 0.44},${H * 0.72} ${W * 0.24 - camX * 0.44},${H * 0.72}`} fill="#3a1622" stroke="#14080d" strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5, 6].map((s) => (
            <line key={s} x1={W * (0.34 - s * 0.014) - camX * 0.38} y1={H * (0.30 + s * 0.064)} x2={W * (0.66 + s * 0.014) - camX * 0.38} y2={H * (0.30 + s * 0.064)} stroke="#18080e" strokeWidth={4} />
          ))}
          {/* Dusty chandelier swaying */}
          <g transform={`translate(${W * 0.50 - camX * 0.30}, ${H * 0.12}) rotate(${Math.sin(t * 1.6) * 3.5})`}>
            <line x1={0} y1={-120} x2={0} y2={16} stroke="#362c22" strokeWidth={5} />
            <ellipse cx={0} cy={22} rx={96} ry={18} fill="none" stroke="#8a7242" strokeWidth={5} />
            {[-72, -32, 0, 32, 72].map((cx) => (
              <circle key={cx} cx={cx} cy={14} r={6} fill="#ffe496" />
            ))}
            <ellipse cx={0} cy={38} rx={190} ry={105} fill="rgba(255, 214, 132, 0.14)" />
          </g>
        </g>
      )}

      {env === "anl_draped_salon" && (
        <g>
          {/* Eerie white-sheeted furniture shapes + tall stopped grandfather clock */}
          <path d={`M ${W * 0.10 - camX * 0.40} ${H * 0.72} Q ${W * 0.20 - camX * 0.40} ${H * 0.42} ${W * 0.34 - camX * 0.40} ${H * 0.46} Q ${W * 0.42 - camX * 0.40} ${H * 0.56} ${W * 0.44 - camX * 0.40} ${H * 0.72} Z`} fill="#8b8a9c" stroke="#181622" strokeWidth={4} opacity="0.72" />
          <rect x={W * 0.70 - camX * 0.38} y={H * 0.18} width={118} height={H * 0.54} fill="#2b1b14" stroke="#0d0806" strokeWidth={4} />
          <circle cx={W * 0.70 + 59 - camX * 0.38} cy={H * 0.28} r={38} fill="#d8cfb8" stroke="#18120c" strokeWidth={4} />
          <line x1={W * 0.70 + 59 - camX * 0.38} y1={H * 0.28} x2={W * 0.70 + 59 - camX * 0.38} y2={H * 0.25} stroke="#141010" strokeWidth={4} />
          <line x1={W * 0.70 + 59 - camX * 0.38} y1={H * 0.28} x2={W * 0.70 + 59 - camX * 0.38} y2={H * 0.24} stroke="#9c1e1e" strokeWidth={3} />
          <HangingFixtureSvg x={W * 0.48 - camX * 0.32} y={H * 0.10} w={24} col="#e8d6a8" glowRgba="rgba(225, 204, 152, 0.13)" />
        </g>
      )}

      {env === "anl_portrait_hall" && (
        <g>
          {/* Row of eerie Victorian oil portraits whose eyes glow when clue/crimson */}
          {[0.12, 0.40, 0.68].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.18} width={W * 0.18} height={H * 0.34} fill="#18141e" stroke="#8a6c34" strokeWidth={9} />
              <ellipse cx={W * (xr + 0.09) - camX * 0.38} cy={H * 0.31} rx={36} ry={46} fill="#38303e" />
              <path d={`M ${W * (xr + 0.03) - camX * 0.38} ${H * 0.50} Q ${W * (xr + 0.09) - camX * 0.38} ${H * 0.37} ${W * (xr + 0.15) - camX * 0.38} ${H * 0.50} Z`} fill="#241e2c" />
              {(clue || crimson) && (
                <>
                  <circle cx={W * (xr + 0.09) - 12 - camX * 0.38} cy={H * 0.30} r={4.5} fill="#ff3e48" />
                  <circle cx={W * (xr + 0.09) + 12 - camX * 0.38} cy={H * 0.30} r={4.5} fill="#ff3e48" />
                </>
              )}
            </g>
          ))}
        </g>
      )}

      {env === "anl_vhs_archive" && (
        <g>
          {/* Analog horror wall of glowing CRT TVs & VHS tape shelves */}
          <rect x={W * 0.14 - camX * 0.38} y={H * 0.16} width={W * 0.72} height={H * 0.54} fill="#12111a" stroke="#08070d" strokeWidth={5} />
          {[0, 1, 2].map((c) =>
            [0, 1].map((r) => {
              const bx = W * 0.18 + c * 425 - camX * 0.38;
              const by = H * 0.20 + r * 225;
              const isAlert = c === 1 && r === 0;
              return (
                <g key={`${c}-${r}`}>
                  <rect x={bx} y={by} width={360} height={195} rx={12} fill="#1c1d28" stroke="#0b0b12" strokeWidth={4} />
                  <rect x={bx + 18} y={by + 16} width={324} height={162} rx={8} fill={isAlert && (clue || crimson) ? "#4a121c" : "#1c2c38"} />
                  <text x={bx + 180} y={by + 106} textAnchor="middle" fill={isAlert ? "#ff5258" : "#9ed2f0"} fontSize={20} fontWeight={900} fontFamily={FONT}>
                    {isAlert ? "BĂNG #19 · 00:00:00" : `CH-0${c * 2 + r + 1} · NO SIGNAL`}
                  </text>
                </g>
              );
            }),
          )}
        </g>
      )}

      {env === "anl_doll_attic" && (
        <g>
          {/* Sloped dusty wooden attic beams & eerie shelf of porcelain dolls */}
          <polygon points={`-160,${H * 0.30} ${W * 0.50 - camX * 0.32},${-20} ${W + 160},${H * 0.30}`} fill="none" stroke="#241c24" strokeWidth={28} />
          <circle cx={W * 0.50 - camX * 0.30} cy={H * 0.24} r={62} fill="#161b2c" stroke="#3c3448" strokeWidth={8} />
          <polygon points={`${W * 0.50 - 44 - camX * 0.30},${H * 0.28} ${W * 0.50 + 44 - camX * 0.30},${H * 0.28} ${W * 0.64 - camX * 0.36},${H * 0.78} ${W * 0.36 - camX * 0.36},${H * 0.78}`} fill="rgba(182, 204, 248, 0.11)" />
          {/* Shelf of silhouette dolls on left */}
          <rect x={W * 0.08 - camX * 0.40} y={H * 0.46} width={W * 0.28} height={14} fill="#3c2824" />
          {[0, 1, 2, 3].map((d) => (
            <g key={d} transform={`translate(${W * 0.12 + d * 110 - camX * 0.40}, ${H * 0.40})`}>
              <circle cx={0} cy={-16} r={18} fill="#d2c6be" stroke="#181216" strokeWidth={2.5} />
              <circle cx={-6} cy={-18} r={3} fill="#121016" />
              <circle cx={6} cy={-18} r={3} fill="#121016" />
              <polygon points="-18,32 0,0 18,32" fill={d % 2 === 0 ? "#682636" : "#2c3452"} stroke="#120e14" strokeWidth={2.5} />
            </g>
          ))}
        </g>
      )}

      {env === "anl_wine_cellar" && (
        <g>
          {/* Arched masonry wine cellar + wooden casks + cracked sealed wall */}
          {[0.12, 0.44, 0.76].map((xr, i) => (
            <path key={i} d={`M ${W * xr - camX * 0.38} ${H * 0.72} L ${W * xr - camX * 0.38} ${H * 0.32} A 145 120 0 0 1 ${W * (xr + 0.18) - camX * 0.38} ${H * 0.32} L ${W * (xr + 0.18) - camX * 0.38} ${H * 0.72} Z`} fill="#120e16" stroke="#2e2434" strokeWidth={6} />
          ))}
          {[0.16, 0.78].map((xr, i) => (
            <ellipse key={i} cx={W * xr + 86 - camX * 0.40} cy={H * 0.62} rx={68} ry={58} fill="#3c2418" stroke="#140a06" strokeWidth={4} />
          ))}
          {clue && <ClueCard cx={W * 0.53 - camX * 0.38} cy={H * 0.42} l1="BỨC TƯỜNG BỊ TRÁM XI MĂNG" l2="PHÍA SAU CÓ MÁY QUAY 1998" accent="#d84256" />}
          <HangingFixtureSvg x={W * 0.50 - camX * 0.32} y={H * 0.12} w={24} col={crimson ? "#ff4654" : "#f0c88a"} glowRgba="rgba(225, 162, 112, 0.16)" caged />
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * S2-06: CHUYẾN ĐI HANG ĐÁ CẤM (cave_cryptid) — 10 Unique Environments
 * ============================================================================ */

export const CaveCryptidTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.72;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0a0e10" />
      {/* Towering limestone karst mountain peak with gaping dark cave maw */}
      <polygon points={`${W * 0.06},${horY} ${W * 0.36},${horY - 295} ${W * 0.64},${horY - 270} ${W * 0.94},${horY}`} fill="#161f24" stroke="#080c0f" strokeWidth={4} />
      <path d={`M ${W * 0.36} ${horY} Q ${W * 0.42} ${horY - 195} ${W * 0.50} ${horY - 185} Q ${W * 0.58} ${horY - 195} ${W * 0.64} ${horY} Z`} fill="#05080a" />
      {/* Glowing eerie bioluminescent eyes deep inside cave mouth */}
      <circle cx={W * 0.48} cy={horY - 92} r={6} fill="#62f4d8" />
      <circle cx={W * 0.52} cy={horY - 92} r={6} fill="#62f4d8" />
      <ellipse cx={W * 0.50} cy={horY - 52} rx={120} ry={48} fill="rgba(78, 224, 198, 0.14)" />
    </g>
  );
};

export const CaveCryptidBackdrop: React.FC<ThemeBackdropProps> = ({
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
  const bioGlow = 0.78 + 0.22 * Math.sin(t * 2.6);

  // 4 Exterior Jungle / Camp / Cliff / Dawn Exit Environments
  if (env === "cav_misty_jungle" || env === "cav_camp_tent" || env === "cav_cliff_slide" || env === "cav_dawn_exit") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Limestone karst mountain ridge silhouettes */}
        <polygon points={`-160,${H * 0.64} ${W * 0.16 - camX * 0.16},${H * 0.26} ${W * 0.46 - camX * 0.16},${H * 0.36} ${W * 0.78 - camX * 0.16},${H * 0.20} ${W + 160},${H * 0.50} ${W + 160},${H * 0.64}`} fill={isDawn ? "#2a3e38" : "#0e1718"} />
        <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.44} fill={isDawn ? "#223426" : "#111a16"} />

        {env === "cav_misty_jungle" && (
          <g>
            {[0.08, 0.22, 0.80, 0.92].map((xr, i) => (
              <path key={i} d={`M ${W * xr - camX * 0.36} ${H * 0.72} Q ${W * xr - 40 - camX * 0.36} ${H * 0.42} ${W * xr + 30 - camX * 0.36} ${H * 0.10}`} fill="none" stroke="#16281c" strokeWidth={18} />
            ))}
            <rect x={W * 0.68 - camX * 0.44} y={H * 0.44} width={14} height={H * 0.26} fill="#3d281a" />
            <SignBox x={W * 0.58 - camX * 0.44} y={H * 0.38} w={280} h={46} text="HANG ĐÁ CẤM · KHÔNG VÀO" bg="#94241e" fg="#ffe68a" fs={16} />
          </g>
        )}

        {env === "cav_camp_tent" && (
          <g>
            {/* Glowing orange dome expedition tent + dying campfire */}
            <path d={`M ${W * 0.10 - camX * 0.40} ${H * 0.70} Q ${W * 0.24 - camX * 0.40} ${H * 0.36} ${W * 0.38 - camX * 0.40} ${H * 0.70} Z`} fill="#c86826" stroke="#180e08" strokeWidth={4} />
            <polygon points={`${W * 0.20 - camX * 0.40},${H * 0.70} ${W * 0.24 - camX * 0.40},${H * 0.50} ${W * 0.28 - camX * 0.40},${H * 0.70}`} fill="#1a120e" />
            <ellipse cx={W * 0.64 - camX * 0.44} cy={H * 0.68} rx={44} ry={18} fill="#ff7c24" opacity={bioGlow} />
            <ellipse cx={W * 0.64 - camX * 0.44} cy={H * 0.64} rx={155} ry={84} fill="rgba(255, 134, 48, 0.20)" />
          </g>
        )}

        {env === "cav_cliff_slide" && (
          <g>
            {/* Steep wet rain-lashed cliff ledge over dark misty abyss */}
            <polygon points={`-160,${H * 0.66} ${W * 0.68 - camX * 0.42},${H * 0.66} ${W * 0.88 - camX * 0.42},${H} -160,${H}`} fill="#222a2e" stroke="#0c1012" strokeWidth={5} />
            <ellipse cx={W * 0.82 - camX * 0.28} cy={H * 0.82} rx={260} ry={75} fill="rgba(128, 165, 186, 0.20)" />
            <RainPuddleSvg cx={W * 0.36 - camX * 0.50} cy={H * 0.87} rx={150} ry={20} t={t} />
          </g>
        )}

        {env === "cav_dawn_exit" && (
          <g>
            {/* Dramatic golden sunlight beams pouring into mossy jungle sinkhole exit */}
            <polygon points={`${W * 0.36 - camX * 0.22},-20 ${W * 0.64 - camX * 0.22},-20 ${W * 0.82 - camX * 0.32},${H} ${W * 0.18 - camX * 0.32},${H}`} fill="rgba(255, 224, 156, 0.22)" />
            <circle cx={W * 0.50 - camX * 0.16} cy={H * 0.16} r={62} fill="rgba(255, 232, 174, 0.46)" />
          </g>
        )}
      </g>
    );
  }

  // 6 Underground Cave Interior Environments
  return (
    <g>
      <TexturedInteriorShell material="cavern_limestone" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "cav_crystal_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="factory_grid"
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#071014" />
                <ellipse cx={windowRect.x + windowRect.w * 0.5} cy={windowRect.y + windowRect.h * 0.6} rx={155} ry={90} fill={`rgba(72, 226, 206, ${(0.22 * bioGlow).toFixed(2)})`} />
              </g>
            }
            renderWindowActors={renderWindowActors}
          />
          <SignBox x={W * 0.58 - camX * 0.36} y={H * 0.16} w={260} h={42} text="KHE ĐÁ THẠCH NHŨ · 120M" bg="#143238" fg="#9ef8ec" fs={16} />
        </g>
      )}

      {env === "cav_mouth_arch" && (
        <g>
          <SignBox x={dx + 32} y={dy - 58} w={250} h={40} text="CỬA HANG ĐÁ CẤM" bg="#6e221a" fg="#ffe08c" fs={17} />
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
            innerBg="#050a0d"
            spill={crimson ? "rgba(220, 42, 42, 0.25)" : "rgba(82, 224, 208, 0.20)"}
            doorStyle="watertight_hatch"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}

      {env === "cav_narrow_tunnel" && (
        <g>
          {/* Claustrophobic receding rock tunnel + neon orange explorer tape markers */}
          <ellipse cx={W * 0.50 - camX * 0.32} cy={H * 0.46} rx={W * 0.22} ry={H * 0.26} fill="#080c0f" stroke="#222d34" strokeWidth={12} />
          {[0.20, 0.78].map((xr, i) => (
            <rect key={i} x={W * xr - camX * 0.40} y={H * 0.44} width={28} height={64} rx={4} fill="#ff7a28" stroke="#180d06" strokeWidth={2.5} />
          ))}
          {clue && <ClueCard cx={W * 0.50 - camX * 0.34} cy={H * 0.32} l1="DÂY ĐÁNH DẤU ĐÃ BỊ CẮT" l2="KHÔNG PHẢI DO ĐÁ RƠI" accent="#ff7a28" />}
        </g>
      )}

      {env === "cav_glowing_lake" && (
        <g>
          {/* Bioluminescent subterranean turquoise lake + glowing crystal formations */}
          <ellipse cx={W * 0.52 - camX * 0.38} cy={H * 0.78} rx={W * 0.44} ry={H * 0.14} fill={`rgba(42, 186, 178, ${(0.44 * bioGlow).toFixed(2)})`} stroke="#7ef6e8" strokeWidth={3} />
          {[0.14, 0.32, 0.74, 0.88].map((xr, i) => (
            <polygon
              key={i}
              points={`${W * xr - 18 - camX * 0.36},${H * 0.68} ${W * xr - camX * 0.36},${H * (0.44 + (i % 2) * 0.08)} ${W * xr + 22 - camX * 0.36},${H * 0.68}`}
              fill="#56d8d0"
              opacity={(0.65 * bioGlow).toFixed(2)}
              stroke="#123034"
              strokeWidth={3}
            />
          ))}
        </g>
      )}

      {env === "cav_ancient_tombs" && (
        <g>
          {/* Ancient Vietnamese cliff coffins (quan tài gỗ cổ) + carved stone warning stele */}
          {[0.12, 0.68].map((xr, i) => (
            <g key={i}>
              <polygon points={`${W * xr - camX * 0.38},${H * 0.42} ${W * (xr + 0.22) - camX * 0.38},${H * 0.42} ${W * (xr + 0.20) - camX * 0.38},${H * 0.56} ${W * (xr + 0.02) - camX * 0.38},${H * 0.56}`} fill="#3b2618" stroke="#100a06" strokeWidth={4} />
              <line x1={W * (xr + 0.04) - camX * 0.38} y1={H * 0.56} x2={W * (xr + 0.04) - camX * 0.38} y2={H * 0.72} stroke="#281a10" strokeWidth={10} />
              <line x1={W * (xr + 0.18) - camX * 0.38} y1={H * 0.56} x2={W * (xr + 0.18) - camX * 0.38} y2={H * 0.72} stroke="#281a10" strokeWidth={10} />
            </g>
          ))}
          <rect x={W * 0.43 - camX * 0.36} y={H * 0.26} width={W * 0.14} height={H * 0.42} rx={16} fill="#2e363a" stroke="#0d1214" strokeWidth={4} />
          {clue && <ClueCard cx={W * 0.50 - camX * 0.36} cy={H * 0.42} l1="VẾT MÓNG VUỐT TRÊN ĐÁ" l2="NÓ BẮT CHƯỚC TIẾNG NGƯỜI" accent="#5ef0dc" />}
        </g>
      )}

      {env === "cav_collapsed_shaft" && (
        <g>
          {/* Fallen boulders blocking exit + dangling frayed rescue rope from ceiling shaft */}
          <line x1={W * 0.52 - camX * 0.36} y1={-20} x2={W * 0.52 + Math.sin(t * 2.2) * 14 - camX * 0.36} y2={H * 0.56} stroke="#c89e52" strokeWidth={7} strokeDasharray="10 4" />
          {[0.14, 0.28, 0.66, 0.80].map((xr, i) => (
            <polygon
              key={i}
              points={`${W * xr - 70 - camX * 0.42},${H * 0.74} ${W * xr - 22 - camX * 0.42},${H * (0.52 + (i % 2) * 0.06)} ${W * xr + 54 - camX * 0.42},${H * 0.56} ${W * xr + 86 - camX * 0.42},${H * 0.74}`}
              fill="#263036"
              stroke="#0a0e10"
              strokeWidth={4}
            />
          ))}
          <ellipse cx={W * 0.52 - camX * 0.36} cy={H * 0.10} rx={120} ry={42} fill="rgba(162, 212, 232, 0.14)" />
        </g>
      )}
    </g>
  );
};
