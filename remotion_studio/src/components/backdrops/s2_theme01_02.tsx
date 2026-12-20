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
 * S2-01: DỊCH XÁC SỐNG CHUNG CƯ C9 (zombie_lockdown) — 10 Unique Environments
 * ============================================================================ */

export const ZombieLockdownTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.72;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c1010" />
      {/* Towering Soviet-style concrete apartment Block C9 */}
      <rect x={W * 0.24} y={horY - 310} width={W * 0.52} height={310} fill="#161d1b" stroke="#080c0a" strokeWidth={4} />
      <rect x={W * 0.22} y={horY - 324} width={W * 0.56} height={18} fill="#1f2825" />
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 8 }).map((__, c) => {
          const lit = (r === 2 && c === 3) || (r === 1 && c === 5) || (r === 3 && c === 1);
          const red = r === 2 && c === 3;
          return (
            <rect
              key={`${r}-${c}`}
              x={W * 0.27 + c * (W * 0.058)}
              y={horY - 286 + r * 54}
              width={W * 0.036}
              height={32}
              rx={2}
              fill={red ? "#b82428" : lit ? "#d9b45a" : "#0c1211"}
              stroke="#070a09"
              strokeWidth={2}
            />
          );
        }),
      )}
      {/* Quarantine biohazard barricades + blinking amber beacons */}
      <rect x={W * 0.10} y={horY - 26} width={W * 0.80} height={22} fill="#a8821c" stroke="#0c0e0c" strokeWidth={3} />
      {[0.18, 0.42, 0.66, 0.84].map((xr, idx) => (
        <circle key={idx} cx={W * xr} cy={horY - 34} r={9} fill={idx % 2 === 0 ? "#ff4638" : "#ffbe3b"} />
      ))}
    </g>
  );
};

export const ZombieLockdownBackdrop: React.FC<ThemeBackdropProps> = ({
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
  const pulseRed = 0.55 + 0.45 * Math.sin(t * 5.2);

  // 1. Exterior Quarantine Street / Rooftop Storm / Dawn Evac Road
  if (env === "zmb_quarantine_street" || env === "zmb_rooftop_storm" || env === "zmb_dawn_evac_road") {
    if (env === "zmb_rooftop_storm") {
      return (
        <g>
          <rect x={-160} y={-40} width={W + 320} height={H * 0.70} fill="url(#skyNight)" />
          {/* Distant dark city skyscrapers in rain */}
          {[0.05, 0.18, 0.34, 0.54, 0.72, 0.86].map((xr, i) => (
            <rect
              key={i}
              x={W * xr - camX * 0.16}
              y={H * (0.34 + (i % 3) * 0.08)}
              width={W * 0.11}
              height={H * 0.38}
              fill="#0d1316"
              stroke="#070a0c"
              strokeWidth={2}
            />
          ))}
          {/* Searchlight beam sweeping through stormy night */}
          <polygon
            points={`${W * 0.78 - camX * 0.22},${H * 0.12} ${W * (0.28 + Math.sin(t * 1.1) * 0.18)},${H * 0.76} ${W * (0.50 + Math.sin(t * 1.1) * 0.18)},${H * 0.76}`}
            fill="rgba(218, 240, 255, 0.14)"
          />
          {/* Concrete rooftop deck & steel parapet wall */}
          <rect x={-160} y={H * 0.64} width={W + 320} height={H * 0.42} fill="#1d2224" />
          <rect x={-160} y={H * 0.58} width={W + 320} height={H * 0.08} fill="#283032" stroke="#0c1012" strokeWidth={4} />
          {/* Stainless water tank + blinking red aviation beacon */}
          <rect x={W * 0.08 - camX * 0.38} y={H * 0.28} width={W * 0.16} height={H * 0.32} rx={16} fill="#343f44" stroke="#0c1012" strokeWidth={4} />
          <line x1={W * 0.86 - camX * 0.34} y1={H * 0.14} x2={W * 0.86 - camX * 0.34} y2={H * 0.58} stroke="#2a3236" strokeWidth={8} />
          <circle cx={W * 0.86 - camX * 0.34} cy={H * 0.14} r={11} fill={`rgba(255, 48, 48, ${pulseRed.toFixed(2)})`} />
          <RainPuddleSvg cx={W * 0.50 - camX * 0.52} cy={H * 0.88} rx={170} ry={22} t={t} />
        </g>
      );
    }

    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Looming Apartment Block C9 facade on left */}
        <rect x={W * 0.02 - camX * 0.32} y={H * 0.08} width={W * 0.36} height={H * 0.60} fill={isDawn ? "#2d3838" : "#18211f"} stroke="#090d0c" strokeWidth={4} />
        <SignBox x={W * 0.06 - camX * 0.32} y={H * 0.16} w={260} h={42} text="CHUNG CƯ C9 · KHU CÁCH LY" bg="#942020" fs={15} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={W * 0.06 + c * 112 - camX * 0.32}
              y={H * 0.26 + r * 92}
              width={66}
              height={54}
              fill={r === 1 && c === 2 && !isDawn ? "#a82424" : isDawn ? "#5c7078" : "#101615"}
              stroke="#080c0b"
              strokeWidth={3}
            />
          )),
        )}
        {/* Wet quarantine asphalt street */}
        <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.44} fill={isDawn ? "#2d3234" : "#171c1d"} />
        <line x1={-160} y1={H * 0.76} x2={W + 160} y2={H * 0.76} stroke="rgba(226, 188, 66, 0.36)" strokeWidth={5} strokeDasharray="36 28" />
        {/* Striped steel quarantine barricades + flashing emergency beacon */}
        <rect x={W * 0.48 - camX * 0.44} y={H * 0.56} width={W * 0.42} height={46} fill="#ba9020" stroke="#0d0f0c" strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <polygon
            key={k}
            points={`${W * 0.50 + k * 124 - camX * 0.44},${H * 0.56} ${W * 0.54 + k * 124 - camX * 0.44},${H * 0.56} ${W * 0.51 + k * 124 - camX * 0.44},${H * 0.56 + 46} ${W * 0.47 + k * 124 - camX * 0.44},${H * 0.56 + 46}`}
            fill="#141816"
          />
        ))}
        {!isDawn ? (
          <g>
            {/* Emergency ambulance silhouette + red/blue roof beacon */}
            <rect x={W * 0.62 - camX * 0.38} y={H * 0.42} width={W * 0.25} height={H * 0.16} rx={10} fill="#252c30" stroke="#0a0d0f" strokeWidth={4} />
            <rect x={W * 0.72 - camX * 0.38} y={H * 0.45} width={44} height={12} fill="#b82c2c" />
            <rect x={W * 0.735 - camX * 0.38} y={H * 0.435} width={12} height={42} fill="#b82c2c" />
            <circle cx={W * 0.68 - camX * 0.38} cy={H * 0.41} r={14} fill={`rgba(255, 52, 52, ${pulseRed.toFixed(2)})`} />
            <RainPuddleSvg cx={W * 0.48 - camX * 0.54} cy={H * 0.89} rx={145} ry={20} t={t} tint="rgba(165, 52, 52, 0.34)" />
          </g>
        ) : (
          <g>
            <circle cx={W * 0.76 - camX * 0.12} cy={H * 0.22} r={58} fill="rgba(255, 214, 152, 0.36)" />
            <SignBox x={W * 0.56 - camX * 0.44} y={H * 0.46} w={250} h={42} text="TRẠM CỨU HỘ QUÂN Y" bg="#225e3c" fs={16} />
          </g>
        )}
      </g>
    );
  }

  // Interior Quarantine Environments (7 distinct rooms)
  return (
    <g>
      <TexturedInteriorShell material="quarantine_concrete" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "zmb_lobby_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="barred_security"
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#0e1416" />
                <ellipse cx={windowRect.x + windowRect.w * 0.5} cy={windowRect.y + windowRect.h * 0.68} rx={180} ry={95} fill={`rgba(210, 42, 42, ${(0.22 * pulseRed).toFixed(2)})`} />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
            renderWindowActors={renderWindowActors}
          />
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={290} h={44} text="SẢNH CHUNG CƯ C9 · KHÓA CHỐT" bg="#8a1f1f" fs={15} />
          <HangingFixtureSvg x={W * 0.72 - camX * 0.34} y={H * 0.11} w={135} col={crimson ? "#ff524c" : "#cfe6cc"} glowRgba={crimson ? "rgba(255,60,60,0.16)" : "rgba(180,224,185,0.12)"} />
        </g>
      )}

      {env === "zmb_stairwell_door" && (
        <g>
          <SignBox x={dx + 32} y={dy - 58} w={260} h={40} text="CẦU THANG BỘ · TẦNG 4" bg="#1e5e32" fg="#e8ffea" fs={16} />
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
            innerBg="#0a0e0d"
            spill={crimson ? "rgba(220, 40, 40, 0.24)" : "rgba(130, 210, 155, 0.18)"}
            doorStyle="industrial_steel"
            renderDoorActors={renderDoorActors}
          />
          <HangingFixtureSvg x={W * 0.28 - camX * 0.35} y={H * 0.12} w={24} col={crimson ? "#ff4e46" : "#d8efc8"} glowRgba="rgba(165, 224, 155, 0.13)" caged />
        </g>
      )}

      {env === "zmb_flooded_stairs" && (
        <g>
          {/* Ascending concrete stairwell steps + iron railings */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={W * 0.56 + i * 56 - camX * 0.42}
              y={H * 0.68 - i * 44}
              width={W * 0.42}
              height={46}
              fill={i % 2 === 0 ? "#242c2a" : "#1d2422"}
              stroke="#0a0e0d"
              strokeWidth={3}
            />
          ))}
          <line x1={W * 0.54 - camX * 0.42} y1={H * 0.50} x2={W * 0.94 - camX * 0.42} y2={H * 0.22} stroke="#4e5957" strokeWidth={8} />
          <SignBox x={W * 0.16 - camX * 0.36} y={H * 0.22} w={175} h={58} text="TẦNG 04" bg="#222c28" fg="#e8c85a" fs={24} />
          <RainPuddleSvg cx={W * 0.36 - camX * 0.52} cy={H * 0.87} rx={170} ry={22} t={t} tint="rgba(56, 86, 82, 0.42)" />
          <HangingFixtureSvg x={W * 0.45 - camX * 0.32} y={H * 0.10} w={24} col="#ffb868" glowRgba="rgba(255, 170, 90, 0.14)" caged />
        </g>
      )}

      {env === "zmb_dark_corridor" && (
        <g>
          {/* Receding apartment corridor perspective with numbered unit doors */}
          <polygon points={`${W * 0.38 - camX * 0.3},${H * 0.24} ${W * 0.62 - camX * 0.3},${H * 0.24} ${W * 0.62 - camX * 0.3},${H * 0.72} ${W * 0.38 - camX * 0.3},${H * 0.72}`} fill="#0d1211" stroke="#060908" strokeWidth={3} />
          {[0.10, 0.74].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.42} y={H * 0.22} width={W * 0.14} height={H * 0.50} fill="#2b2621" stroke="#0d0b09" strokeWidth={4} />
              <SignBox x={W * (xr + 0.03) - camX * 0.42} y={H * 0.27} w={95} h={32} text={idx === 0 ? "P.402" : "P.405"} bg="#1d2224" fg="#e8d292" fs={15} />
            </g>
          ))}
          {clue && <ClueCard cx={W * 0.50 - camX * 0.34} cy={H * 0.42} l1="DẤU CÀO CỬA P.404" l2="KHÔNG CÓ AI TRẢ LỜI" />}
          <HangingFixtureSvg x={W * 0.50 - camX * 0.3} y={H * 0.11} w={155} col={Math.sin(t * 17) > -0.7 ? "#d4ede2" : "#3a4540"} glowRgba="rgba(175, 224, 200, 0.12)" />
        </g>
      )}

      {env === "zmb_apt_livingroom" && (
        <g>
          {/* Boarded-up apartment window + emergency broadcast TV + pushed sofa barricade */}
          <rect x={W * 0.08 - camX * 0.36} y={H * 0.18} width={W * 0.24} height={H * 0.32} fill="#10181b" stroke="#0c1012" strokeWidth={5} />
          {[0.22, 0.32, 0.42].map((yr, i) => (
            <rect key={i} x={W * 0.06 - camX * 0.36} y={H * yr} width={W * 0.28} height={24} fill="#523722" stroke="#160e08" strokeWidth={3} />
          ))}
          {/* Glowing emergency broadcast television */}
          <rect x={W * 0.64 - camX * 0.40} y={H * 0.38} width={220} height={140} rx={8} fill="#141a1e" stroke="#090c0e" strokeWidth={4} />
          <rect x={W * 0.64 + 14 - camX * 0.40} y={H * 0.38 + 14} width={192} height={112} fill="#1d3544" />
          <text x={W * 0.64 + 110 - camX * 0.40} y={H * 0.38 + 66} textAnchor="middle" fill="#ff5448" fontSize={18} fontWeight={900} fontFamily={FONT}>KHẨN CẤP C9</text>
          <text x={W * 0.64 + 110 - camX * 0.40} y={H * 0.38 + 94} textAnchor="middle" fill="#dcebf4" fontSize={13} fontWeight={700} fontFamily={FONT}>GIỮ NGUYÊN TRONG NHÀ</text>
          <rect x={W * 0.62 - camX * 0.40} y={H * 0.52} width={260} height={H * 0.20} fill="#362519" stroke="#120c08" strokeWidth={4} />
          <HangingFixtureSvg x={W * 0.48 - camX * 0.34} y={H * 0.10} w={24} col="#ffd68a" glowRgba="rgba(255, 204, 120, 0.14)" />
        </g>
      )}

      {env === "zmb_pharmacy_room" && (
        <g>
          <SignBox x={W * 0.10 - camX * 0.36} y={H * 0.12} w={250} h={46} text="NHÀ THUỐC TẦNG TRỆT" bg="#1b6b46" fg="#eafff0" fs={16} />
          {/* Medicine shelf units with scattered colored medicine bottles */}
          {[0.08, 0.66].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.22} width={W * 0.24} height={H * 0.50} fill="#1f2c2a" stroke="#0c1211" strokeWidth={4} />
              {[0.32, 0.44, 0.56].map((yr, r) => (
                <g key={r}>
                  <line x1={W * xr - camX * 0.38} y1={H * yr} x2={W * (xr + 0.24) - camX * 0.38} y2={H * yr} stroke="#0d1413" strokeWidth={4} />
                  {[0, 1, 2, 3, 4].map((b) => (
                    <rect key={b} x={W * xr + 22 + b * 76 - camX * 0.38} y={H * yr - 34} width={28} height={34} rx={4} fill={b % 2 === 0 ? "#80c4a8" : "#d87c68"} stroke="#0e1412" strokeWidth={2} />
                  ))}
                </g>
              ))}
            </g>
          ))}
          {clue && <ClueCard cx={W * 0.48 - camX * 0.35} cy={H * 0.36} l1="KHÁNG SINH ĐÃ HẾT" l2="CHỈ CÒN 1 ỐNG TIÊM" accent="#42c886" />}
          <HangingFixtureSvg x={W * 0.48 - camX * 0.32} y={H * 0.09} w={175} col="#d6f8ea" glowRgba="rgba(162, 238, 206, 0.15)" />
        </g>
      )}

      {env === "zmb_radio_booth" && (
        <g>
          {/* Building security CCTV + emergency shortwave radio console */}
          <rect x={W * 0.14 - camX * 0.38} y={H * 0.18} width={W * 0.72} height={H * 0.34} fill="#141c1b" stroke="#090d0c" strokeWidth={5} />
          {[0, 1, 2, 3].map((m) => (
            <g key={m}>
              <rect x={W * 0.17 + m * 315 - camX * 0.38} y={H * 0.22} width={270} height={160} rx={6} fill="#0c1514" stroke="#2c3e3b" strokeWidth={3} />
              <text x={W * 0.17 + m * 315 + 135 - camX * 0.38} y={H * 0.22 + 34} textAnchor="middle" fill={m === 2 ? "#ff4c44" : "#78e0a8"} fontSize={15} fontWeight={800} fontFamily={FONT}>
                {m === 0 ? "CAM 01 · SẢNH" : m === 1 ? "CAM 02 · THANG BỘ" : m === 2 ? "CAM 03 · MẤT TÍN HIỆU" : "CAM 04 · SÂN THƯỢNG"}
              </text>
              {/* Oscilloscope waveform on CAM 03/04 */}
              <polyline
                points={`${W * 0.17 + m * 315 + 24 - camX * 0.38},${H * 0.32} ${W * 0.17 + m * 315 + 95 - camX * 0.38},${H * 0.32 + Math.sin(t * 9 + m) * 20} ${W * 0.17 + m * 315 + 170 - camX * 0.38},${H * 0.32 - Math.cos(t * 7 + m) * 18} ${W * 0.17 + m * 315 + 246 - camX * 0.38},${H * 0.32}`}
                fill="none"
                stroke={m === 2 ? "#ff5248" : "#62e298"}
                strokeWidth={3}
              />
            </g>
          ))}
          <rect x={W * 0.12 - camX * 0.42} y={H * 0.56} width={W * 0.76} height={H * 0.16} fill="#222a29" stroke="#0b0f0e" strokeWidth={4} />
          <SignBox x={W * 0.36 - camX * 0.38} y={H * 0.08} w={360} h={42} text="PHÒNG TRỰC AN NINH · KÊNH 09" bg="#1e4036" fg="#b8ffda" fs={16} />
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * S2-02: LỚP HỌC ĐÊM TRƯỜNG NỘI TRÚ (school_horror) — 10 Unique Environments
 * ============================================================================ */

export const SchoolHorrorTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.72;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c1210" />
      {/* 2-story colonial Vietnamese boarding school block with pitched tile roof */}
      <polygon points={`${W * 0.16},${horY - 190} ${W * 0.50},${horY - 265} ${W * 0.84},${horY - 190}`} fill="#3a1c1a" stroke="#0c0908" strokeWidth={4} />
      <rect x={W * 0.18} y={horY - 190} width={W * 0.64} height={190} fill="#252922" stroke="#0c0e0c" strokeWidth={4} />
      {Array.from({ length: 2 }).map((_, r) =>
        Array.from({ length: 7 }).map((__, c) => {
          const glowing = r === 0 && c === 4;
          return (
            <rect
              key={`${r}-${c}`}
              x={W * 0.22 + c * (W * 0.084)}
              y={horY - 168 + r * 86}
              width={W * 0.056}
              height={54}
              fill={glowing ? "#e6ba5c" : "#101614"}
              stroke="#0a0e0c"
              strokeWidth={3}
            />
          );
        }),
      )}
      <line x1={W * 0.50} y1={horY - 120} x2={W * 0.50} y2={horY + 12} stroke="#88928a" strokeWidth={6} />
      <polygon points={`${W * 0.50},${horY - 118} ${W * 0.55},${horY - 102} ${W * 0.50},${horY - 86}`} fill="#a82624" />
    </g>
  );
};

export const SchoolHorrorBackdrop: React.FC<ThemeBackdropProps> = ({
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

  if (env === "sch_rainy_gate" || env === "sch_dawn_courtyard") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.64} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Pine tree hill silhouettes behind school */}
        {Array.from({ length: 10 }).map((_, i) => {
          const px = -40 + i * 220 - camX * 0.18;
          return (
            <polygon
              key={i}
              points={`${px},${H * 0.62} ${px + 65},${H * (0.28 + (i % 3) * 0.07)} ${px + 130},${H * 0.62}`}
              fill={isDawn ? "#253834" : "#0c1412"}
            />
          );
        })}
        <rect x={-160} y={H * 0.62} width={W + 320} height={H * 0.44} fill={isDawn ? "#303630" : "#181d1a"} />
        {env === "sch_rainy_gate" ? (
          <g>
            {/* Concrete school gate pillars + iron bars + overhead Vietnamese school sign */}
            <rect x={W * 0.14 - camX * 0.42} y={H * 0.22} width={72} height={H * 0.48} fill="#363a32" stroke="#0d100e" strokeWidth={4} />
            <rect x={W * 0.78 - camX * 0.42} y={H * 0.22} width={72} height={H * 0.48} fill="#363a32" stroke="#0d100e" strokeWidth={4} />
            <SignBox x={W * 0.18 - camX * 0.42} y={H * 0.16} w={W * 0.60} h={52} text="TRƯỜNG THPT NỘI TRÚ ĐỒI THÔNG" bg="#1e4434" fg="#f6e08c" fs={21} />
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={i} x1={W * 0.20 + i * 82 - camX * 0.42} y1={H * 0.28} x2={W * 0.20 + i * 82 - camX * 0.42} y2={H * 0.68} stroke="#161b18" strokeWidth={6} />
            ))}
            <circle cx={W * 0.14 + 36 - camX * 0.42} cy={H * 0.20} r={16} fill="#ffd97e" />
            <ellipse cx={W * 0.14 + 36 - camX * 0.42} cy={H * 0.24} rx={120} ry={85} fill="rgba(255, 212, 120, 0.16)" />
            <RainPuddleSvg cx={W * 0.48 - camX * 0.54} cy={H * 0.89} rx={160} ry={22} t={t} />
          </g>
        ) : (
          <g>
            {/* Sunlit dawn courtyard with school building & tall flag pole */}
            <rect x={W * 0.14 - camX * 0.32} y={H * 0.30} width={W * 0.72} height={H * 0.34} fill="#3d4234" stroke="#181c16" strokeWidth={4} />
            <polygon points={`${W * 0.12 - camX * 0.32},${H * 0.30} ${W * 0.50 - camX * 0.32},${H * 0.18} ${W * 0.88 - camX * 0.32},${H * 0.30}`} fill="#6b2f26" stroke="#1c0d0a" strokeWidth={4} />
            <line x1={W * 0.50 - camX * 0.42} y1={H * 0.22} x2={W * 0.50 - camX * 0.42} y2={H * 0.68} stroke="#d0d4cc" strokeWidth={8} />
            <polygon points={`${W * 0.50 - camX * 0.42},${H * 0.23} ${W * 0.58 - camX * 0.42},${H * 0.26} ${W * 0.50 - camX * 0.42},${H * 0.29}`} fill="#c82e28" />
            <circle cx={W * 0.80 - camX * 0.12} cy={H * 0.20} r={54} fill="rgba(255, 216, 152, 0.36)" />
          </g>
        )}
      </g>
    );
  }

  // 8 Distinct School Interior Rooms
  return (
    <g>
      <TexturedInteriorShell material="school_plaster_tile" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "sch_guard_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="barred_security"
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#0c1514" />
                <ellipse cx={windowRect.x + windowRect.w * 0.5} cy={windowRect.y + windowRect.h * 0.7} rx={160} ry={85} fill="rgba(220, 185, 92, 0.14)" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
            renderWindowActors={renderWindowActors}
          />
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={270} h={44} text="PHÒNG BẢO VỆ · NỘI TRÚ" bg="#1e4434" fg="#f6e08c" fs={16} />
          <HangingFixtureSvg x={W * 0.72 - camX * 0.34} y={H * 0.11} w={24} col="#ffd982" glowRgba="rgba(255, 206, 118, 0.15)" />
        </g>
      )}

      {env === "sch_classroom_door" && (
        <g>
          <SignBox x={dx + 40} y={dy - 58} w={240} h={42} text="LỚP 12A3 · TẦNG 2" bg="#1b4634" fg="#f6e49c" fs={17} />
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
            innerBg="#0a1210"
            spill={crimson ? "rgba(220, 42, 42, 0.24)" : "rgba(235, 205, 130, 0.18)"}
            doorStyle="vintage_wood"
            renderDoorActors={renderDoorActors}
          />
          <HangingFixtureSvg x={W * 0.28 - camX * 0.34} y={H * 0.11} w={135} col="#e8f0d8" glowRgba="rgba(218, 232, 185, 0.12)" />
        </g>
      )}

      {env === "sch_classroom_12a3" && (
        <g>
          {/* Classic Vietnamese green chalkboard + white chalk attendance list */}
          <rect x={W * 0.16 - camX * 0.36} y={H * 0.16} width={W * 0.68} height={H * 0.36} fill="#143025" stroke="#4f331d" strokeWidth={10} />
          <text x={W * 0.50 - camX * 0.36} y={H * 0.25} textAnchor="middle" fill="#e6efe4" fontSize={26} fontWeight={800} fontFamily={FONT}>
            {clue ? "SĨ SỐ: 37 / 36 · DƯ 1 BẠN" : "TIẾT TỰ HỌC ĐÊM · LỚP 12A3"}
          </text>
          <text x={W * 0.50 - camX * 0.36} y={H * 0.35} textAnchor="middle" fill={clue ? "#ff7268" : "rgba(230,240,228,0.55)"} fontSize={20} fontWeight={700} fontFamily={FONT}>
            {clue ? "BÀN CUỐI DÃY 3 — ĐỪNG QUAY XUỐNG NHÌN" : "Thứ Sáu · 23:45 · Cấm ra ngoài sau 22h"}
          </text>
          {/* Wooden student desk silhouettes */}
          {[0.14, 0.42, 0.70].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.44} y={H * 0.60} width={W * 0.18} height={18} fill="#5e3e24" stroke="#18100a" strokeWidth={3} />
              <rect x={W * xr + 16 - camX * 0.44} y={H * 0.615} width={12} height={H * 0.12} fill="#3d2817" />
              <rect x={W * (xr + 0.18) - 28 - camX * 0.44} y={H * 0.615} width={12} height={H * 0.12} fill="#3d2817" />
            </g>
          ))}
          <HangingFixtureSvg x={W * 0.50 - camX * 0.32} y={H * 0.08} w={210} col={crimson ? "#ff524c" : "#e8f2d8"} glowRgba={crimson ? "rgba(255,60,60,0.18)" : "rgba(215,235,190,0.13)"} />
        </g>
      )}

      {env === "sch_empty_hallway" && (
        <g>
          {/* Arched colonial boarding-school arcade corridor receding into dark mist */}
          {[0.08, 0.30, 0.52, 0.74].map((xr, i) => (
            <g key={i}>
              <rect x={W * xr - camX * 0.38} y={H * 0.16} width={W * 0.16} height={H * 0.56} rx={12} fill="#101816" stroke="#2d342c" strokeWidth={8} />
              <line x1={W * xr - camX * 0.38} y1={H * 0.54} x2={W * (xr + 0.16) - camX * 0.38} y2={H * 0.54} stroke="#363e34" strokeWidth={6} />
            </g>
          ))}
          <SignBox x={W * 0.32 - camX * 0.34} y={H * 0.08} w={W * 0.36} h={44} text="GIỮ TRẬT TỰ KHU NỘI TRÚ" bg="#8a2220" fg="#f8df7c" fs={18} />
          <HangingFixtureSvg x={W * 0.25 - camX * 0.34} y={H * 0.12} w={24} col="#ffd682" glowRgba="rgba(255, 204, 118, 0.13)" />
          <HangingFixtureSvg x={W * 0.75 - camX * 0.34} y={H * 0.12} w={24} col={Math.sin(t * 14) > -0.6 ? "#ffd682" : "#3a352a"} glowRgba="rgba(255, 204, 118, 0.10)" />
        </g>
      )}

      {env === "sch_biology_lab" && (
        <g>
          <SignBox x={W * 0.12 - camX * 0.36} y={H * 0.10} w={280} h={42} text="PHÒNG THÍ NGHIỆM SINH HỌC" bg="#1a483c" fg="#c8ffe8" fs={16} />
          {/* Eerie green glowing specimen jars on wooden laboratory shelves */}
          <rect x={W * 0.10 - camX * 0.38} y={H * 0.20} width={W * 0.44} height={H * 0.38} fill="#18221f" stroke="#0c1210" strokeWidth={4} />
          {[0.32, 0.46].map((yr, r) => (
            <g key={r}>
              <line x1={W * 0.10 - camX * 0.38} y1={H * yr} x2={W * 0.54 - camX * 0.38} y2={H * yr} stroke="#3c2a1a" strokeWidth={6} />
              {[0, 1, 2, 3, 4].map((j) => (
                <g key={j}>
                  <rect x={W * 0.13 + j * 148 - camX * 0.38} y={H * yr - 78} width={64} height={74} rx={10} fill="rgba(90, 212, 152, 0.24)" stroke="#7ad8aa" strokeWidth={2.5} />
                  <ellipse cx={W * 0.13 + j * 148 + 32 - camX * 0.38} cy={H * yr - 40} rx={16} ry={22} fill="rgba(30, 68, 52, 0.65)" />
                </g>
              ))}
            </g>
          ))}
          {/* Anatomical chart on right wall */}
          <rect x={W * 0.66 - camX * 0.38} y={H * 0.18} width={W * 0.18} height={H * 0.40} fill="#d6cfb8" stroke="#2c241c" strokeWidth={5} opacity="0.82" />
          <circle cx={W * 0.75 - camX * 0.38} cy={H * 0.27} r={22} fill="none" stroke="#2c2622" strokeWidth={4} />
          <line x1={W * 0.75 - camX * 0.38} y1={H * 0.30} x2={W * 0.75 - camX * 0.38} y2={H * 0.48} stroke="#2c2622" strokeWidth={5} />
          <HangingFixtureSvg x={W * 0.48 - camX * 0.32} y={H * 0.08} w={165} col="#b6f6d8" glowRgba="rgba(120, 238, 184, 0.14)" />
        </g>
      )}

      {env === "sch_old_library" && (
        <g>
          {/* Towering wooden library bookcases */}
          {[0.04, 0.34, 0.68].map((xr, s) => (
            <g key={s}>
              <rect x={W * xr - camX * 0.38} y={H * 0.12} width={W * 0.24} height={H * 0.60} fill="#2c1d13" stroke="#100a06" strokeWidth={4} />
              {[0.24, 0.36, 0.48, 0.60].map((yr, r) => (
                <g key={r}>
                  <line x1={W * xr - camX * 0.38} y1={H * yr} x2={W * (xr + 0.24) - camX * 0.38} y2={H * yr} stroke="#140c08" strokeWidth={5} />
                  {[0, 1, 2, 3, 4, 5, 6].map((b) => (
                    <rect key={b} x={W * xr + 16 + b * 58 - camX * 0.38} y={H * yr - 48 - ((b + r) % 3) * 8} width={38} height={48 + ((b + r) % 3) * 8} fill={b % 3 === 0 ? "#682624" : b % 3 === 1 ? "#284438" : "#5e4626"} stroke="#0e0906" strokeWidth={2} />
                  ))}
                </g>
              ))}
            </g>
          ))}
          {clue && <ClueCard cx={W * 0.50 - camX * 0.35} cy={H * 0.38} l1="KỶ YẾU KHÓA 2014" l2="HỌC SINH MẤT TÍCH: MINH AN" accent="#e0a848" />}
          <HangingFixtureSvg x={W * 0.50 - camX * 0.32} y={H * 0.09} w={26} col="#ffe296" glowRgba="rgba(255, 210, 118, 0.16)" />
        </g>
      )}

      {env === "sch_restroom_mirror" && (
        <g>
          {/* Wide eerie foggy restroom mirror + porcelain sinks */}
          <rect x={W * 0.14 - camX * 0.36} y={H * 0.14} width={W * 0.72} height={H * 0.34} fill="#1b2d30" stroke="#0c1416" strokeWidth={8} />
          <polygon points={`${W * 0.22 - camX * 0.36},${H * 0.14} ${W * 0.36 - camX * 0.36},${H * 0.14} ${W * 0.20 - camX * 0.36},${H * 0.48} ${W * 0.14 - camX * 0.36},${H * 0.48}`} fill="rgba(180,225,232,0.12)" />
          {clue && (
            <text x={W * 0.50 - camX * 0.36} y={H * 0.33} textAnchor="middle" fill="#ff5448" fontSize={32} fontWeight={900} fontFamily={FONT} opacity="0.88">
              AI ĐANG ĐỨNG SAU LƯNG BẠN?
            </text>
          )}
          {[0.24, 0.50, 0.76].map((xr, i) => (
            <g key={i}>
              <rect x={W * xr - 76 - camX * 0.40} y={H * 0.52} width={152} height={46} rx={12} fill="#cfd8d6" stroke="#182224" strokeWidth={4} />
              <rect x={W * xr - 14 - camX * 0.40} y={H * 0.565} width={28} height={H * 0.16} fill="#90a09e" stroke="#182224" strokeWidth={3} />
            </g>
          ))}
          <RainPuddleSvg cx={W * 0.50 - camX * 0.52} cy={H * 0.87} rx={155} ry={18} t={t} tint="rgba(96, 152, 162, 0.36)" />
          <HangingFixtureSvg x={W * 0.50 - camX * 0.32} y={H * 0.08} w={210} col="#d0f0ec" glowRgba="rgba(165, 224, 218, 0.14)" />
        </g>
      )}

      {env === "sch_bell_tower" && (
        <g>
          {/* Wooden attic rafters & giant red Vietnamese school drum (trống trường) */}
          <polygon points={`-160,${H * 0.28} ${W * 0.50 - camX * 0.34},${-20} ${W + 160},${H * 0.28}`} fill="none" stroke="#2c1a10" strokeWidth={24} />
          <g transform={`translate(${W * 0.52 - camX * 0.38}, ${H * 0.44})`}>
            <rect x={-130} y={76} width={22} height={150} fill="#362014" stroke="#0d0805" strokeWidth={3} />
            <rect x={108} y={76} width={22} height={150} fill="#362014" stroke="#0d0805" strokeWidth={3} />
            <ellipse cx={0} cy={0} rx={138} ry={96} fill="#7d1f1c" stroke="#140806" strokeWidth={6} />
            <ellipse cx={-92} cy={0} rx={44} ry={82} fill="#d8c69a" stroke="#140806" strokeWidth={5} />
            <ellipse cx={-92} cy={0} rx={24} ry={44} fill="none" stroke="#8a221c" strokeWidth={4} />
          </g>
          <HangingFixtureSvg x={W * 0.24 - camX * 0.34} y={H * 0.18} w={24} col={crimson ? "#ff4e46" : "#ffcf76"} glowRgba="rgba(255, 185, 98, 0.15)" />
        </g>
      )}
    </g>
  );
};
