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

export const WorkshopTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#14110f" />
      <polygon points={`${W * 0.14},${horY - 120} ${W * 0.50},${horY - 178} ${W * 0.86},${horY - 120} ${W * 0.86},${horY} ${W * 0.14},${horY}`} fill="#1d1815" stroke="#0b0908" strokeWidth={3} />
      {[0.26, 0.45, 0.64].map((xr, idx) => (
        <g key={idx}>
          <rect x={W * xr} y={horY - 96} width={104} height={64} fill="#d8a24a" stroke="#120e0c" strokeWidth={3} />
          <ellipse cx={W * xr + 52} cy={horY - 62} rx={12} ry={22} fill="#1d1612" />
        </g>
      ))}
    </g>
  );
};

export const LighthouseTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0a1620" />
      {/* Black rock cliff island */}
      <polygon points={`${W * 0.28},${horY} ${W * 0.40},${horY - 56} ${W * 0.60},${horY - 56} ${W * 0.74},${horY}`} fill="#11181f" />
      {/* Tapered lighthouse tower & sweeping golden Fresnel cone */}
      <polygon points={`${W * 0.465},${horY - 52} ${W * 0.482},${horY - 186} ${W * 0.518},${horY - 186} ${W * 0.535},${horY - 52}`} fill="#1e2a34" stroke="#090f14" strokeWidth={2.5} />
      <polygon points={`${W * 0.50},${horY - 180} ${W},${horY - 240} ${W},${horY - 110}`} fill="rgba(255, 224, 138, 0.20)" />
      <circle cx={W * 0.50} cy={horY - 180} r={11} fill="#ffe8a2" />
    </g>
  );
};

export const MannequinWorkshopBackdrop: React.FC<ThemeBackdropProps> = ({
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

  if (env === "workshop_alley_rain" || env === "workshop_dawn_yard") {
    const dawn = env === "workshop_dawn_yard" || isDawn;
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={dawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        <rect x={-160} y={H * 0.68} width={W + 320} height={H * 0.38} fill={dawn ? "#2e2824" : "#181512"} />
        {/* Weathered brick craft workshop building with pitched gable roof */}
        <polygon points={`${W * 0.08 - camX * 0.4},${H * 0.22} ${W * 0.38 - camX * 0.4},${H * 0.10} ${W * 0.68 - camX * 0.4},${H * 0.22}`} fill="#241c18" stroke="#0d0a08" strokeWidth={4} />
        <rect x={W * 0.10 - camX * 0.4} y={H * 0.22} width={W * 0.56} height={H * 0.48} fill={dawn ? "#3a2e26" : "#261e1a"} stroke="#0d0a08" strokeWidth={4} />
        {/* Corrugated workshop roll-up gate */}
        <rect x={W * 0.36 - camX * 0.4} y={H * 0.34} width={W * 0.22} height={H * 0.36} fill="#353b42" stroke="#0d1014" strokeWidth={4} />
        <SignBox x={W * 0.14 - camX * 0.4} y={H * 0.24} w={270} h={42} text="XƯỞNG MA-NƠ-CANH" bg="#2e2520" fg="#f2dfc0" />
        {/* Wooden shipping crates + eerie white mannequin torso leaning outside */}
        <rect x={W * 0.72 - camX * 0.46} y={H * 0.54} width={110} height={96} fill="#463524" stroke="#140e09" strokeWidth={3.5} />
        <ellipse cx={W * 0.85 - camX * 0.46} cy={H * 0.52} rx={18} ry={22} fill="#dcd6c8" stroke="#221e1a" strokeWidth={2.5} />
        <rect x={W * 0.835 - camX * 0.46} y={H * 0.545} width={34} height={68} rx={10} fill="#d6d0c2" stroke="#221e1a" strokeWidth={2.5} />
        {!dawn && <RainPuddleSvg cx={W * 0.46 - camX * 0.55} cy={H * 0.88} rx={138} ry={20} t={t} tint="rgba(162, 134, 96, 0.32)" />}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="raw_brick" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.08} w={22} col={crimson ? "#ff7272" : "#ffdc94"} glowRgba="rgba(255, 206, 122, 0.18)" caged />

      {env === "workshop_glass_partition" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="factory_grid"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#2f0b10" : "#161311"} />
                {/* Rows of hanging pale mannequin silhouettes inside casting bay */}
                {[0.18, 0.48, 0.78].map((xr, idx) => (
                  <g key={idx}>
                    <line x1={windowRect.x + windowRect.w * xr} y1={windowRect.y} x2={windowRect.x + windowRect.w * xr} y2={windowRect.y + windowRect.h * 0.36} stroke="#362e28" strokeWidth={3} />
                    <ellipse cx={windowRect.x + windowRect.w * xr} cy={windowRect.y + windowRect.h * 0.44} rx={16} ry={20} fill="#a8a296" />
                    <rect x={windowRect.x + windowRect.w * xr - 22} y={windowRect.y + windowRect.h * 0.52} width={44} height={92} rx={12} fill="#9c968a" />
                  </g>
                ))}
              </g>
            }
          />
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={235} h={42} text="KHU ĐÚC THẠCH CAO" bg="#322822" fg="#f0e0c6" />
          {/* Pegboard of sculptor tools & gypsum dust mask */}
          <rect x={W * 0.58 - camX * 0.38} y={H * 0.24} width={220} height={150} fill="#211a16" stroke="#0d0a08" strokeWidth={4} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={W * 0.60 + k * 46 - camX * 0.38} y={H * 0.28} width={10} height={82} rx={3} fill="#8a9096" />
          ))}
        </g>
      )}
      {env === "workshop_roller_door" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={225} h={44} text="CỬA CUỐN KHO 13" bg="#822422" />
          {/* Stacked sacks of white gypsum plaster on left */}
          {[0, 1].map((s) => (
            <g key={s}>
              <rect x={W * (0.12 + s * 0.09) - camX * 0.36} y={H * 0.56} width={118} height={74} rx={14} fill="#ccc5b4" stroke="#26201a" strokeWidth={3.5} />
              <text x={W * (0.12 + s * 0.09) + 59 - camX * 0.36} y={H * 0.63} textAnchor="middle" fill="#3a2f26" fontSize={12} fontWeight={800} fontFamily={FONT}>
                THẠCH CAO
              </text>
            </g>
          ))}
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
            innerBg="#0e0c0b"
            spill="rgba(235, 212, 170, 0.20)"
            doorStyle="garage_corrugated"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "workshop_mannequin_floor" && (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const mx = W * (0.15 + i * 0.22) - camX * 0.38;
            const isThirteen = i === 3;
            const tilt = isThirteen ? -6 : 0;
            return (
              <g key={i} transform={`translate(${mx}, ${H * 0.44}) rotate(${tilt})`}>
                {/* Articulated mannequin head, torso & steel pedestal */}
                <ellipse cx={0} cy={-78} rx={22} ry={28} fill={isThirteen ? "#e8e2d4" : "#cfc9bc"} stroke="#181512" strokeWidth={3} />
                <rect x={-9} y={-52} width={18} height={20} fill="#c4beb0" />
                <path d="M -32 -32 L 32 -32 L 22 62 L -22 62 Z" fill={isThirteen ? "#e6e0d2" : "#cbc5b8"} stroke="#181512" strokeWidth={3.5} />
                <rect x={-6} y={62} width={12} height={90} fill="#2c3034" />
                <ellipse cx={0} cy={154} rx={36} ry={10} fill="#1c2024" />
                {isThirteen && <SignBox x={-46} y={-146} w={92} h={28} text="SỐ 13" bg="#8a2020" fs={13} />}
              </g>
            );
          })}
        </g>
      )}
      {env === "workshop_sculpt_table" && (
        <g>
          {/* Plaster-caked wooden sculpting workbench + clay bust on turntable + hanging face molds */}
          {[0.14, 0.26, 0.38].map((xr, idx) => (
            <ellipse key={idx} cx={W * xr - camX * 0.36} cy={H * 0.24} rx={28} ry={36} fill="#cfc8b8" stroke="#1a1612" strokeWidth={3} />
          ))}
          <rect x={W * 0.16 - camX * 0.38} y={H * 0.48} width={W * 0.56} height={H * 0.24} fill="#3d2f24" stroke="#120d0a" strokeWidth={4} />
          <rect x={W * 0.15 - camX * 0.38} y={H * 0.47} width={W * 0.58} height={18} fill="#524032" stroke="#120d0a" strokeWidth={3} />
          {/* Half-carved pale mannequin bust sitting on sculpting desk */}
          <ellipse cx={W * 0.36 - camX * 0.38} cy={H * 0.37} rx={24} ry={30} fill="#dcd6c8" stroke="#181410" strokeWidth={3} />
          <path d={`M ${W * 0.33 - camX * 0.38} ${H * 0.47} L ${W * 0.34 - camX * 0.38} ${H * 0.40} L ${W * 0.38 - camX * 0.38} ${H * 0.40} L ${W * 0.39 - camX * 0.38} ${H * 0.47} Z`} fill="#d4cec0" stroke="#181410" strokeWidth={3} />
          {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.26} l1="KIỂM KHO: 12 → 13" l2="MỘT BỨC TƯỢNG ĐANG THỞ" />}
        </g>
      )}
      {env === "workshop_storage_attic" && (
        <g>
          {/* Rebuilt pitched-roof timber attic loft with rafters, sheet-draped mannequins, shelves of blank heads & trapdoor ladder */}
          <polygon points={`-160,${H * 0.26} ${W * 0.50},${-20} ${W + 160},${H * 0.26} ${W + 160},${-40} -160,${-40}`} fill="#14100d" />
          <line x1={-160} y1={H * 0.26} x2={W * 0.50} y2={-20} stroke="#36281e" strokeWidth={18} />
          <line x1={W + 160} y1={H * 0.26} x2={W * 0.50} y2={-20} stroke="#36281e" strokeWidth={18} />
          {/* Wooden shelves packed with blank white mannequin heads */}
          <rect x={W * 0.10 - camX * 0.36} y={H * 0.24} width={W * 0.26} height={H * 0.48} fill="#221a14" stroke="#0d0a08" strokeWidth={4} />
          {[0.34, 0.52].map((yr, r) => (
            <g key={r}>
              <rect x={W * 0.10 - camX * 0.36} y={H * yr} width={W * 0.26} height={10} fill="#463526" />
              {[0, 1, 2, 3].map((k) => (
                <ellipse key={k} cx={W * 0.13 + k * 78 - camX * 0.36} cy={H * yr - 26} rx={20} ry={26} fill="#cdc7b8" stroke="#181410" strokeWidth={2.5} />
              ))}
            </g>
          ))}
          {/* Sheet-draped mannequin figures (clear head + draped shoulders + cloth fold) on right */}
          {[0.67, 0.79].map((xr, idx) => {
            const sx = W * xr - camX * 0.38;
            return (
              <g key={idx}>
                <path
                  d={`M ${sx - 54} ${H * 0.72} L ${sx - 44} ${H * 0.45} Q ${sx - 42} ${H * 0.39} ${sx - 20} ${H * 0.37} Q ${sx} ${H * 0.28} ${sx + 20} ${H * 0.37} Q ${sx + 42} ${H * 0.39} ${sx + 44} ${H * 0.45} L ${sx + 54} ${H * 0.72} Z`}
                  fill="#c4bcb0"
                  stroke="#1c1814"
                  strokeWidth={3.5}
                />
                <path d={`M ${sx - 18} ${H * 0.42} Q ${sx - 24} ${H * 0.56} ${sx - 28} ${H * 0.71}`} fill="none" stroke="rgba(40,34,28,0.34)" strokeWidth={3} />
                <path d={`M ${sx + 14} ${H * 0.41} Q ${sx + 18} ${H * 0.56} ${sx + 22} ${H * 0.71}`} fill="none" stroke="rgba(40,34,28,0.30)" strokeWidth={3} />
              </g>
            );
          })}
          {/* Wooden attic trapdoor ladder on floor */}
          <rect x={W * 0.46 - camX * 0.4} y={H * 0.64} width={86} height={H * 0.14} fill="#100c09" stroke="#3d2c1e" strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

export const LighthouseBackdrop: React.FC<ThemeBackdropProps> = ({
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

  if (env === "lighthouse_cliff_sea" || env === "lighthouse_dawn_ocean") {
    const dawn = env === "lighthouse_dawn_ocean" || isDawn;
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.56} fill={dawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Ocean horizon & rolling waves */}
        <rect x={-160} y={H * 0.52} width={W + 320} height={H * 0.24} fill={dawn ? "#284c64" : "#0b1a28"} />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M -160 ${H * (0.56 + i * 0.05)} Q ${W * 0.25} ${H * (0.54 + i * 0.05) + Math.sin(t * 2 + i) * 6} ${W * 0.5} ${H * (0.56 + i * 0.05)} T ${W + 160} ${H * (0.56 + i * 0.05)}`}
            fill="none"
            stroke={dawn ? "rgba(255, 224, 178, 0.42)" : "rgba(155, 206, 238, 0.26)"}
            strokeWidth={3}
          />
        ))}
        {/* Jagged black basalt island cliff foreground */}
        <polygon
          points={`-160,${H} -160,${H * 0.72} ${W * 0.26 - camX * 0.35},${H * 0.68} ${W * 0.56 - camX * 0.35},${H * 0.74} ${W * 0.86 - camX * 0.35},${H * 0.62} ${W + 160},${H * 0.66} ${W + 160},${H}`}
          fill={dawn ? "#222a32" : "#11171d"}
          stroke="#070a0e"
          strokeWidth={4}
        />
        {/* Striped stone lighthouse tower on right headland */}
        <polygon
          points={`${W * 0.66 - camX * 0.4},${H * 0.66} ${W * 0.70 - camX * 0.4},${H * 0.14} ${W * 0.80 - camX * 0.4},${H * 0.14} ${W * 0.84 - camX * 0.4},${H * 0.66}`}
          fill="#d2d4cc"
          stroke="#0e141a"
          strokeWidth={4}
        />
        <polygon points={`${W * 0.68 - camX * 0.4},${H * 0.48} ${W * 0.69 - camX * 0.4},${H * 0.34} ${W * 0.81 - camX * 0.4},${H * 0.34} ${W * 0.82 - camX * 0.4},${H * 0.48}`} fill="#1c242c" />
        {/* Lantern room cupola & sweeping beam */}
        <rect x={W * 0.70 - camX * 0.4} y={H * 0.09} width={W * 0.10} height={H * 0.06} fill={dawn ? "#9ec4d8" : "#ffe28a"} stroke="#0e141a" strokeWidth={3.5} />
        <polygon points={`${W * 0.69 - camX * 0.4},${H * 0.09} ${W * 0.75 - camX * 0.4},${H * 0.03} ${W * 0.81 - camX * 0.4},${H * 0.09}`} fill="#7a2220" stroke="#0e141a" strokeWidth={3} />
        {!dawn && (
          <polygon points={`${W * 0.70 - camX * 0.4},${H * 0.12} ${-160},${H * 0.02} ${-160},${H * 0.36}`} fill="rgba(255, 224, 134, 0.18)" />
        )}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="granite_stone" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "lighthouse_porthole_view" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="brass_porthole"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#320b12" : "#081420"} />
                {/* Stormy midnight waves & jagged Black Rock reef */}
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.56} width={windowRect.w} height={windowRect.h * 0.44} fill="#0c2234" />
                <polygon points={`${windowRect.x + windowRect.w * 0.14},${windowRect.y + windowRect.h * 0.62} ${windowRect.x + windowRect.w * 0.30},${windowRect.y + windowRect.h * 0.42} ${windowRect.x + windowRect.w * 0.46},${windowRect.y + windowRect.h * 0.62}`} fill="#0a1016" />
                <line x1={windowRect.x} y1={windowRect.y + windowRect.h * 0.60} x2={windowRect.x + windowRect.w} y2={windowRect.y + windowRect.h * 0.60} stroke="rgba(185, 226, 250, 0.38)" strokeWidth={3} />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
          />
          {/* Right stone wall: brass ship barometer, coiled sea rope & lighthouse plaque */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={235} h={42} text="TRẠM ĐÈN ĐÁ ĐEN" bg="#1b3344" fg="#e8f4fa" />
          <circle cx={W * 0.66 - camX * 0.38} cy={H * 0.34} r={42} fill="#e6dec6" stroke="#a68036" strokeWidth={8} />
          <line x1={W * 0.66 - camX * 0.38} y1={H * 0.34} x2={W * 0.66 + 22 - camX * 0.38} y2={H * 0.34 - 16} stroke="#1a1410" strokeWidth={3.5} />
          <circle cx={W * 0.80 - camX * 0.4} cy={H * 0.38} r={44} fill="none" stroke="#967a50" strokeWidth={12} strokeDasharray="16 6" />
        </g>
      )}
      {env === "lighthouse_iron_hatch" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={235} h={44} text="CỬA SẮT RA BỜ ĐÁ" bg="#223644" />
          {/* Hanging brass maritime oil lantern & wall ladder rungs */}
          <rect x={W * 0.20 - camX * 0.36} y={H * 0.32} width={34} height={58} rx={6} fill="#e8b854" stroke="#181410" strokeWidth={3.5} />
          <circle cx={W * 0.21 - camX * 0.36} cy={H * 0.35} r={78} fill="rgba(255, 206, 118, 0.18)" />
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
            innerBg="#07121b"
            spill="rgba(165, 218, 248, 0.24)"
            doorStyle="watertight_hatch"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "lighthouse_lantern_room" && (
        <g>
          {/* Panoramic lantern gallery glass backdrop + rotating giant golden Fresnel lens drum */}
          <rect x={W * 0.04 - camX * 0.32} y={H * 0.06} width={W * 0.92} height={H * 0.48} fill="#081422" stroke="#182632" strokeWidth={6} />
          {[0.22, 0.40, 0.60, 0.78].map((xr, idx) => (
            <line key={idx} x1={W * xr - camX * 0.32} y1={H * 0.06} x2={W * xr - camX * 0.32} y2={H * 0.54} stroke="#1c2a36" strokeWidth={6} />
          ))}
          {/* Giant rotating Fresnel crystal lens & sweeping golden beam */}
          <polygon points={`${W * 0.50 - camX * 0.35},${H * 0.28} ${W + 120},${H * 0.04} ${W + 120},${H * 0.54}`} fill="rgba(255, 224, 130, 0.22)" />
          <polygon points={`${W * 0.50 - camX * 0.35},${H * 0.28} ${-120},${H * 0.10} ${-120},${H * 0.46}`} fill="rgba(255, 224, 130, 0.14)" />
          <rect x={W * 0.42 - camX * 0.35} y={H * 0.14} width={W * 0.16} height={H * 0.30} rx={12} fill="#f4cb66" stroke="#8a6828" strokeWidth={6} />
          <circle cx={W * 0.50 - camX * 0.35} cy={H * 0.29} r={54} fill="rgba(255, 248, 215, 0.65)" stroke="#a88032" strokeWidth={4} />
          {/* Cast-iron pedestal & brass gallery rail */}
          <rect x={W * 0.45 - camX * 0.35} y={H * 0.44} width={W * 0.10} height={H * 0.28} fill="#253038" stroke="#0c1216" strokeWidth={4} />
          <line x1={-160} y1={H * 0.54} x2={W + 160} y2={H * 0.54} stroke="#b89040" strokeWidth={6} />
        </g>
      )}
      {env === "lighthouse_spiral_desk" && (
        <g>
          {/* Cast-iron spiral staircase curving upward in background */}
          <rect x={W * 0.12 - camX * 0.36} y={0} width={22} height={H * 0.72} fill="#2a343d" stroke="#0b1014" strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5, 6].map((st) => (
            <rect key={st} x={W * 0.12 + (st % 2 === 0 ? 18 : -64) - camX * 0.36} y={H * (0.12 + st * 0.08)} width={94} height={14} rx={3} fill="#36424d" stroke="#0b1014" strokeWidth={2.5} />
          ))}
          {/* Heavy oak log desk with nautical sea chart & oil lamp */}
          <rect x={W * 0.28 - camX * 0.38} y={H * 0.48} width={W * 0.48} height={H * 0.24} fill="#382b20" stroke="#120c08" strokeWidth={4} />
          <rect x={W * 0.34 - camX * 0.38} y={H * 0.45} width={165} height={32} fill="#ded3b8" stroke="#241c14" strokeWidth={2.5} />
          <rect x={W * 0.58 - camX * 0.38} y={H * 0.38} width={30} height={54} rx={5} fill="#f2c45e" stroke="#18120c" strokeWidth={3} />
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.26} l1="NHẬT KÝ TÀU 1984" l2="CHÌM TẠI ĐÁ ĐEN" accent="#e0b254" />}
        </g>
      )}
      {env === "lighthouse_sea_cave" && (
        <g>
          {/* Rebuilt subterranean basalt sea cavern + glowing ocean mouth + shipwreck timber ribs & bronze ship bell */}
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill="#0c131a" />
          <path d={`M ${W * 0.18 - camX * 0.35} ${H * 0.72} Q ${W * 0.50 - camX * 0.35} ${H * 0.04} ${W * 0.82 - camX * 0.35} ${H * 0.72} Z`} fill="#122638" stroke="#1c2a34" strokeWidth={14} />
          {/* Hanging basalt stalactites */}
          {[0.14, 0.28, 0.44, 0.62, 0.78].map((xr, i) => (
            <polygon key={i} points={`${W * xr - 22 - camX * 0.35},0 ${W * xr - camX * 0.35},${H * (0.16 + (i % 3) * 0.05)} ${W * xr + 22 - camX * 0.35},0`} fill="#18222a" />
          ))}
          {/* Sunken shipwreck wooden hull ribs protruding from cave pool */}
          {[0.26, 0.34, 0.42].map((xr, idx) => (
            <path key={idx} d={`M ${W * xr - camX * 0.4} ${H * 0.72} Q ${W * xr - 24 - camX * 0.4} ${H * 0.52} ${W * xr + 18 - camX * 0.4} ${H * 0.42}`} fill="none" stroke="#423022" strokeWidth={14} />
          ))}
          {/* Flooded cavern tidewater floor with moonlight shimmer ripples & jagged side boulders */}
          <polygon points={`-160,${H * 0.74} -160,${H * 0.22} ${W * 0.14 - camX * 0.35},${H * 0.38} ${W * 0.20 - camX * 0.35},${H * 0.74}`} fill="#141e26" stroke="#080d12" strokeWidth={4} />
          <polygon points={`${W + 160},${H * 0.74} ${W + 160},${H * 0.20} ${W * 0.86 - camX * 0.35},${H * 0.40} ${W * 0.80 - camX * 0.35},${H * 0.74}`} fill="#141e26" stroke="#080d12" strokeWidth={4} />
          <rect x={-160} y={H * 0.70} width={W + 320} height={H * 0.36} fill="rgba(16, 42, 58, 0.88)" />
          {[0.32, 0.50, 0.68].map((xr, idx) => (
            <ellipse key={idx} cx={W * xr - camX * 0.4} cy={H * (0.78 + (idx % 2) * 0.06)} rx={95} ry={10} fill="none" stroke="rgba(160, 220, 245, 0.24)" strokeWidth={2} />
          ))}
          <SignBox x={W * 0.64 - camX * 0.38} y={H * 0.46} w={195} h={40} text="TÀU HẢI ÂU · 1984" bg="#2a221c" fg="#d8c096" fs={15} />
        </g>
      )}
    </g>
  );
};
