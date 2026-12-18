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

export const WeighStationTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c1317" />
      <polygon points={`${W * 0.44},${horY} ${W * 0.56},${horY} ${W * 0.78},${H} ${W * 0.22},${H}`} fill="#161d22" />
      <line x1={W * 0.5} y1={horY} x2={W * 0.5} y2={H} stroke="rgba(232,196,74,0.45)" strokeWidth={4} strokeDasharray="18 16" />
      {/* Weigh gantry truss */}
      <rect x={W * 0.16} y={horY - 128} width={W * 0.68} height={24} fill="#182026" stroke="#0a0e12" strokeWidth={2} />
      <rect x={W * 0.2} y={horY - 104} width={22} height={104} fill="#182026" />
      <rect x={W * 0.78} y={horY - 104} width={22} height={104} fill="#182026" />
      <rect x={W * 0.41} y={horY - 122} width={142} height={14} fill="#e84a3c" />
      {/* Container truck silhouette */}
      <rect x={W * 0.27} y={horY - 82} width={W * 0.34} height={74} fill="#11171c" stroke="#080c10" strokeWidth={2.5} />
      <rect x={W * 0.61} y={horY - 64} width={W * 0.09} height={56} rx={4} fill="#141c22" />
      <polygon points={`${W * 0.70},${horY - 38} ${W * 0.94},${horY - 62} ${W * 0.94},${horY} ${W * 0.70},${horY - 22}`} fill="rgba(255, 224, 140, 0.16)" />
      <circle cx={W * 0.695} cy={horY - 30} r={7} fill="#ffe08c" />
    </g>
  );
};

export const LaundromatTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0c151a" />
      <rect x={W * 0.16} y={horY - 160} width={W * 0.68} height={160} fill="#131f24" stroke="#080e12" strokeWidth={3} />
      <rect x={W * 0.14} y={horY - 166} width={W * 0.72} height={18} fill="#1f3a40" />
      <rect x={W * 0.21} y={horY - 120} width={W * 0.58} height={102} fill="#1b3038" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <circle cx={W * (0.27 + i * 0.092)} cy={horY - 64} r={24} fill={i === 5 ? "#9c222a" : "#12242c"} stroke={i === 5 ? "#ff6868" : "#7ad8d0"} strokeWidth={4} />
          <circle cx={W * (0.27 + i * 0.092)} cy={horY - 64} r={12} fill={i === 5 ? "rgba(255,80,80,0.45)" : "rgba(120,235,228,0.28)"} />
        </g>
      ))}
    </g>
  );
};

export const WeighStationBackdrop: React.FC<ThemeBackdropProps> = ({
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

  if (env === "weigh_highway_night" || env === "weigh_scale_pad" || env === "weigh_dawn_highway") {
    const isPad = env === "weigh_scale_pad";
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Distant dark mountain ridge */}
        <polygon
          points={`-160,${H * 0.58} ${W * 0.16 - camX * 0.18},${H * 0.42} ${W * 0.46 - camX * 0.18},${H * 0.50} ${W * 0.78 - camX * 0.18},${H * 0.38} ${W + 160},${H * 0.52} ${W + 160},${H * 0.62} -160,${H * 0.62}`}
          fill={isDawn ? "#2c3c48" : "#0e151a"}
        />
        <rect x={-160} y={H * 0.58} width={W + 320} height={H * 0.48} fill={isDawn ? "#252c2a" : "#151a18"} />

        {/* National Highway perspective road */}
        <polygon
          points={`${W * 0.44 - camX * 0.35},${H * 0.58} ${W * 0.56 - camX * 0.35},${H * 0.58} ${W * 0.90 - camX * 0.72},${H} ${W * 0.10 - camX * 0.72},${H}`}
          fill={isDawn ? "#2f363c" : "#1f2529"}
        />
        <line x1={W * 0.5 - camX * 0.35} y1={H * 0.59} x2={W * 0.5 - camX * 0.72} y2={H} stroke="rgba(236, 198, 72, 0.55)" strokeWidth={5} strokeDasharray="24 22" />

        {/* Overhead steel weigh gantry */}
        <rect x={W * 0.28 - camX * 0.42} y={H * 0.16} width={W * 0.62} height={26} fill="#1f2826" stroke="#0c100f" strokeWidth={3} />
        <rect x={W * 0.30 - camX * 0.42} y={H * 0.18} width={24} height={H * 0.48} fill="#1f2826" stroke="#0c100f" strokeWidth={3} />
        <rect x={W * 0.86 - camX * 0.42} y={H * 0.18} width={24} height={H * 0.48} fill="#1f2826" stroke="#0c100f" strokeWidth={3} />
        {!isDawn && (
          <g>
            <circle cx={W * 0.42 - camX * 0.42} cy={H * 0.21} r={10} fill="#ffcf70" />
            <polygon points={`${W * 0.42 - camX * 0.42},${H * 0.21} ${W * 0.26 - camX * 0.42},${H * 0.74} ${W * 0.58 - camX * 0.42},${H * 0.74}`} fill="rgba(255, 208, 118, 0.08)" />
            <circle cx={W * 0.74 - camX * 0.42} cy={H * 0.21} r={10} fill="#ffcf70" />
            <polygon points={`${W * 0.74 - camX * 0.42},${H * 0.21} ${W * 0.58 - camX * 0.42},${H * 0.74} ${W * 0.90 - camX * 0.42},${H * 0.74}`} fill="rgba(255, 208, 118, 0.08)" />
          </g>
        )}

        {/* Weigh station corrugated booth on left */}
        <rect x={W * 0.03 - camX * 0.45} y={H * 0.32} width={W * 0.24} height={H * 0.42} fill={isDawn ? "#2d3832" : "#1d2621"} stroke="#0a0e0c" strokeWidth={4} />
        <rect x={W * 0.01 - camX * 0.45} y={H * 0.30} width={W * 0.28} height={18} fill="#141b17" stroke="#0a0e0c" strokeWidth={3} />
        <rect x={W * 0.07 - camX * 0.45} y={H * 0.40} width={W * 0.15} height={H * 0.15} fill={isDawn ? "#485d66" : "#e2a948"} stroke="#0d1210" strokeWidth={4} />
        <SignBox x={W * 0.04 - camX * 0.45} y={H * 0.23} w={230} h={40} text="TRẠM CÂN KM 18" bg="#9a2622" />

        {isPad ? (
          <g>
            {/* Giant steel weighbridge platform pad + yellow/black curbs + LED board */}
            <polygon
              points={`${W * 0.30 - camX * 0.5},${H * 0.67} ${W * 0.84 - camX * 0.5},${H * 0.67} ${W * 0.90 - camX * 0.65},${H * 0.86} ${W * 0.24 - camX * 0.65},${H * 0.86}`}
              fill="#2a3238"
              stroke="#d9a52e"
              strokeWidth={6}
            />
            {[0.40, 0.52, 0.64, 0.76].map((xr, idx) => (
              <line key={idx} x1={W * xr - camX * 0.52} y1={H * 0.67} x2={W * xr - camX * 0.62} y2={H * 0.86} stroke="#161c20" strokeWidth={3} />
            ))}
            <SignBox
              x={W * 0.54 - camX * 0.42}
              y={H * 0.13}
              w={280}
              h={56}
              text={clue ? "18.462 KG · RỖNG" : "00.000 KG"}
              bg="#101518"
              fg="#ff4a3d"
              fs={22}
              border="#343c44"
            />
            <RainPuddleSvg cx={W * 0.42 - camX * 0.55} cy={H * 0.91} rx={115} ry={18} t={t} tint="rgba(165, 130, 74, 0.36)" />
          </g>
        ) : env === "weigh_highway_night" ? (
          <g>
            {/* Approaching phantom container truck silhouette on highway */}
            <rect x={W * 0.54 - camX * 0.38} y={H * 0.41} width={W * 0.24} height={H * 0.18} fill="#141b20" stroke="#080c0f" strokeWidth={3.5} />
            <circle cx={W * 0.57 - camX * 0.38} cy={H * 0.55} r={8} fill="#ffdf8e" />
            <circle cx={W * 0.74 - camX * 0.38} cy={H * 0.55} r={8} fill="#ffdf8e" />
            <polygon points={`${W * 0.57 - camX * 0.38},${H * 0.55} ${W * 0.42 - camX * 0.45},${H * 0.76} ${W * 0.78 - camX * 0.45},${H * 0.76} ${W * 0.74 - camX * 0.38},${H * 0.55}`} fill="rgba(255, 224, 142, 0.13)" />
            <RainPuddleSvg cx={W * 0.52 - camX * 0.55} cy={H * 0.88} rx={130} ry={22} t={t} tint="rgba(165, 138, 86, 0.34)" />
          </g>
        ) : (
          <g>
            {/* Dawn highway cones & sunlit distant truck */}
            {[0.32, 0.72].map((xr, idx) => (
              <polygon key={idx} points={`${W * xr - camX * 0.5},${H * 0.74} ${W * xr - 14 - camX * 0.5},${H * 0.80} ${W * xr + 14 - camX * 0.5},${H * 0.80}`} fill="#d85a2a" stroke="#181210" strokeWidth={2} />
            ))}
            <circle cx={W * 0.76 - camX * 0.12} cy={H * 0.24} r={54} fill="rgba(255, 212, 148, 0.32)" />
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="corrugated_steel" W={W} H={H} camX={camX} crimson={crimson} />
      {env === "weigh_booth_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="booth_slider"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#320b12" : "#0b141a"} />
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.68} width={windowRect.w} height={windowRect.h * 0.32} fill="#181f22" />
                {/* Gantry beam + red LED outside */}
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.16} width={windowRect.w} height={14} fill="#1b2426" />
                <rect x={windowRect.x + windowRect.w * 0.14} y={windowRect.y + windowRect.h * 0.14} width={92} height={22} fill="#12181a" stroke="#363e42" strokeWidth={2} />
                <text x={windowRect.x + windowRect.w * 0.14 + 46} y={windowRect.y + windowRect.h * 0.14 + 16} textAnchor="middle" fill="#ff4c3d" fontSize={12} fontWeight={800} fontFamily={FONT}>
                  18.400 KG
                </text>
                <circle cx={windowRect.x + windowRect.w * 0.76} cy={windowRect.y + windowRect.h * 0.52} r={52} fill="rgba(255, 218, 134, 0.22)" />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
          />
          {/* Right-wall shift board, safety vest & wall intercom */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={240} h={42} text="LỊCH TRỰC CÂN ĐÊM" bg="#232c26" fg="#f2c472" />
          <rect x={W * 0.58 - camX * 0.38} y={H * 0.23} width={240} height={135} fill="#18201b" stroke="#0c100d" strokeWidth={3.5} />
          {[0, 1, 2, 3].map((r) => (
            <line key={r} x1={W * 0.595 - camX * 0.38} y1={H * 0.26 + r * 28} x2={W * 0.58 + 220 - camX * 0.38} y2={H * 0.26 + r * 28} stroke="rgba(235, 216, 178, 0.24)" strokeWidth={3} />
          ))}
          {/* Hanging reflective vest */}
          <path d={`M ${W * 0.84 - camX * 0.4} ${H * 0.25} L ${W * 0.89 - camX * 0.4} ${H * 0.25} L ${W * 0.90 - camX * 0.4} ${H * 0.45} L ${W * 0.83 - camX * 0.4} ${H * 0.45} Z`} fill="#b86c20" stroke="#0d100e" strokeWidth={3} />
          <rect x={W * 0.835 - camX * 0.4} y={H * 0.36} width={W * 0.06} height={10} fill="#d8e268" />
        </g>
      )}
      {env === "weigh_booth_entry" && (
        <g>
          <SignBox x={W * 0.10 - camX * 0.35} y={H * 0.20} w={230} h={44} text="CỬA RA SÀN CÂN" bg="#922620" />
          {/* Electrical fuse panel & fire extinguisher on left */}
          <rect x={W * 0.11 - camX * 0.36} y={H * 0.30} width={110} height={140} fill="#2d3530" stroke="#0d110e" strokeWidth={4} />
          <circle cx={W * 0.11 + 88 - camX * 0.36} cy={H * 0.30 + 70} r={6} fill="#e84a3c" />
          <rect x={W * 0.28 - camX * 0.38} y={H * 0.56} width={34} height={92} rx={10} fill="#a82420" stroke="#0d0e0e" strokeWidth={3} />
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
            innerBg="#0a1216"
            spill="rgba(255, 206, 128, 0.22)"
            doorStyle="industrial_steel"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "weigh_control_console" && (
        <g>
          <HangingFixtureSvg x={W * 0.48 - camX * 0.2} y={H * 0.05} w={175} col={crimson ? "#ff7272" : "#f5dc9a"} glowRgba="rgba(255, 212, 130, 0.18)" />
          {/* Giant red digital weighbridge LED readout */}
          <SignBox
            x={W * 0.14 - camX * 0.38}
            y={H * 0.16}
            w={290}
            h={64}
            text={clue ? "18.462 KG" : "18.400 KG"}
            bg="#0d1214"
            fg="#ff4238"
            fs={28}
            border="#343d38"
          />
          {/* Dual CCTV monitors */}
          {[0.46, 0.62].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.18} width={154} height={106} rx={5} fill="#141a1e" stroke="#090c0e" strokeWidth={4} />
              <rect x={W * xr + 10 - camX * 0.38} y={H * 0.18 + 10} width={134} height={82} fill={idx === 0 ? "#182d26" : "#16242c"} />
              <line x1={W * xr + 10 - camX * 0.38} y1={H * 0.18 + 52} x2={W * xr + 144 - camX * 0.38} y2={H * 0.18 + 52} stroke="rgba(120,240,180,0.22)" strokeWidth={2} />
            </g>
          ))}
          {/* Heavy steel weigh control console desk + ticket printer */}
          <rect x={W * 0.12 - camX * 0.38} y={H * 0.48} width={W * 0.64} height={H * 0.24} fill="#29322c" stroke="#0b0f0c" strokeWidth={4} />
          <rect x={W * 0.12 - camX * 0.38} y={H * 0.48} width={W * 0.64} height={18} fill="#3f4a42" stroke="#0b0f0c" strokeWidth={3} />
          <rect x={W * 0.20 - camX * 0.38} y={H * 0.41} width={86} height={58} fill="#3a4240" stroke="#0b0f0c" strokeWidth={3} />
          <rect x={W * 0.215 - camX * 0.38} y={H * 0.36} width={56} height={36} fill="#e6dec8" stroke="#181614" strokeWidth={2} />
          {clue && <ClueCard cx={W * 0.78 - camX * 0.4} cy={H * 0.34} l1="XE 51C-804.19 · RỖNG" l2="CẢM BIẾN: 18.462 KG" />}
        </g>
      )}
      {env === "weigh_truck_cargo" && (
        <g>
          {/* Claustrophobic steel container interior walls */}
          <rect x={-160} y={-40} width={W + 320} height={H * 0.76} fill={crimson ? "#2b0b0f" : "#151c20"} />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i}>
              <rect x={-80 + i * 136 - (camX * 0.36) % 136} y={-40} width={34} height={H * 0.76} fill="#0e1418" />
              <line x1={-46 + i * 136 - (camX * 0.36) % 136} y1={-40} x2={-46 + i * 136 - (camX * 0.36) % 136} y2={H * 0.72} stroke="rgba(120,145,160,0.16)" strokeWidth={2} />
            </g>
          ))}
          {/* Container wooden slat floor */}
          <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill="#251e18" />
          <SignBox x={W * 0.14 - camX * 0.35} y={H * 0.22} w={210} h={42} text="CONTAINER · 000" bg="#7c201e" />
          {/* Broken lead seal padlock hanging on right rib */}
          <rect x={W * 0.78 - camX * 0.38} y={H * 0.42} width={36} height={46} rx={4} fill="#a8362a" stroke="#0d0e10" strokeWidth={3} />
          <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.08} w={22} col={crimson ? "#ff6b6b" : "#bde4f5"} glowRgba="rgba(165, 220, 245, 0.20)" caged />
          {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.28} l1="KẸP CHÌ 000 · ĐÃ MỞ" l2="BÊN TRONG TRỐNG RỖNG" />}
        </g>
      )}
    </g>
  );
};

export const LaundromatBackdrop: React.FC<ThemeBackdropProps> = ({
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

  if (env === "laundry_rainy_street" || env === "laundry_dawn_street") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill={isDawn ? "url(#skyDawn)" : "url(#skyNight)"} />
        {/* Neighboring shophouse silhouettes */}
        <rect x={-120 - camX * 0.25} y={H * 0.10} width={W * 0.28} height={H * 0.62} fill={isDawn ? "#2a353e" : "#111920"} stroke="#090e12" strokeWidth={3} />
        <rect x={W * 0.80 - camX * 0.25} y={H * 0.14} width={W * 0.30} height={H * 0.58} fill={isDawn ? "#2c363e" : "#121a20"} stroke="#090e12" strokeWidth={3} />
        {/* Wet urban asphalt street & sidewalk curb */}
        <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill={isDawn ? "#2c3438" : "#141c20"} />
        <rect x={-160} y={H * 0.70} width={W + 320} height={18} fill={isDawn ? "#485258" : "#222d33"} />

        {/* 24H Laundromat storefront */}
        <rect x={W * 0.14 - camX * 0.4} y={H * 0.14} width={W * 0.68} height={H * 0.58} fill={isDawn ? "#253b40" : "#172c32"} stroke="#091216" strokeWidth={4} />
        {/* Striped storefront awning */}
        <rect x={W * 0.12 - camX * 0.4} y={H * 0.23} width={W * 0.72} height={24} fill="#1d4d54" stroke="#081216" strokeWidth={3} />
        <SignBox
          x={W * 0.29 - camX * 0.4}
          y={H * 0.15}
          w={360}
          h={48}
          text="GIẶT SẤY 24H · TỰ ĐỘNG"
          bg={isDawn ? "#1e3a42" : "#0e2b33"}
          fg={isDawn ? "#c5e4e2" : "#7cf7ec"}
          fs={20}
          border={isDawn ? "#14262b" : "#34b8ae"}
        />
        {/* Glowing glass bay with washers inside */}
        <rect x={W * 0.19 - camX * 0.4} y={H * 0.28} width={W * 0.44} height={H * 0.34} fill={isDawn ? "#334b52" : "#2e6d70"} stroke="#0c1a1e" strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={W * (0.25 + i * 0.105) - camX * 0.4} cy={H * 0.48} r={34} fill={i === 3 && !isDawn ? "#881c26" : "#152830"} stroke="#0b1519" strokeWidth={4} />
            <circle cx={W * (0.25 + i * 0.105) - camX * 0.4} cy={H * 0.48} r={18} fill={i === 3 && !isDawn ? "rgba(255,70,70,0.45)" : "rgba(130,235,230,0.22)"} />
          </g>
        ))}
        {/* Glass entrance door on right of storefront */}
        <rect x={W * 0.66 - camX * 0.4} y={H * 0.28} width={W * 0.12} height={H * 0.44} fill={isDawn ? "#2c444c" : "#224e54"} stroke="#0a1418" strokeWidth={4} />
        {!isDawn && (
          <g>
            <RainPuddleSvg cx={W * 0.36 - camX * 0.55} cy={H * 0.87} rx={145} ry={22} t={t} tint="rgba(78, 206, 200, 0.32)" />
            <RainPuddleSvg cx={W * 0.72 - camX * 0.55} cy={H * 0.90} rx={95} ry={16} t={t + 0.5} tint="rgba(218, 72, 72, 0.28)" />
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="subway_tile" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.05} w={210} col={crimson ? "#ff7272" : "#b8faf2"} glowRgba="rgba(140, 245, 236, 0.18)" />
      {env === "laundry_glass_front" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="neon_storefront"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#320b12" : "#0b1620"} />
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.72} width={windowRect.w} height={windowRect.h * 0.28} fill="#162028" />
                {/* Midnight urban streetlamp + neon reflection outside */}
                <line x1={windowRect.x + windowRect.w * 0.80} y1={windowRect.y + windowRect.h * 0.12} x2={windowRect.x + windowRect.w * 0.80} y2={windowRect.y + windowRect.h} stroke="#1a242c" strokeWidth={6} />
                <circle cx={windowRect.x + windowRect.w * 0.80} cy={windowRect.y + windowRect.h * 0.16} r={34} fill="rgba(255, 212, 128, 0.28)" />
                <rect x={windowRect.x + windowRect.w * 0.10} y={windowRect.y + windowRect.h * 0.22} width={64} height={24} rx={4} fill="none" stroke="#62efe6" strokeWidth={2.5} />
                <WindowRainStreaks x={windowRect.x} y={windowRect.y} w={windowRect.w} h={windowRect.h} t={t} />
              </g>
            }
          />
          {/* Right side: soap dispenser vending machine & hanging dry-clean bags */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={240} h={42} text="MỞ CỬA XUYÊN ĐÊM" bg="#11343a" fg="#8bf7ec" />
          <rect x={W * 0.60 - camX * 0.38} y={H * 0.25} width={140} height={190} rx={6} fill="#253f46" stroke="#0b161a" strokeWidth={4} />
          <rect x={W * 0.62 - camX * 0.38} y={H * 0.28} width={100} height={54} fill="#14282e" />
          <SignBox x={W * 0.62 - camX * 0.38} y={H * 0.36} w={100} h={28} text="BỘT GIẶT" bg="#3c8282" fs={13} />
          <rect x={W * 0.80 - camX * 0.4} y={H * 0.22} width={86} height={210} rx={12} fill="rgba(218, 240, 240, 0.16)" stroke="rgba(180,225,225,0.35)" strokeWidth={2.5} />
        </g>
      )}
      {env === "laundry_door_entry" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={220} h={44} text="LỐI VÀO · ĐẨY" bg="#164a50" fg="#e8fbf8" />
          {/* Umbrella stand + lost-clothes basket on left */}
          <rect x={W * 0.14 - camX * 0.36} y={H * 0.54} width={96} height={82} rx={8} fill="#2d545c" stroke="#0c181c" strokeWidth={3.5} />
          <rect x={W * 0.28 - camX * 0.38} y={H * 0.52} width={44} height={96} rx={6} fill="#22363c" stroke="#0c181c" strokeWidth={3} />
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
            innerBg="#0b161e"
            spill="rgba(120, 238, 228, 0.24)"
            doorStyle="glass_storefront"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "laundry_washer_row" && (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const wx = W * (0.11 + i * 0.205) - camX * 0.38;
            const isNine = i === 3;
            const spinAng = (t * (isNine ? 240 : 40) + i * 70) % 360;
            return (
              <g key={i}>
                <rect x={wx} y={H * 0.26} width={W * 0.175} height={H * 0.46} rx={8} fill={isNine ? "#342a30" : "#2c3f46"} stroke="#0b1418" strokeWidth={4.5} />
                <rect x={wx + 16} y={H * 0.28} width={W * 0.175 - 32} height={32} rx={4} fill="#162228" />
                <circle cx={wx + W * 0.175 - 34} cy={H * 0.28 + 16} r={7} fill={isNine ? "#ff3e3e" : "#4de0c8"} />
                <circle cx={wx + W * 0.0875} cy={H * 0.51} r={62} fill={isNine ? "#7a141c" : "#12262e"} stroke="#5c7680" strokeWidth={7} />
                <g transform={`translate(${wx + W * 0.0875}, ${H * 0.51}) rotate(${spinAng.toFixed(1)})`}>
                  <path d="M -32 -10 Q 0 -32 32 -10" fill="none" stroke={isNine ? "rgba(255,100,100,0.55)" : "rgba(150,240,235,0.34)"} strokeWidth={5} />
                  <path d="M -26 18 Q 0 36 26 18" fill="none" stroke={isNine ? "rgba(255,100,100,0.45)" : "rgba(150,240,235,0.28)"} strokeWidth={4} />
                </g>
                <SignBox x={wx + 24} y={H * 0.18} w={132} h={34} text={`MÁY SỐ 0${i + 6}`} bg={isNine ? "#961e26" : "#1a3c44"} fs={14} />
                {isNine && <ellipse cx={wx + W * 0.0875} cy={H * 0.74} rx={58} ry={11} fill="rgba(165, 24, 34, 0.55)" />}
              </g>
            );
          })}
        </g>
      )}
      {env === "laundry_folding_counter" && (
        <g>
          {/* Wall-mounted coin changer + unclaimed clothes rack */}
          <rect x={W * 0.14 - camX * 0.36} y={H * 0.18} width={150} height={175} rx={6} fill="#223b42" stroke="#0b1519" strokeWidth={4} />
          <SignBox x={W * 0.15 - camX * 0.36} y={H * 0.20} w={130} h={32} text="ĐỔI XU 10K" bg="#14282e" fg="#7cf5ea" fs={14} />
          <rect x={W * 0.18 - camX * 0.36} y={H * 0.28} width={72} height={16} fill="#0e181c" />
          {/* Stainless folding counter + stacked laundry baskets & detergent jugs */}
          <rect x={W * 0.16 - camX * 0.38} y={H * 0.50} width={W * 0.58} height={H * 0.22} fill="#2c3e45" stroke="#0c1519" strokeWidth={4} />
          <rect x={W * 0.15 - camX * 0.38} y={H * 0.49} width={W * 0.60} height={18} rx={3} fill="#5c7880" stroke="#0c1519" strokeWidth={3} />
          <rect x={W * 0.22 - camX * 0.38} y={H * 0.40} width={118} height={52} rx={6} fill="#367a8a" stroke="#0c1519" strokeWidth={3} />
          <rect x={W * 0.36 - camX * 0.38} y={H * 0.42} width={38} height={46} rx={5} fill="#d4a038" stroke="#0c1519" strokeWidth={3} />
          <rect x={W * 0.41 - camX * 0.38} y={H * 0.41} width={40} height={48} rx={5} fill="#3a8c76" stroke="#0c1519" strokeWidth={3} />
          {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.28} l1="HÓA ĐƠN #09 · 00:14" l2="CHỦ ĐỒ: KHÔNG TÊN" />}
        </g>
      )}
      {env === "laundry_back_boiler" && (
        <g>
          {/* Industrial hot-water boiler tank, copper pipes, pressure gauge & ominous drain #9 */}
          <rect x={W * 0.18 - camX * 0.38} y={H * 0.14} width={W * 0.22} height={H * 0.58} rx={28} fill="#2b3238" stroke="#0c1114" strokeWidth={5} />
          <rect x={W * 0.18 - camX * 0.38} y={H * 0.26} width={W * 0.22} height={12} fill="#46525a" />
          <rect x={W * 0.18 - camX * 0.38} y={H * 0.54} width={W * 0.22} height={12} fill="#46525a" />
          <circle cx={W * 0.29 - camX * 0.38} cy={H * 0.38} r={28} fill="#dce2d6" stroke="#181e22" strokeWidth={4} />
          <line x1={W * 0.29 - camX * 0.38} y1={H * 0.38} x2={W * 0.29 + 16 - camX * 0.38} y2={H * 0.38 - 10} stroke="#c82828" strokeWidth={3.5} />
          {/* Overhead tangled steam pipes & red valve wheel */}
          <rect x={W * 0.38 - camX * 0.38} y={H * 0.20} width={W * 0.32} height={16} fill="#5c4838" stroke="#0c1114" strokeWidth={3} />
          <rect x={W * 0.52 - camX * 0.38} y={H * 0.20} width={16} height={H * 0.52} fill="#5c4838" stroke="#0c1114" strokeWidth={3} />
          <circle cx={W * 0.528 - camX * 0.38} cy={H * 0.44} r={22} fill="none" stroke="#c83434" strokeWidth={6} />
          {/* Floor drain grate with red lint clump */}
          <ellipse cx={W * 0.54 - camX * 0.45} cy={H * 0.84} rx={72} ry={16} fill="#0e1418" stroke="#4c5c64" strokeWidth={4} />
          <ellipse cx={W * 0.56 - camX * 0.45} cy={H * 0.85} rx={34} ry={9} fill="#8a1d24" />
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.28} l1="LÒ HƠI ĐÁY · CỐNG 9" l2="NẮP THOÁT NƯỚC MỞ" />}
        </g>
      )}
    </g>
  );
};
